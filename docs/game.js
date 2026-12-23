// The rules, with no interface and no timers. The room decides when each step plays.
export const MIN_PLAYERS = 2, MAX_PLAYERS = 6;
export const START = { min: 500, max: 5000, step: 100, normal: 1500 }; // starting balance
export const SALARY = { min: 0, max: 1000, step: 50, normal: 200 };    // cash each time around
export const SALES = ['choose', 'auction', 'none']; // unowned land: buy or auction, always auction, buy or leave it
export const MODES = ['classic', 'full'];           // full: no chance or tax squares, more lands and landmarks
export const BAIL = 50, JAIL = 10, MIN_RAISE = 10, MAX_OFFERS = 5;

// ---- The board ---------------------------------------------------------------
// Every city uses the same squares and prices. Only the names differ, and those are in strings.js.
export const CITIES = ['la', 'taipei', 'saopaulo', 'tokyo', 'london', 'moscow', 'madrid', 'delhi'];
// One color per area of the city, from the cheapest to the dearest. The value is the price of one house.
export const COLORS = { brown: 50, sky: 50, pink: 100, orange: 100, red: 150, yellow: 150, green: 200, blue: 200 };
export const SETS = [...Object.keys(COLORS), 'station', 'utility', 'sight'];
// rent: alone, then with 1 to 4 houses, then with a tower.
// No two streets cost the same. Where the original game repeats a price, one land is a step cheaper and the
// other a step dearer, so a whole area still costs and earns what it always did.
const street = (k, set, price, ...rent) => ({ t: 'street', k, set, price, rent, build: COLORS[set] });
const station = k => ({ t: 'station', k, set: 'station', price: 200 });
const utility = k => ({ t: 'utility', k, set: 'utility', price: 150 });
const sight = k => ({ t: 'sight', k, set: 'sight', price: 160 });
export const UTILITY = [0, 4, 10, 16]; // times the dice, by how many the owner has
export const SIGHT = 5; // a landmark's rent: this, times the owner's landmarks, times all of their lands
const card = deck => ({ t: 'card', k: deck }), tax = (k, n) => ({ t: 'tax', k, n });
const CLASSIC = [
  { t: 'go', k: 'go' },
  street('brown1', 'brown', 50, 2, 10, 30, 90, 160, 250), card('fund'),
  street('brown3', 'brown', 70, 4, 20, 60, 180, 320, 450), tax('incomeTax', 200), station('station1'),
  street('sky1', 'sky', 90, 5, 25, 85, 255, 375, 525), card('chance'),
  street('sky3', 'sky', 110, 7, 35, 95, 285, 425, 575),
  street('sky4', 'sky', 120, 8, 40, 100, 300, 450, 600),
  { t: 'jail', k: 'jail' },
  street('pink1', 'pink', 130, 9, 45, 140, 430, 600, 700), utility('power'),
  street('pink2', 'pink', 150, 11, 55, 160, 470, 650, 800),
  street('pink3', 'pink', 160, 12, 60, 180, 500, 700, 900), station('station2'),
  street('orange1', 'orange', 170, 13, 65, 190, 525, 725, 925), card('fund'),
  street('orange3', 'orange', 190, 15, 75, 210, 575, 775, 975),
  street('orange4', 'orange', 200, 16, 80, 220, 600, 800, 1000),
  { t: 'parking', k: 'parking' },
  street('red1', 'red', 210, 17, 85, 230, 675, 850, 1025), card('chance'),
  street('red3', 'red', 230, 19, 95, 270, 725, 900, 1075),
  street('red4', 'red', 240, 20, 100, 300, 750, 925, 1100), station('station3'),
  street('yellow1', 'yellow', 250, 21, 105, 315, 775, 950, 1125),
  street('yellow2', 'yellow', 270, 23, 115, 345, 825, 1000, 1175), utility('water'),
  street('yellow3', 'yellow', 280, 24, 120, 360, 850, 1025, 1200),
  { t: 'arrest', k: 'arrest' },
  street('green1', 'green', 290, 25, 125, 375, 875, 1075, 1250),
  street('green2', 'green', 310, 27, 135, 405, 925, 1125, 1300), card('fund'),
  street('green3', 'green', 320, 28, 150, 450, 1000, 1200, 1400), station('station4'), card('chance'),
  street('blue1', 'blue', 350, 35, 175, 500, 1100, 1300, 1500), tax('luxuryTax', 100),
  street('blue2', 'blue', 400, 50, 200, 600, 1400, 1700, 2000),
];
// Without chance and tax there are eight empty squares. Four join the cheap and middle areas beside them.
// The dear areas stay small, or nobody could finish them, so the rest are a third utility and three landmarks.
const EXTRA = {
  2: street('brown2', 'brown', 60, 3, 15, 45, 135, 240, 350), 4: sight('sight1'),
  7: street('sky2', 'sky', 100, 6, 30, 90, 270, 400, 550),
  17: street('orange2', 'orange', 180, 14, 70, 200, 550, 750, 950),
  22: street('red2', 'red', 220, 18, 90, 250, 700, 875, 1050),
  33: sight('sight2'), 36: utility('net'), 38: sight('sight3'),
};
export const BOARDS = { classic: CLASSIC, full: CLASSIC.map((sq, i) => EXTRA[i] ?? sq) };
export const SUPPLY = { classic: { houses: 32, towers: 12 }, full: { houses: 38, towers: 14 } };
export const board = g => BOARDS[g.mode];
export const isLand = sq => !!sq.set;
const membersOf = Object.fromEntries(MODES.map(m => [m, Object.fromEntries(SETS.map(s => [s, BOARDS[m].flatMap((sq, i) => (sq.set === s ? [i] : []))]))]));
export const members = (g, set) => membersOf[g.mode][set];

// ---- Cards -------------------------------------------------------------------
// to: go to a square. near: the next one of a kind. n: from the bank, or to it when negative.
// each: from every other player, or to them when negative. fix: per house and per tower.
export const CARDS = {
  chance: {
    top: { to: 39 }, go: { to: 0 }, red: { to: 24 }, pink: { to: 11 }, fly: { to: 5 },
    plane1: { near: 'station' }, plane2: { near: 'station' }, util: { near: 'utility' },
    dividend: { n: 50 }, pass: { pass: true }, back: { back: 3 }, arrest: { jail: true },
    repairs: { fix: [25, 100] }, speeding: { n: -15 }, chair: { each: -50 }, loan: { n: 150 },
  },
  fund: {
    go: { to: 0 }, error: { n: 200 }, doctor: { n: -50 }, stock: { n: 50 }, pass: { pass: true }, arrest: { jail: true },
    holiday: { n: 100 }, refund: { n: 20 }, birthday: { each: 10 }, insurance: { n: 100 }, hospital: { n: -100 },
    school: { n: -50 }, advice: { n: 25 }, streets: { fix: [40, 115] }, contest: { n: 10 }, inherit: { n: 100 },
  },
};
export const DECKS = Object.keys(CARDS);

// ---- Setup and lookups -------------------------------------------------------
// rnd(n) returns 0 to n - 1.
const chance = n => Math.floor(Math.random() * n);
function shuffle(list, rnd) {
  for (let i = list.length - 1; i > 0; i--) { const j = rnd(i + 1); [list[i], list[j]] = [list[j], list[i]]; }
  return list;
}
export function newGame(ids, { first = 0, no = 1, start = START.normal, salary = SALARY.normal, sale = 'choose', mode = 'classic', city = CITIES[0] } = {}, rnd = chance) {
  return {
    v: 2, no, mode, city, start, salary, sale, turn: first, round: 1, begins: first, phase: 'roll', dice: null, doubles: 0, again: false, offers: 0, rolls: 0,
    seats: ids.map(id => ({ id, cash: start, at: 0, jail: 0, passes: [], out: 0 })), // jail: which try comes next. out: the order of leaving
    lands: {}, // square -> { owner, houses (5 is a tower), mortgaged }
    ...SUPPLY[mode], decks: Object.fromEntries(DECKS.map(d => [d, shuffle(Object.keys(CARDS[d]), rnd)])),
    debts: [], then: null, now: null, auction: null, trade: null, winner: null,
  };
}
export const total = g => g.dice[0] + g.dice[1];
export const alive = g => g.seats.flatMap((s, i) => (s.out ? [] : [i]));
export const ownerOf = (g, at) => g.lands[at]?.owner ?? null;
export const landsOf = (g, i) => Object.keys(g.lands).map(Number).filter(at => g.lands[at].owner === i).sort((a, b) => order(g, a) - order(g, b));
const order = (g, at) => SETS.indexOf(board(g)[at].set) * 40 + at;
export const ownsSet = (g, i, set) => members(g, set).every(at => ownerOf(g, at) === i);
const built = (g, set) => members(g, set).some(at => g.lands[at]?.houses);
export const loanOf = sq => sq.price / 2;
export const clearCost = sq => Math.ceil(loanOf(sq) * 11 / 10);
// Whose move the table is waiting for, or null.
export const actor = g => (['roll', 'offer', 'end'].includes(g.phase) ? g.turn : g.phase === 'debt' ? g.debts[0].from : g.phase === 'trade' ? g.trade.to : null);
// All the cash a player could raise from the bank, and what they own in full.
export const raisable = (g, i) => g.seats[i].cash + landsOf(g, i).reduce((n, at) => { const sq = board(g)[at], l = g.lands[at]; return n + (l.mortgaged ? 0 : loanOf(sq)) + (l.houses ? l.houses * sq.build / 2 : 0); }, 0);
export const worth = (g, i) => g.seats[i].cash + landsOf(g, i).reduce((n, at) => { const sq = board(g)[at], l = g.lands[at]; return n + (l.mortgaged ? loanOf(sq) : sq.price) + (l.houses ? l.houses * sq.build : 0); }, 0);

// Rent for a visitor. special doubles airports and makes utilities charge ten times the dice.
export function rentAt(g, at, dice = 7, special = false) {
  const sq = board(g)[at], l = g.lands[at];
  if (!l || l.mortgaged) return 0;
  const same = members(g, sq.set).filter(x => ownerOf(g, x) === l.owner).length;
  if (sq.t === 'station') return 25 * 2 ** (same - 1) * (special ? 2 : 1);
  if (sq.t === 'utility') return dice * (special ? 10 : UTILITY[same]);
  if (sq.t === 'sight') return SIGHT * same * landsOf(g, l.owner).length;
  return l.houses ? sq.rent[l.houses] : sq.rent[0] * (ownsSet(g, l.owner, sq.set) ? 2 : 1);
}

// ---- What may be done with land ----------------------------------------------
const evenly = (g, set, at, by) => members(g, set).every(x => by * (g.lands[at].houses - g.lands[x].houses) <= 0);
export function canBuild(g, i, at) {
  const sq = board(g)[at], l = g.lands[at];
  return sq.t === 'street' && l?.owner === i && l.houses < 5 && ownsSet(g, i, sq.set) && members(g, sq.set).every(x => !g.lands[x].mortgaged)
    && evenly(g, sq.set, at, 1) && g.seats[i].cash >= sq.build && (l.houses === 4 ? g.towers : g.houses) > 0;
}
export function canSell(g, i, at) {
  const l = g.lands[at];
  return l?.owner === i && l.houses > 0 && evenly(g, board(g)[at].set, at, -1);
}
// A tower breaks down into four houses. When the bank has too few, the whole city is sold at once.
export const sellsAll = (g, at) => g.lands[at].houses === 5 && g.houses < 4;
export const sellGain = (g, at) => { const sq = board(g)[at]; return sellsAll(g, at) ? members(g, sq.set).reduce((n, x) => n + g.lands[x].houses, 0) * sq.build / 2 : sq.build / 2; };
export const canMortgage = (g, i, at) => { const l = g.lands[at]; return l?.owner === i && !l.mortgaged && !built(g, board(g)[at].set); };
export const canClear = (g, i, at) => { const l = g.lands[at]; return l?.owner === i && l.mortgaged && g.seats[i].cash >= clearCost(board(g)[at]); };
export const canTrade = (g, i, at) => ownerOf(g, at) === i && !built(g, board(g)[at].set);

function manage(g, i, t, at) {
  if (actor(g) !== i || g.phase === 'trade' || !Object.hasOwn(g.lands, at)) return false;
  const s = g.seats[i], sq = board(g)[at], l = g.lands[at], owing = g.phase === 'debt';
  if (t === 'build' && !owing && canBuild(g, i, at)) {
    s.cash -= sq.build;
    if (l.houses === 4) { g.towers--; g.houses += 4; } else g.houses--;
    l.houses++;
  } else if (t === 'sell' && canSell(g, i, at)) {
    s.cash += sellGain(g, at);
    if (sellsAll(g, at)) for (const x of members(g, sq.set)) { if (g.lands[x].houses === 5) g.towers++; else g.houses += g.lands[x].houses; g.lands[x].houses = 0; }
    else { if (l.houses === 5) { g.towers++; g.houses -= 4; } else g.houses++; l.houses--; }
  } else if (t === 'mortgage' && canMortgage(g, i, at)) {
    s.cash += loanOf(sq);
    l.mortgaged = true;
  } else if (t === 'clear' && !owing && canClear(g, i, at)) {
    s.cash -= clearCost(sq);
    l.mortgaged = false;
  } else return false;
  if (owing && s.cash >= g.debts[0].n) settle(g);
  return true;
}

// ---- Every move a player can make ---------------------------------------------
export function act(g, i, msg, rnd = chance) {
  const s = g.seats[i], mine = actor(g) === i;
  if (!s || s.out || g.phase === 'over') return false;
  switch (msg.t) {
    case 'roll':
      if (!mine || g.phase !== 'roll') return false;
      g.dice = [rnd(6) + 1, rnd(6) + 1];
      g.rolls++;
      g.phase = 'rolling';
      return true;
    case 'bail':
      if (!mine || g.phase !== 'roll' || !s.jail || s.cash < BAIL) return false;
      s.cash -= BAIL;
      s.jail = 0;
      return true;
    case 'pass': // leave jail with a card
      if (!mine || g.phase !== 'roll' || !s.jail || !s.passes.length) return false;
      g.decks[s.passes.shift()].push('pass');
      s.jail = 0;
      return true;
    case 'buy': {
      const sq = board(g)[s.at];
      if (!mine || g.phase !== 'offer' || s.cash < sq.price) return false;
      take(g, i, s.at, sq.price);
      return true;
    }
    case 'leave': // not buying
      if (!mine || g.phase !== 'offer') return false;
      if (g.sale === 'none') proceed(g); else startAuction(g, s.at);
      return true;
    case 'bid': {
      const a = g.auction;
      if (g.phase !== 'auction' || a.by === i || a.outs.includes(i) || !Number.isInteger(msg.n) || msg.n > s.cash) return false;
      if (msg.n < a.bid + MIN_RAISE && !(msg.n === s.cash && msg.n > a.bid)) return false; // the last of someone's cash may be a smaller step
      a.bid = msg.n;
      a.by = i;
      a.bids++;
      return true;
    }
    case 'fold':
      if (g.phase !== 'auction' || g.auction.by === i || g.auction.outs.includes(i)) return false;
      g.auction.outs.push(i);
      return true;
    case 'build': case 'sell': case 'mortgage': case 'clear': return manage(g, i, msg.t, msg.at);
    case 'end':
      if (!mine || g.phase !== 'end') return false;
      nextTurn(g);
      return true;
    case 'quit': // cannot pay
      if (!mine || g.phase !== 'debt') return false;
      bankrupt(g, i);
      return true;
    case 'trade': return propose(g, i, msg);
    case 'accept':
      if (!mine || g.phase !== 'trade') return false;
      swap(g);
      return true;
    case 'decline': // by the one asked, or taken back by the one who asked
      if (g.phase !== 'trade' || (!mine && g.trade.from !== i)) return false;
      noDeal(g, mine ? 'no' : 'back');
      return true;
  }
  return false;
}

// ---- Steps that play by themselves ---------------------------------------------
export function advance(g) {
  switch (g.phase) {
    case 'rolling': return rolled(g);
    case 'moving': return stopped(g);
    case 'card': return applyCard(g);
    case 'pay': return settle(g);
    case 'auction': return closeAuction(g);
    case 'trade': return noDeal(g, 'late');
    case 'traded': {
      const { back } = g.now;
      if (back === 'debt') settle(g); else g.phase = back;
    }
  }
}
function rolled(g) {
  const s = g.seats[g.turn], double = g.dice[0] === g.dice[1];
  g.again = false;
  if (s.jail) {
    if (double) { s.jail = 0; return walk(g, total(g)); }
    if (s.jail < 3) { s.jail++; return proceed(g); }
    s.jail = 0; // third try: pay and move
    return charge(g, [{ from: g.turn, to: null, n: BAIL }], 'bail', 'walk');
  }
  if (double && ++g.doubles === 3) return arrest(g);
  g.again = double;
  walk(g, total(g));
}
function walk(g, n) {
  const s = g.seats[g.turn], from = s.at, to = (from + n + 40) % 40;
  s.at = to;
  g.now = { t: 'move', who: g.turn, from, to, n, go: n > 0 && to < from };
  g.phase = 'moving';
}
function arrest(g) {
  const s = g.seats[g.turn];
  g.now = { t: 'arrest', who: g.turn, from: s.at, to: JAIL, n: 0 };
  s.at = JAIL;
  s.jail = 1;
  g.again = false;
  g.phase = 'moving';
}
function stopped(g) {
  if (g.now.t === 'arrest') return proceed(g);
  if (g.now.go && g.salary) return charge(g, [{ from: null, to: g.turn, n: g.salary }], 'go', 'arrive');
  arrive(g);
}
function arrive(g) {
  const s = g.seats[g.turn], sq = board(g)[s.at], special = g.special;
  g.special = false;
  if (isLand(sq)) {
    const owner = ownerOf(g, s.at);
    if (owner === null) {
      if (g.sale === 'auction') return startAuction(g, s.at);
      if (raisable(g, g.turn) >= sq.price) { g.phase = 'offer'; return; }
      return g.sale === 'choose' ? startAuction(g, s.at) : proceed(g);
    }
    const n = owner === g.turn ? 0 : rentAt(g, s.at, total(g), special);
    return n ? charge(g, [{ from: g.turn, to: owner, n }], 'rent') : proceed(g);
  }
  if (sq.t === 'tax') return charge(g, [{ from: g.turn, to: null, n: sq.n }], 'tax');
  if (sq.t === 'arrest') return arrest(g);
  if (sq.t === 'card') {
    const key = g.decks[sq.k].shift();
    if (key !== 'pass') g.decks[sq.k].push(key);
    g.now = { t: 'card', who: g.turn, deck: sq.k, key };
    g.phase = 'card';
    return;
  }
  proceed(g);
}
function applyCard(g) {
  const { deck, key } = g.now, c = CARDS[deck][key], s = g.seats[g.turn], others = alive(g).filter(i => i !== g.turn);
  if (c.jail) return arrest(g);
  if (c.back) return walk(g, -c.back);
  if (c.to != null) return walk(g, (c.to - s.at + 40) % 40 || 40);
  if (c.near) {
    let n = 1;
    while (board(g)[(s.at + n) % 40].t !== c.near) n++;
    g.special = true;
    return walk(g, n);
  }
  if (c.pass) { s.passes.push(deck); return proceed(g); }
  let n = c.n ?? 0;
  if (c.fix) for (const at of landsOf(g, g.turn)) { const h = g.lands[at].houses; n -= h === 5 ? c.fix[1] : h * c.fix[0]; }
  if (c.each) return charge(g, others.map(i => (c.each > 0 ? { from: i, to: g.turn, n: c.each } : { from: g.turn, to: i, n: -c.each })), 'card');
  if (!n) return proceed(g);
  charge(g, [n > 0 ? { from: null, to: g.turn, n } : { from: g.turn, to: null, n: -n }], 'card');
}

// ---- Money -------------------------------------------------------------------
// Payments wait in g.debts until they can be made. then: what follows when all are settled.
function charge(g, debts, why, then = 'proceed') {
  g.debts = debts.map(d => ({ ...d, why }));
  g.then = then;
  settle(g);
}
function settle(g) {
  const left = alive(g);
  if (left.length === 1) { g.winner = left[0]; g.debts = []; g.phase = 'over'; return; }
  const gone = i => i !== null && g.seats[i].out;
  g.debts = g.debts.filter(d => !gone(d.from) && !gone(d.to));
  const moves = [];
  while (g.debts.length) {
    const { from, to, n } = g.debts[0];
    if (from !== null && g.seats[from].cash < n) break;
    if (from !== null) g.seats[from].cash -= n;
    if (to !== null) g.seats[to].cash += n;
    moves.push([from, to, n]);
    const { why } = g.debts.shift();
    g.now = { t: why, moves, at: g.seats[g.turn].at };
  }
  if (moves.length) g.phase = 'pay';
  else if (g.debts.length) {
    // Bankrupt at once when even selling and mortgaging everything would not be enough.
    const { from, n } = g.debts[0];
    if (raisable(g, from) < n) bankrupt(g, from); else g.phase = 'debt';
  }
  else {
    const then = g.then;
    g.then = null;
    if (g.seats[g.turn].out) nextTurn(g);
    else if (then === 'walk') walk(g, total(g));
    else if (then === 'arrive') arrive(g);
    else proceed(g);
  }
}
function take(g, i, at, n) {
  g.seats[i].cash -= n;
  g.lands[at] = { owner: i, houses: 0, mortgaged: false };
  g.now = { t: 'buy', moves: [[i, null, n]], at };
  g.debts = [];
  g.then = 'proceed';
  g.phase = 'pay';
}
function bankrupt(g, i) {
  const s = g.seats[i], { to, n } = g.debts[0], lands = landsOf(g, i);
  for (const at of lands) {
    const l = g.lands[at];
    if (l.houses) { s.cash += l.houses * board(g)[at].build / 2; if (l.houses === 5) g.towers++; else g.houses += l.houses; l.houses = 0; }
  }
  const moves = to !== null ? [[i, to, s.cash]] : [[i, null, s.cash]];
  for (const at of lands) if (to === null) delete g.lands[at]; else g.lands[at].owner = to;
  if (to !== null) { g.seats[to].cash += s.cash; g.seats[to].passes.push(...s.passes); }
  else for (const d of s.passes) g.decks[d].push('pass');
  s.passes = [];
  s.cash = 0;
  s.jail = 0;
  s.out = 1 + g.seats.filter(x => x.out).length;
  g.now = { t: 'out', who: i, to, n, moves };
  g.phase = 'pay'; // settle() ends the game after this when one player is left
}

// ---- Auctions and trades -------------------------------------------------------
function startAuction(g, at) {
  g.auction = { at, bid: 0, by: null, outs: [], bids: 0 };
  g.phase = 'auction';
}
export const canBid = (g, i) => g.phase === 'auction' && !g.seats[i].out && g.auction.by !== i && !g.auction.outs.includes(i) && g.seats[i].cash > g.auction.bid;
export const quiet = g => !g.seats.some((s, i) => canBid(g, i)); // nobody can raise any more
function closeAuction(g) {
  const { at, bid, by } = g.auction;
  g.auction = null;
  if (by === null) proceed(g); else take(g, by, at, bid);
}
const side = (g, i, x) => {
  const cash = x?.cash ?? 0, passes = x?.passes ?? 0, lands = Array.isArray(x?.lands) ? [...new Set(x.lands)] : [], s = g.seats[i];
  if (!Number.isInteger(cash) || cash < 0 || cash > s.cash || !Number.isInteger(passes) || passes < 0 || passes > s.passes.length || !lands.every(at => Number.isInteger(at) && canTrade(g, i, at))) return null;
  return cash || passes || lands.length ? { cash, passes, lands } : null;
};
function propose(g, i, msg) {
  const reply = g.phase === 'trade', to = msg.to;
  if (actor(g) !== i || !Number.isInteger(to) || to === i || !g.seats[to] || g.seats[to].out || (reply ? to !== g.trade.from : g.offers >= MAX_OFFERS)) return false;
  const give = side(g, i, msg.give), get = side(g, to, msg.get);
  if (!give || !get) return false;
  if (reply && g.trade.replies >= MAX_OFFERS) return false;
  if (!reply) g.offers++;
  g.trade = { from: i, to, give, get, back: reply ? g.trade.back : g.phase, replies: reply ? g.trade.replies + 1 : 0 };
  g.phase = 'trade';
  return true;
}
function swap(g) {
  const { from, to, give, get, back } = g.trade;
  for (const [a, b, x] of [[from, to, give], [to, from, get]]) {
    g.seats[a].cash -= x.cash;
    g.seats[b].cash += x.cash;
    g.seats[b].passes.push(...g.seats[a].passes.splice(0, x.passes));
    for (const at of x.lands) g.lands[at].owner = b;
  }
  g.now = { t: 'trade', from, to, give, get, back, moves: [[from, to, give.cash], [to, from, get.cash]].filter(m => m[2]) };
  g.trade = null;
  g.phase = 'traded';
}

// why: 'no' turned down, 'back' taken back, 'late' not answered in time.
function noDeal(g, why) {
  const { from, to, back } = g.trade;
  g.now = { t: 'noDeal', from, to, why, back };
  g.trade = null;
  g.phase = 'traded';
}

// ---- Turns -------------------------------------------------------------------
function proceed(g) {
  if (g.seats[g.turn].out) return nextTurn(g);
  if (g.again) { g.again = false; g.phase = 'roll'; }
  else g.phase = 'end'; // time to trade, build or mortgage until the player passes
}
function nextTurn(g) {
  do {
    g.turn = (g.turn + 1) % g.seats.length;
    if (g.turn === g.begins) g.round++;
  } while (g.seats[g.turn].out);
  g.doubles = g.offers = 0;
  g.again = false;
  g.phase = 'roll';
}
