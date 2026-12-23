import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as G from '../docs/game.js';
import { Room, cleanName } from '../docs/room.js';
import { FIRST, SECOND, randomName } from '../docs/names.js';
import { STRINGS, LANGUAGES, matchLanguage, loadLanguage } from '../docs/strings.js';
import { LEVELS, TRAITS, levelOf } from '../docs/traits.js';
import { think, newMind, STYLES } from '../worker/bot.js';
import { CHANGES } from '../docs/changes.js';
import { stamped } from '../stamp.js';

const rnd = n => Math.floor(Math.random() * n);
const AUTO = ['rolling', 'moving', 'card', 'pay', 'traded'];
const play = g => { while (AUTO.includes(g.phase)) G.advance(g); };
const settle = g => { play(g); if (g.phase === 'end') G.act(g, g.turn, { t: 'end' }); }; // and pass
const roll = (g, a, b) => { const d = [a - 1, b - 1]; assert.ok(G.act(g, G.actor(g), { t: 'roll' }, () => d.shift())); settle(g); };
const own = (g, i, ...ats) => ats.forEach(at => { g.lands[at] = { owner: i, houses: 0, mortgaged: false }; });
const cash = g => g.seats.map(s => s.cash);
const game = (n = 3, options) => G.newGame([...'abcdef'].slice(0, n), options);

test('both boards', () => {
  for (const mode of G.MODES) {
    const b = G.BOARDS[mode];
    assert.equal(b.length, 40);
    assert.equal(new Set(b.filter(G.isLand).map(s => s.k)).size, b.filter(G.isLand).length);
    let last = 0;
    for (const s of b) if (s.t === 'street') {
      assert.ok(s.price > last, 'prices climb, none twice'); last = s.price;
      assert.equal(s.rent.length, 6);
      assert.ok(s.rent.every((r, i) => !i || r > s.rent[i - 1]));
    }
  }
  const { classic, full } = G.BOARDS;
  assert.equal(classic.filter(G.isLand).length, 28);
  assert.equal(classic.filter(G.isLand).reduce((n, s) => n + s.price, 0), 5690);
  assert.equal(full.filter(G.isLand).length, 36);
  assert.ok(!full.some(s => ['card', 'tax'].includes(s.t)));
  for (const set of Object.keys(G.COLORS)) assert.equal(G.members({ mode: 'full' }, set).length, { blue: 2, brown: 3, pink: 3, yellow: 3, green: 3 }[set] ?? 4, set);
  assert.deepEqual(['station', 'utility', 'sight'].map(s => G.members({ mode: 'full' }, s).length), [4, 3, 3]);
});

test('landmarks and the third utility', () => {
  const g = game(3, { mode: 'full' });
  own(g, 1, 4); assert.equal(G.rentAt(g, 4), 5);
  own(g, 1, 1, 6); assert.equal(G.rentAt(g, 4), 15, 'five for each land');
  own(g, 1, 33); assert.equal(G.rentAt(g, 4), 40, 'ten with two landmarks');
  own(g, 1, 38); assert.equal(G.rentAt(g, 38), 75, 'fifteen with three');
  g.lands[38].mortgaged = true; assert.equal(G.rentAt(g, 38), 0);
  own(g, 0, 12); assert.equal(G.rentAt(g, 12, 8), 32);
  own(g, 0, 28); assert.equal(G.rentAt(g, 12, 8), 80);
  own(g, 0, 36); assert.equal(G.rentAt(g, 36, 8), 128);
});
test('rent', () => {
  const g = game();
  own(g, 1, 1); assert.equal(G.rentAt(g, 1), 2);
  own(g, 1, 3); assert.equal(G.rentAt(g, 1), 4, 'a whole city doubles');
  g.lands[1].houses = 5; assert.equal(G.rentAt(g, 1), 250);
  own(g, 1, 5); assert.equal(G.rentAt(g, 5), 25);
  own(g, 1, 15, 25, 35); assert.equal(G.rentAt(g, 5), 200); assert.equal(G.rentAt(g, 5, 7, true), 400);
  own(g, 1, 12); assert.equal(G.rentAt(g, 12, 8), 32); assert.equal(G.rentAt(g, 12, 8, true), 80);
  own(g, 1, 28); assert.equal(G.rentAt(g, 12, 8), 80);
  g.lands[12].mortgaged = true; assert.equal(G.rentAt(g, 12, 8), 0);
});

test('buying, passing go, doubles and jail', () => {
  const g = game(2);
  roll(g, 1, 2);
  assert.deepEqual([g.phase, g.seats[0].at], ['offer', 3]);
  assert.ok(!G.act(g, 1, { t: 'buy' }));
  assert.ok(G.act(g, 0, { t: 'buy' })); settle(g);
  assert.deepEqual([g.turn, cash(g)[0], G.ownerOf(g, 3)], [1, 1430, 0]);
  roll(g, 1, 2);
  assert.deepEqual(cash(g), [1434, 1496]);
  g.seats[0].at = 38; g.turn = 0;
  roll(g, 1, 1);
  assert.equal(g.seats[0].at, 0);
  assert.equal(cash(g)[0], 1634);
  assert.deepEqual([g.turn, g.phase], [0, 'roll'], 'doubles roll again');
  g.seats[0].at = 8; roll(g, 1, 1); g.seats[0].at = 8; roll(g, 1, 1);
  assert.deepEqual([g.seats[0].at, g.seats[0].jail, g.turn], [10, 1, 1], 'third doubles');
  for (const n of [2, 3]) { g.turn = 0; roll(g, 1, 2); assert.equal(g.seats[0].jail, n); }
  g.turn = 0; const before = cash(g)[0]; g.lands = {};
  roll(g, 4, 6 - 0);
  assert.deepEqual([g.seats[0].at, g.seats[0].jail, cash(g)[0]], [20, 0, before - 50], 'pays and moves after three tries');
  g.seats[0].at = 10; g.seats[0].jail = 1; g.turn = 0;
  roll(g, 5, 5);
  assert.deepEqual([g.seats[0].at, g.turn], [20, 1], 'no extra turn after leaving by doubles');
  g.seats[1].at = 27; roll(g, 1, 2);
  assert.deepEqual([g.seats[1].at, g.seats[1].jail], [10, 1]);
  g.turn = 1; g.phase = 'roll';
  assert.ok(G.act(g, 1, { t: 'bail' }));
  assert.equal(g.seats[1].jail, 0);
  g.seats[1].jail = 1; g.seats[1].passes = ['fund'];
  assert.ok(G.act(g, 1, { t: 'pass' }));
  assert.equal(g.decks.fund.at(-1), 'pass');
});

test('a turn lasts until the player passes', () => {
  const g = game(2, { sale: 'none' }), d = [0, 1];
  own(g, 0, 39); own(g, 1, 37);
  G.act(g, 0, { t: 'roll' }, () => d.shift()); play(g);
  assert.ok(G.act(g, 0, { t: 'leave' }));
  assert.deepEqual([g.phase, g.turn], ['end', 0]);
  assert.ok(!G.act(g, 1, { t: 'end' }));
  assert.ok(G.act(g, 0, { t: 'mortgage', at: 39 }) && G.act(g, 0, { t: 'clear', at: 39 }));
  assert.ok(G.act(g, 0, { t: 'trade', to: 1, give: { cash: 0, lands: [39], passes: 0 }, get: { cash: 0, lands: [37], passes: 0 } }));
  assert.ok(G.act(g, 1, { t: 'accept' })); play(g);
  assert.deepEqual([g.phase, g.turn, G.ownerOf(g, 37)], ['end', 0, 0], 'still the same turn after a trade');
  assert.ok(!G.act(g, 0, { t: 'roll' }), 'no second roll');
  assert.ok(G.act(g, 0, { t: 'end' }));
  assert.deepEqual([g.phase, g.turn], ['roll', 1]);
});

test('what happens to unowned land', () => {
  const at = sale => { const g = game(3, { sale }); roll(g, 1, 2); return g; };
  assert.equal(at('auction').phase, 'auction');
  let g = at('none'); assert.ok(G.act(g, 0, { t: 'leave' })); settle(g); assert.deepEqual([g.turn, G.ownerOf(g, 3)], [1, null]);
  g = at('choose'); assert.ok(G.act(g, 0, { t: 'leave' })); assert.equal(g.phase, 'auction');
  assert.ok(!G.act(g, 0, { t: 'bid', n: 5 }));
  assert.ok(G.act(g, 0, { t: 'bid', n: 10 }));
  assert.ok(!G.act(g, 0, { t: 'bid', n: 30 }), 'not against yourself');
  assert.ok(!G.act(g, 1, { t: 'bid', n: 10 }));
  assert.ok(!G.act(g, 1, { t: 'bid', n: 9999 }));
  assert.ok(G.act(g, 1, { t: 'bid', n: 40 }));
  assert.ok(!G.act(g, 1, { t: 'fold' }));
  assert.ok(G.act(g, 0, { t: 'fold' }) && G.act(g, 2, { t: 'fold' }));
  assert.ok(G.quiet(g));
  G.advance(g); settle(g);
  assert.deepEqual([G.ownerOf(g, 3), cash(g)[1], g.turn], [1, 1460, 1]);
  g = at('auction'); G.advance(g); settle(g); assert.deepEqual([g.turn, G.ownerOf(g, 3)], [1, null], 'no bids');
  g = game(2, { sale: 'none' }); g.seats[0].cash = 20; roll(g, 1, 2); assert.equal(g.turn, 1, 'nothing to offer without cash');
  g.turn = 0; g.phase = 'roll'; g.seats[0].at = 0; g.seats[0].cash = 40; own(g, 0, 39); roll(g, 1, 2); assert.equal(g.phase, 'offer', 'could mortgage');
  assert.ok(G.act(g, 0, { t: 'mortgage', at: 39 })); assert.ok(G.act(g, 0, { t: 'buy' }));
});

test('building evenly, selling, mortgages and the supply', () => {
  const g = game(2); own(g, 0, 16, 18);
  assert.ok(!G.act(g, 0, { t: 'build', at: 16 }));
  own(g, 0, 19);
  assert.ok(G.act(g, 0, { t: 'build', at: 16 }));
  assert.ok(!G.act(g, 0, { t: 'build', at: 16 }), 'evenly');
  assert.ok(!G.act(g, 0, { t: 'mortgage', at: 18 }), 'not in a city with houses');
  assert.ok(!G.canTrade(g, 0, 18));
  assert.ok(G.act(g, 0, { t: 'build', at: 18 }) && G.act(g, 0, { t: 'build', at: 19 }));
  assert.deepEqual([g.houses, cash(g)[0]], [29, 1200]);
  g.seats[0].cash = 9000;
  for (let n = 0; n < 4; n++) for (const at of [16, 18, 19]) assert.ok(G.act(g, 0, { t: 'build', at }));
  assert.deepEqual([g.houses, g.towers], [32, 9]);
  assert.ok(!G.act(g, 0, { t: 'build', at: 16 }));
  assert.ok(G.act(g, 0, { t: 'sell', at: 16 }));
  assert.deepEqual([g.houses, g.towers, g.lands[16].houses], [28, 10, 4]);
  g.houses = 2;
  assert.equal(G.sellGain(g, 18), (4 + 5 + 5) * 50);
  assert.ok(G.act(g, 0, { t: 'sell', at: 18 }), 'too few houses: the whole city goes');
  assert.deepEqual([g.houses, g.towers, g.lands[19].houses], [6, 12, 0]);
  const c = cash(g)[0];
  assert.ok(G.act(g, 0, { t: 'mortgage', at: 19 })); assert.equal(cash(g)[0], c + 100);
  assert.ok(!G.canBuild(g, 0, 16));
  assert.ok(G.act(g, 0, { t: 'clear', at: 19 })); assert.equal(cash(g)[0], c - 10);
  g.houses = 0; assert.ok(!G.canBuild(g, 0, 16), 'the bank has none left');
  assert.ok(!G.act(g, 1, { t: 'sell', at: 16 }) && !G.act(g, 0, { t: 'build', at: 'x' }) && !G.act(g, 0, { t: 'mortgage', at: 'constructor' }));
});

test('debts, bankruptcy and the win', () => {
  let g = game(3); own(g, 1, 37, 39); g.lands[39].houses = 5; own(g, 0, 5, 6);
  g.seats[0].at = 36; g.seats[0].cash = 1860;
  roll(g, 1, 2);
  assert.deepEqual([g.phase, G.actor(g)], ['debt', 0]);
  assert.ok(!G.act(g, 0, { t: 'roll' }));
  assert.ok(G.act(g, 0, { t: 'mortgage', at: 5 }));
  assert.ok(!G.act(g, 1, { t: 'quit' }));
  assert.ok(G.act(g, 0, { t: 'quit' }));
  assert.deepEqual([cash(g)[0], cash(g)[1], G.ownerOf(g, 5), g.lands[5].mortgaged, g.seats[0].out], [0, 3460, 1, true, 1]);
  settle(g); assert.deepEqual([g.turn, g.phase], [1, 'roll']);
  g.turn = 2; g.seats[2].at = 36; g.seats[2].cash = 10; roll(g, 1, 2);
  assert.deepEqual([g.now.t, g.now.who, g.now.n, g.now.to, g.phase, g.winner], ['out', 2, 2000, 1, 'over', 1], 'out at once, there is no way to pay');
  g = game(3); own(g, 0, 39); g.lands[39].mortgaged = true; g.seats[0].cash = 50; g.seats[0].at = 1; roll(g, 1, 2);
  assert.equal(g.seats[0].out, 1, 'a mortgaged land brings nothing');
  assert.equal(G.ownerOf(g, 39), null, 'back to the bank'); assert.equal(g.turn, 1);
  g = game(2); own(g, 1, 3); g.lands[3].houses = 4; own(g, 0, 39); g.seats[0].cash = 200; roll(g, 1, 2);
  G.act(g, 0, { t: 'mortgage', at: 39 }); assert.equal(g.phase, 'pay', 'pays by itself once there is enough'); settle(g);
  assert.equal(cash(g)[0], 80);
});

test('every card', () => {
  for (const deck of G.DECKS) for (const key of Object.keys(G.CARDS[deck])) {
    const c = G.CARDS[deck][key], g = game(3);
    own(g, 0, 16, 18, 19); g.lands[16].houses = 5; g.lands[18].houses = 4; g.lands[19].houses = 4;
    own(g, 1, 5, 15, 25, 35, 12);
    const from = deck === 'chance' ? 22 : 33;
    g.seats[0].at = from - 3; g.decks[deck] = [key, ...g.decks[deck].filter(k => k !== key)];
    const size = g.decks[deck].length;
    g.towers = 11; g.houses = 24;
    G.act(g, 0, { t: 'roll' }, (d => () => d.shift())([0, 1]));
    while (AUTO.includes(g.phase)) G.advance(g);
    const s = g.seats[0], change = s.cash - 1500, text = STRINGS.en.cards[deck][key];
    if (c.jail) assert.deepEqual([s.at, s.jail, change], [10, 1, 0]);
    else if (c.pass) { assert.deepEqual(s.passes, [deck]); assert.equal(g.decks[deck].length, size - 1); }
    else if (c.to != null) { assert.equal(s.at, c.to); assert.equal(change, (c.to < from ? 200 : 0) - (c.to === 5 ? 200 : 0)); }
    else if (c.near) { assert.deepEqual([s.at, change], c.near === 'station' ? [25, -400] : [28, 0]); }
    else if (c.back) assert.equal(s.at, from - 3);
    else if (c.fix) { assert.equal(change, -(8 * c.fix[0] + c.fix[1])); for (const n of c.fix) assert.ok(text.includes('$' + n)); }
    else if (c.each) { assert.equal(change, 2 * c.each); assert.ok(text.includes('$' + Math.abs(c.each))); }
    else { assert.equal(change, c.n); assert.ok(text.includes('$' + Math.abs(c.n)), key); }
    if (!c.pass) assert.equal(g.decks[deck].at(-1), key);
  }
});

test('trades', () => {
  const g = game(3); own(g, 0, 1, 6); own(g, 1, 3); g.seats[1].passes = ['fund'];
  const ask = { t: 'trade', to: 1, give: { cash: 100, lands: [6] }, get: { lands: [3], passes: 1 } };
  assert.ok(!G.act(g, 1, { ...ask, to: 0 }), 'only on your turn');
  for (const bad of [{ to: 0 }, { to: 7 }, { to: 'x' }, { give: {} }, { get: {} }, { give: { cash: 1501 } }, { give: { cash: -5, lands: [6] } }, { give: { cash: .5 } }, { give: { lands: [3] } }, { get: { passes: 2 } }, { get: { lands: ['__proto__'] } }]) assert.ok(!G.act(g, 0, { ...ask, ...bad }), JSON.stringify(bad));
  assert.ok(G.act(g, 0, ask));
  assert.equal(G.actor(g), 1);
  assert.ok(!G.act(g, 2, { t: 'accept' }) && !G.act(g, 0, { t: 'accept' }));
  assert.ok(!G.act(g, 1, { t: 'trade', to: 2, give: { lands: [3] }, get: { cash: 10 } }), 'answers go to whoever asked');
  assert.ok(G.act(g, 1, { t: 'trade', to: 0, give: { lands: [3] }, get: { cash: 200 } }), 'a changed offer');
  assert.ok(G.act(g, 0, { t: 'accept' }));
  settle(g);
  assert.deepEqual([cash(g), G.ownerOf(g, 3), g.phase, g.turn], [[1300, 1700, 1500], 0, 'roll', 0]);
  assert.ok(G.act(g, 0, { ...ask, get: { passes: 1 } })); assert.ok(G.act(g, 0, { t: 'decline' }));
  assert.deepEqual([g.phase, g.now.t, g.now.why], ['traded', 'noDeal', 'back']); settle(g); assert.equal(g.phase, 'roll');
  for (let n = g.offers; n < G.MAX_OFFERS; n++) { assert.ok(G.act(g, 0, { ...ask, get: { passes: 1 } })); G.act(g, 1, { t: 'decline' }); settle(g); }
  assert.ok(!G.act(g, 0, { ...ask, get: { passes: 1 } }), 'a few offers per turn');
});

// Checks that must hold after every single step.
function sound(g) {
  const b = G.board(g), sum = Object.values(g.lands);
  for (const s of g.seats) assert.ok(Number.isInteger(s.cash) && s.cash >= 0 && s.at >= 0 && s.at < 40, JSON.stringify(s));
  assert.equal(g.houses + sum.reduce((n, l) => n + (l.houses < 5 ? l.houses : 0), 0), G.SUPPLY[g.mode].houses);
  assert.equal(g.towers + sum.filter(l => l.houses === 5).length, G.SUPPLY[g.mode].towers);
  assert.ok(g.houses >= 0 && g.towers >= 0);
  for (const [at, l] of Object.entries(g.lands)) { assert.ok(!g.seats[l.owner].out); if (l.houses) { assert.ok(G.ownsSet(g, l.owner, b[at].set)); const hs = G.members(g, b[at].set).map(x => g.lands[x].houses); assert.ok(Math.max(...hs) - Math.min(...hs) < 2 && !G.members(g, b[at].set).some(x => g.lands[x].mortgaged)); } }
  for (const d of G.DECKS) assert.equal(g.decks[d].length + g.seats.flatMap(s => s.passes).filter(x => x === d).length + (g.phase === 'card' && g.now.key === 'pass' && g.now.deck === d ? 1 : 0), 16);
}

// ---- Rooms -------------------------------------------------------------------
const K = i => String(i).repeat(16).slice(0, 16) + 'k';
function table(n, options = {}) {
  const box = {}, jobs = new Set(), T = { box, jobs };
  T.room = new Room({ send: (k, m) => (box[k] ??= []).push(structuredClone(m)), save() {}, later: fn => { const j = { fn }; jobs.add(j); return () => jobs.delete(j); }, ...options });
  T.tick = () => { const [j] = jobs; jobs.delete(j); j.fn(); };
  T.last = i => box[K(i)].findLast(m => m.t === 'state');
  T.say = (i, m) => T.room.message(K(i), { no: T.room.game?.no, step: T.room.step, ...m });
  for (let i = 0; i < n; i++) assert.equal(T.room.join(K(i), { create: !i, name: 'P' + i, debug: true }), null);
  return T;
}
const logged = room => room.logs.entries.flatMap(e => e.lines);
// Tries any move at all, legal or not, so odd orders of play are covered too.
function chaos(T, n) {
  const { room } = T, g = room.game, i = G.actor(g) ?? rnd(n), at = rnd(40), t = ['roll', 'bail', 'pass', 'buy', 'leave', 'fold', 'end', 'build', 'build', 'sell', 'mortgage', 'clear', 'accept', 'decline', 'trade', 'bid', 'quit'][rnd(17)];
  if (t === 'quit' && rnd(4)) return;
  const x = p => ({ cash: rnd(3) * 50, lands: G.landsOf(g, p).slice(0, rnd(3)), passes: 0 }), to = rnd(n);
  T.say(i, { t, at: ['bid', 'fold'].includes(t) ? g.auction?.at : at, n: (g.auction?.bid ?? 0) + 10 * rnd(30), to, give: x(i), get: x(to) });
}
test('full games of random moves in every setting stay sound', () => {
  let r = 0, ended = 0;
  for (const mode of G.MODES) for (const sale of G.SALES) for (const n of [2, 3, 4, 5, 6]) {
    const T = table(n), { room } = T;
    T.say(0, { t: 'rules', mode, sale, city: G.CITIES[r % 8], start: 500, salary: r++ % 2 ? 0 : 200 });
    T.say(0, { t: 'start' });
    const g = room.game;
    assert.deepEqual([g.mode, g.sale, g.start], [mode, sale, 500]);
    for (let s = 0; s < 8000 && g.phase !== 'over'; s++) { if (T.jobs.size && (AUTO.includes(g.phase) || !rnd(4))) T.tick(); else chaos(T, n); sound(g); }
    if (g.phase === 'over') { ended++; assert.equal(G.alive(g).length, 1); }
    assert.equal('decks' in T.last(0).game, false, 'the order of the cards is secret');
  }
  assert.ok(ended > 5);
});

test('rules, limits and turns come from the host only', () => {
  const T = table(3), { room } = T;
  T.say(1, { t: 'rules', start: 3000 }); assert.equal(room.rules.start, 1500);
  T.say(0, { t: 'rules', start: 99999, salary: 33, sale: 'x', mode: 'constructor', city: 'length' });
  assert.deepEqual(room.rules, { start: 5000, salary: 50, sale: 'choose', mode: 'classic', city: 'la' });
  T.say(0, { t: 'rules', start: NaN, salary: '9' }); assert.equal(room.rules.start, 5000);
  T.say(0, { t: 'first', id: 'p2' }); T.say(1, { t: 'start' }); assert.equal(room.game, null);
  T.say(0, { t: 'start' }); assert.equal(room.game.turn, 1);
  T.say(0, { t: 'rules', start: 500 }); assert.equal(room.rules.start, 5000, 'fixed during a game');
  const step = room.step;
  T.say(1, { t: 'roll' }); assert.equal(room.game.phase, 'rolling');
  T.say(1, { t: 'roll', step }); assert.equal(room.game.phase, 'rolling');
});

test('two bids at the same moment: the higher counts, a late one is dropped', () => {
  const T = table(3), { room } = T;
  T.say(0, { t: 'rules', sale: 'auction' }); T.say(0, { t: 'first', id: 'p1' }); T.say(0, { t: 'start' });
  const g = room.game, d = [0, 1]; room.rnd = () => d.shift();
  T.say(0, { t: 'roll' }); while (g.phase !== 'auction') T.tick();
  const { step } = room, { at } = g.auction;
  T.say(1, { t: 'bid', at, n: 50, step }); T.say(2, { t: 'bid', at, n: 50, step }); T.say(2, { t: 'bid', at, n: 100, step }); T.say(1, { t: 'bid', at: 9, n: 900, step });
  assert.deepEqual([g.auction.bid, g.auction.by], [100, 2]);
  const until = room.clock.until;
  T.say(0, { t: 'fold', at });
  assert.equal(room.clock.until, until, 'leaving does not add time');
  assert.ok(T.last(0).game.clock.left <= 5000);
  // Every bid starts the five seconds again, and at zero the land is sold to the highest bidder.
  room.clock.until -= 3000;
  T.say(1, { t: 'bid', at, n: 150 });
  assert.ok(T.last(0).game.clock.left > 4900);
  T.tick();
  assert.deepEqual([g.auction, g.lands[at].owner], [null, 1]);
});

test('pause, rejoin, new players, host handover and return', () => {
  const T = table(3), { room } = T;
  T.say(0, { t: 'first', id: 'p1' }); T.say(0, { t: 'start' });
  assert.equal(room.join(K(9), { name: 'New' }), 'playing');
  room.offline(K(1));
  T.say(0, { t: 'roll' }); assert.equal(room.game.phase, 'roll', 'paused');
  room.offline(K(0)); assert.equal(room.host.id, 'p3');
  assert.equal(room.join(K(0), { name: 'P0' }), null);
  assert.equal(room.host.id, 'p1', 'the owner is host again');
  room.join(K(1), { name: 'P1' });
  T.say(0, { t: 'roll' }); assert.equal(room.game.phase, 'rolling'); assert.equal(T.jobs.size, 1);
  room.offline(K(1)); assert.equal(T.jobs.size, 0); room.join(K(1), { name: 'P1' }); assert.equal(T.jobs.size, 1);
  let go;
  const again = new Room({ send() {}, save() {}, later: fn => { go = fn; return () => {}; } }, JSON.parse(JSON.stringify(room)));
  assert.equal(again.step, room.step); go(); assert.notEqual(again.game.phase, 'rolling', 'a restart carries on');
  room.game.seats[1].out = 1; room.offline(K(1)); assert.equal(room.paused, false, 'a bankrupt player may leave');
  T.say(0, { t: 'lobby' });
  assert.equal(room.game, null); assert.equal(T.jobs.size, 0);
  assert.ok(T.box[K(2)].some(m => m.t === 'notice' && m.code === 'ended'));
  for (const i of [4, 5, 6]) assert.equal(room.join(K(i), { name: 'P' + i }), null);
  assert.equal(room.join(K(7), { name: 'P7' }), null, 'takes the place of whoever is away');
  assert.ok(!room.players.some(p => p.key === K(1)));
  assert.equal(room.join(K(8), { name: 'P8' }), 'full');
  assert.equal(new Set(room.players.map(p => p.color)).size, 6);
  assert.ok(logged(room).length && !logged(room).some(l => l.includes('P0')), 'logs hold no names');
});

test('debug log: a new entry after a game ends or a player leaves, not after a reload', () => {
  const T = table(3), { room } = T, count = () => room.logs.entries.length, lastLine = () => room.logs.entries.at(-1).lines.at(-1);
  T.say(0, { t: 'start' });
  room.offline(K(2)); room.join(K(2), { name: 'P2' });
  assert.equal(count(), 1);
  for (let s = 0; room.game.phase !== 'over'; s++) {
    assert.ok(s < 5000);
    if (T.jobs.size) T.tick(); else chaos(T, 3);
    if (room.game.phase === 'debt') T.say(G.actor(room.game), { t: 'quit' });
    else if (s > 50) T.say(G.actor(room.game) ?? 0, { t: 'quit' });
    if (s > 50 && !T.jobs.size) room.game.seats[room.game.turn].cash = 0;
  }
  assert.match(lastLine(), /won by p\d in round/);
  assert.equal(count(), 1, 'the finished game stays the newest until something happens');
  T.say(0, { t: 'start' });
  assert.equal(count(), 2);
  assert.match(room.logs.entries[1].lines[0], /^0\.0 here: p1, p2, p3; \w+/);
  T.say(1, { t: 'exit' }); room.offline(K(1)); // the connection closes right after
  assert.match(lastLine(), /p2 left$/);
  assert.equal(room.paused, true);
  room.join(K(1), { name: 'P1' });
  assert.equal(count(), 3);
  assert.match(room.logs.entries[2].lines[0], /game \w+, round 1/);
  T.say(0, { t: 'lobby' }); T.say(0, { t: 'start' });
  assert.equal(count(), 4);
  assert.deepEqual(new Room({ send() {}, save() {}, later: () => () => {} }, structuredClone(room.toJSON())).logs.toJSON(), room.logs.toJSON());
  T.say(1, { t: 'log' }); assert.ok(!T.box[K(1)].some(m => m.t === 'log'), 'host only');
  T.say(0, { t: 'log' }); assert.equal(T.box[K(0)].findLast(m => m.t === 'log').entries.length, 4);
});

test('bots: seats, levels, traits', () => {
  const T = table(2, { bots: { think, newMind, STYLES } }), { room } = T;
  T.say(1, { t: 'bot' }); assert.equal(room.players.length, 2);
  for (let i = 0; i < 9; i++) T.say(0, { t: 'bot' });
  assert.equal(room.players.length, 6);
  assert.ok(room.players.every(p => cleanName(p.name) === p.name && p.name));
  for (const [i, level] of [[1, 5], [0, 0], [0, 6], [0, '4']]) { T.say(i, { t: 'level', level }); assert.equal(levelOf(room.traits), 3); }
  T.say(0, { t: 'level', level: 5 }); assert.equal(levelOf(room.traits), 5);
  for (const m of [{ key: 'sight', n: 11 }, { key: 'x', n: 1 }, { key: 'sight', n: 1.5 }, { key: '__proto__', n: 1 }]) T.say(0, { t: 'trait', ...m });
  T.say(1, { t: 'trait', key: 'sight', n: 2 }); assert.equal(levelOf(room.traits), 5);
  T.say(0, { t: 'trait', key: 'sight', n: 2 }); assert.equal(levelOf(room.traits), null, 'custom');
  T.say(0, { t: 'trait', key: 'sight', n: LEVELS[5].sight }); assert.equal(levelOf(room.traits), 5);
  T.say(0, { t: 'trait', key: 'sight', n: 0 }); assert.equal(LEVELS[5].sight, 10, 'presets never change');
  assert.equal(room.join('k'.repeat(20), { name: 'Late' }), null, 'a friend takes a bot\u2019s seat');
  assert.equal(room.players.filter(p => p.bot).length, 3);
});
// The person turns trades down at first. If they always did, no area
// might ever be completed, and a few games would never end.
test('one person and bots play whole games at every level and with odd traits', () => {
  let r = 0;
  for (const traits of [...Object.values(LEVELS), Object.fromEntries(TRAITS.map(k => [k, 0])), Object.fromEntries(TRAITS.map(k => [k, 10]))]) for (const mode of G.MODES) {
    const T = table(1, { bots: { think, newMind, STYLES } }), { room } = T, sale = G.SALES[r++ % 3];
    for (let i = 0; i < 1 + r % 5; i++) T.say(0, { t: 'bot' });
    for (const k of TRAITS) T.say(0, { t: 'trait', key: k, n: traits[k] });
    T.say(0, { t: 'rules', mode, sale, start: 1000 }); T.say(0, { t: 'start' });
    const g = room.game;
    for (let s = 0; g.phase !== 'over'; s++) {
      assert.ok(s < 60000, 'ends');
      if (T.jobs.size && !(G.actor(g) === 0 && (g.phase === 'debt' || (g.phase === 'trade' && g.round > 60)))) T.tick();
      else { assert.equal(G.actor(g), 0, 'a bot never stalls'); T.say(0, { t: { roll: 'roll', offer: g.seats[0].cash > 400 ? 'buy' : 'leave', end: 'end', trade: g.round > 60 ? 'accept' : 'decline', debt: 'quit' }[g.phase] }); }
      sound(g);
    }
    assert.ok(!logged(room).some(l => l.includes('refused')));
    assert.ok(!/taste|"style"/.test(JSON.stringify(T.last(0).game) + JSON.stringify(T.last(0).players)), 'bot thoughts stay on the server');
  }
});

test('names', () => {
  for (const a of FIRST) for (const b of SECOND) assert.equal(cleanName(a + b), a + b);
  assert.match(randomName(), /^[A-Za-z]{4,12}$/);
});
test('change log: newest first, and complete in every language', () => {
  const dates = CHANGES.map(c => c.date);
  assert.deepEqual(dates, [...new Set(dates)].sort().reverse());
  for (const x of CHANGES.flatMap(c => c.items)) {
    for (const tag of Object.keys(LANGUAGES)) assert.ok(x[tag], x.en + ' ' + tag);
    assert.match(x.build, /^[0-9a-f]{7}$/, x.en + ': run `npm run stamp`');
  }
});
test('every language has every text, with the same blanks', async () => {
  await Promise.all(Object.keys(LANGUAGES).map(loadLanguage));
  const flat = (o, at = '') => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? flat(v, at + k + '.') : [[at + k, v]]));
  const blanks = v => (v.match(/\{\w+\}/g) ?? []).sort().join();
  assert.deepEqual(Object.keys(STRINGS).sort(), Object.keys(LANGUAGES).sort());
  for (const tag of Object.keys(LANGUAGES)) {
    const mine = new Map(flat(STRINGS[tag])), en = flat(STRINGS.en);
    assert.deepEqual([...mine.keys()].sort(), en.map(([k]) => k).sort(), tag);
    for (const [k, v] of en) assert.equal(blanks(mine.get(k)), blanks(v), `${tag} ${k}`);
    const { places, cities, boards, traits, traitHints } = STRINGS[tag];
    for (const b of Object.values(G.BOARDS)) for (const s of b) if (!['street', 'station', 'sight'].includes(s.t)) assert.ok(places[s.k], s.k);
    // Every city names each area and all of its lands, once.
    for (const c of G.CITIES) {
      assert.ok(cities[c], c);
      const names = [];
      for (const set of [...Object.keys(G.COLORS), 'station', 'sight']) {
        const list = boards[c][set];
        assert.equal(list.length - 1, G.members({ mode: 'full' }, set).length, `${c} ${set}`);
        names.push(...list.slice(1));
      }
      assert.equal(new Set(names).size, 33, c);
    }
    for (const k of TRAITS) assert.ok(traits[k] && traitHints[k], k);
  }
  // Every text the page asks for exists.
  const app = readFileSync(new URL('../docs/app.js', import.meta.url), 'utf8');
  for (const [, k] of app.matchAll(/\bt\('(\w+)'/g)) assert.ok(k.endsWith('_') || k in STRINGS.en, k);
  assert.deepEqual(['fr', 'zh-TW', 'pt-PT', 'EN-gb', 'hi-IN'].map(matchLanguage), [null, 'zh-Hant', 'pt-BR', 'en', 'hi']);
});
test('the page carries the current build tag', () => {
  assert.equal(readFileSync(new URL('../docs/index.html', import.meta.url), 'utf8'), stamped(), 'run npm run stamp');
});

test('bots pace their bids when all land is auctioned', () => {
  const top = (sale, at, cash) => { // the bid at which a level 5 bot of average nerve drops out
    const g = game(4, { sale }), mind = { ...newMind('builder'), nerve: 0 };
    g.seats.forEach(s => { s.cash = cash; });
    g.phase = 'auction'; g.auction = { at, bid: 0, by: 1, outs: [], bids: 1 };
    while (g.auction.bid < cash && think(g, 0, LEVELS[5], mind).move.t === 'bid') g.auction.bid += 10;
    return g.auction.bid / G.board(g)[at].price;
  };
  const mean = cash => [6, 16, 24].reduce((n, at) => n + top('auction', at, cash), 0) / 3;
  assert.ok(mean(1500) > .8 && mean(1500) < 2.2, String(mean(1500)));
  assert.ok(mean(500) < mean(1500) * .8, 'less cash in the game, lower bids');
});

test('a bot with far more cash blocks a rival\u2019s last land, once little land is left', () => {
  const g = game(4, { sale: 'auction', salary: 300 }), reds = G.members(g, 'red'), at = reds[0];
  G.board(g).forEach((sq, x) => { if (sq.set && x !== at) g.lands[x] = { owner: reds.includes(x) ? 0 : 2 + x % 2, houses: 0, mortgaged: false }; });
  [727, 1437, 100, 100].forEach((n, i) => { g.seats[i].cash = n; });
  g.phase = 'auction'; g.auction = { at, bid: 470, by: 0, outs: [2, 3], bids: 9 };
  const bid = () => think(g, 1, LEVELS[5], { ...newMind('builder'), nerve: 0 }).move.t;
  assert.equal(bid(), 'bid');
  g.seats[1].cash = 800; assert.equal(bid(), 'fold', 'not when it would cost most of what it has');
  // Having bought it for 730, it does not hand it over for less.
  const mind = { ...newMind('builder'), nerve: 0 };
  g.seats[1].cash = 1437; g.auction.bid = 720;
  assert.deepEqual(think(g, 1, LEVELS[5], mind).move, { t: 'bid', n: 730 });
  g.seats[1].cash = 707; g.lands[at] = { owner: 1, houses: 0, mortgaged: false }; g.auction = null; g.phase = 'trade';
  g.seats[0].cash = 1000;
  const answer = cash => { g.offers++; g.trade = { from: 0, to: 1, give: { cash, lands: [], passes: 0 }, get: { cash: 0, lands: [at], passes: 0 }, replies: 1 }; return think(g, 1, LEVELS[5], mind).move.t; };
  assert.equal(answer(510), 'decline'); assert.equal(answer(720), 'decline'); assert.equal(answer(900), 'accept');
  g.round += 12; g.seats[0].cash = 1400;
  const least = () => { for (let n = 0; ; n += 10) { mind.talks = {}; if (answer(n) === 'accept') return n; } };
  const later = least(); g.seats[1].cash = 1437; mind.paid[at].round = g.round;
  assert.ok(least() >= 730 && later !== least(), 'later on only the table counts');
});
test('counter offers come down unevenly and never show the lowest price', () => {
  let same = 0;
  for (let n = 0; n < 40; n++) {
    const g = game(4, { sale: 'choose' }), at = G.members(g, 'orange')[0], mind = newMind('builder');
    G.members(g, 'orange').forEach((x, k) => { g.lands[x] = { owner: k ? 0 : 1, houses: 0, mortgaged: false }; });
    g.phase = 'trade'; g.seats.forEach(s => { s.cash = 3000; });
    const say = (cash, m = mind, replies = 0) => { g.offers++; g.trade = { from: 0, to: 1, give: { cash, lands: [], passes: 0 }, get: { cash: 0, lands: [at], passes: 0 }, replies }; return think(g, 1, LEVELS[5], m).move; };
    const list = [];
    for (let x; (x = say(300)).t === 'trade';) list.push(x.get.cash);
    assert.ok(list.length >= 2 && list.length <= 4, `${list}`);
    assert.ok(list.every((x, k) => !k || x < list[k - 1]), 'always lower');
    const least = (() => { for (let c = 300; ; c += 10) if (say(c, newMind('builder'), 1).t === 'accept') return c; })();
    assert.ok(list.at(-1) > least, 'the lowest price stays secret');
    const fresh = newMind('builder'), ask = say(300, fresh).get.cash;
    assert.equal(say(ask, fresh).t, 'accept', 'what it asked for is good enough');
    g.offers--; assert.equal(say(300, fresh).t, think(g, 1, LEVELS[5], fresh).move.t);
    same += list[0] === ask;
  }
  assert.ok(same < 20, 'the first price differs from talk to talk');
});
test('bots bid on land they do not need, and make a rival pay for the last land of a color', () => {
  const top = (level, set, held) => { // the bid at which three bots stop bidding against player 0
    const g = game(4, { sale: 'auction' }), lands = G.members(g, set), at = lands.at(-1), minds = g.seats.map(() => ({ ...newMind('builder'), nerve: 0, taste: Object.fromEntries(G.SETS.map(s => [s, 0])) }));
    if (held) for (const x of lands.slice(0, -1)) g.lands[x] = { owner: 0, houses: 0, mortgaged: false };
    g.seats.forEach(s => { s.cash = 900; });
    g.phase = 'auction'; g.auction = { at, bid: 0, by: 0, outs: [], bids: 0 };
    for (let raised = true; raised;) {
      raised = false;
      for (const i of [1, 2, 3]) if (G.canBid(g, i)) {
        const x = think(g, i, LEVELS[level], minds[i]);
        if (x) { raised ||= x.move.t === 'bid'; G.act(g, i, x.move); }
      }
      if (raised && !(raised = G.act(g, 0, { t: 'bid', n: g.auction.bid + 10 }))) break;
    }
    return g.auction.bid;
  };
  const price = G.board(game(4))[G.members(game(4), 'orange').at(-1)].price;
  assert.ok(top(5, 'orange', true) > top(5, 'orange', false) * 1.2, 'they drive the price up');
  for (const level of [1, 3, 5]) assert.ok(top(level, 'orange', false) >= price / 2, 'at least the mortgage value');
});
