// Chooses a bot's moves. How well it plays is set by six traits, described in docs/traits.js. The
// lower levels make the mistakes people make, never random ones.
// Everything on the table is public, and no bot sees hidden cards.
import { SETS, BAIL, JAIL, MIN_RAISE, act, actor, alive, board, canBid, canBuild, canClear, canMortgage, canSell, canTrade, clearCost, CARDS, DECKS, landsOf, loanOf, members, ownerOf, raisable, rentAt } from '../docs/game.js';
import { strengths } from '../docs/traits.js';

// Personalities: how much more or less each keeps back, bids and trades, and what it is fond of.
export const STYLES = {
  builder: { guard: -.7, bid: 0, deals: 0, likes: {} },
  saver: { guard: .9, bid: -.25, deals: -.3, likes: {} },
  dealer: { guard: 0, bid: -.05, deals: .6, likes: {} },
  collector: { guard: -.2, bid: .3, deals: 0, likes: { station: .6, utility: .5, sight: .5 } },
};
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
// What a bot carries through one game. refused: trades that were turned down, not asked again for a while.
// nerve: how freely it bids, see pace().
export const newMind = style => ({ style, asked: -9, refused: {}, nerve: +(Math.random() * 2 - 1).toFixed(2), taste: Object.fromEntries(SETS.map(s => [s, +gauss().toFixed(2)])) });

const LAND = .028; // how often a visitor's turn ends on a given square
const FAIR = 25;   // what a trade must bring to be worth the trouble
const PUSH = .65;  // how much of a land's worth to a rival a bot makes them pay
const RICH = 1.3, FEW = 12; // when a bot blocks a rival's last land outright: its cash against theirs, and how many lands are still unowned
const FADE = 8;    // rounds until a bot forgets what a land cost it
const JAILED = .6; // a bot stays in jail while its cash is less than this share of the worst rent
const BONUS = { station: [0, 30, 110, 300, 600], utility: [0, 0, 60, 160], sight: [0, 20, 90, 220] };

// What owning a whole area adds to the price of its lands: rent with three houses for the rest of
// the game, less the houses. It takes cash to build them, so little cash means little bonus. visits: how many times rivals will still pass by.
function areaBonus(g, set, cash) {
  const list = members(g, set), sq = board(g)[list[0]], cost = 3 * sq.build * list.length, visits = 18 + 18 * (alive(g).length - 1);
  const rent = list.reduce((n, at) => n + board(g)[at].rent[3], 0) * LAND * visits;
  return Math.max(rent - cost, sq.price * .5) * Math.min(1, .05 + cash / cost / 2);
}
// How well a player stands, in cash. see: the share of the area bonus the bot takes into account.
function standing(g, i, see, fond) {
  const cash = g.seats[i].cash;
  let sum = cash;
  for (const set of SETS) {
    const list = members(g, set), mine = list.filter(at => ownerOf(g, at) === i);
    if (!mine.length) continue;
    let v = mine.reduce((n, at) => n + board(g)[at].price * (g.lands[at].mortgaged ? .5 : 1) + g.lands[at].houses * (board(g)[at].build ?? 0) * .9, 0);
    if (BONUS[set]) v += BONUS[set][mine.length] * see;
    else {
      const others = new Set(list.map(at => ownerOf(g, at)).filter(o => o !== i));
      const near = mine.length === list.length ? 1 : others.size > 1 ? .05 : (mine.length / list.length) ** 2 * (others.has(null) ? .5 : .3);
      v += areaBonus(g, set, cash) * near * see;
    }
    sum += v * fond(set);
  }
  return sum;
}
// What the luck cards and taxes of a square cost on average, and at worst. Zero on the Land only board.
function toll(g, i, at) {
  const sq = board(g)[at];
  if (sq.t === 'tax') return [sq.n, sq.n];
  if (!DECKS.includes(sq.k)) return [0, 0];
  const mine = landsOf(g, i).map(x => g.lands[x].houses), towers = mine.filter(n => n === 5).length, houses = mine.reduce((n, x) => n + x % 5, 0);
  const bills = Object.values(CARDS[sq.k]).map(c => Math.max(0, -(c.n ?? 0), -(c.each ?? 0) * (alive(g).length - 1), c.fix ? c.fix[0] * houses + c.fix[1] * towers : 0));
  return [bills.reduce((a, b) => a + b, 0) / bills.length, Math.max(...bills)];
}
// Cash to keep back: the worst bill within reach, eased by how unlikely it is, and a bit of change.
function danger(g, i) {
  const s = g.seats[i], sum = [];
  for (let n = 2; n <= 12; n++) {
    const at = (s.at + n) % 40, owner = ownerOf(g, at), odds = (6 - Math.abs(7 - n)) / 36;
    if (owner !== null) { if (owner !== i) sum.push([rentAt(g, at, n), odds]); continue; }
    const [mean, worst] = toll(g, i, at);
    if (mean) sum.push([mean, odds], [worst * .5, 0]);
  }
  const worst = Math.max(0, ...sum.map(x => x[0]));
  const anywhere = Math.max(0, ...Object.keys(g.lands).filter(at => g.lands[at].owner !== i).map(at => rentAt(g, at)));
  return 60 + Math.max(worst * .7, sum.reduce((n, [r, p]) => n + r * p, 0) * 2, anywhere * .35);
}
// How far money goes in the auctions still to come: all the cash that players hold, and will be paid for
// passing Go until the land is gone, against the list prices of what is left. From this comes the share of
// a land's worth that a bid may reach. Bidding the full worth early on leaves nothing for the bargains that
// follow. nerve, from -1 to 1, is each bot's own: when all bid alike, whoever differs wins.
function pace(g, nerve) {
  const open = board(g).filter((sq, at) => sq.set && ownerOf(g, at) === null), seats = alive(g).map(x => g.seats[x]);
  const purse = seats.reduce((sum, s) => sum + Math.max(0, s.cash - 50), 0) + g.salary * open.length / 4;
  return Math.min(1, (purse / open.reduce((sum, sq) => sum + sq.price, 0)) ** .6 * (.85 + .35 * nerve));
}
const copy = g => ({ ...g, seats: g.seats.map(s => ({ ...s, passes: [...s.passes] })), lands: Object.fromEntries(Object.entries(g.lands).map(([k, l]) => [k, { ...l }])) });

// Returns { move, ms }: a message like a player would send, and how long to seem to think.
// Null when this bot has nothing to do now.
export function think(g, i, traits, mind = newMind()) {
  const L = strengths(traits), late = Math.max(0, g.round - 40) * .02; // when a game drags on, anyone starts to look for a way to end it
  L.sight = Math.max(L.sight, Math.min(1, L.sight + late));
  const sharp = L.sight >= .6, style = STYLES[mind.style], habit = style ? L.habit : 0, s = g.seats[i], b = board(g);
  const fond = set => Math.exp(mind.taste[set] * L.taste * .5 + habit * (style?.likes[set] ?? 0));
  const keep = danger(g, i) * Math.max(0, L.guard + habit * (style?.guard ?? 0));
  const rivals = alive(g).length - 1, envy = (rivals === 1 ? .6 : rivals === 2 ? .35 : .2) * L.sight;
  const short = cash => Math.max(0, keep - cash) * .8;
  // What a changed table is worth to player x compared with now, as this bot sees it.
  const change = (h, x) => standing(h, x, L.sight, fond) - standing(g, x, L.sight, fond);
  const say = (move, ms) => ({ move, ms: Math.round(ms * (.8 + Math.random() * .5)) });

  // Worth of an unowned land, with the cash that is left after paying for it, and of keeping it from whoever wants it most.
  const given = (at, x) => {
    const h = copy(g), paid = Math.min(Math.max(b[at].price, g.auction?.bid ?? 0), g.seats[x].cash);
    h.lands[at] = { owner: x, houses: 0, mortgaged: false };
    h.seats[x].cash -= paid;
    return change(h, x) + paid;
  };
  const landWorth = at => given(at, i) + envy * Math.max(0, ...alive(g).filter(x => x !== i).map(x => given(at, x) - b[at].price));
  const least = list => list.sort((x, y) => x[1] - y[1])[0]?.[0];
  // The cheapest way to raise cash: spare lands first, then houses, then lands of full areas.
  const raise = () => {
    const mine = landsOf(g, i), full = at => b[at].t === 'street' && members(g, b[at].set).every(x => ownerOf(g, x) === i);
    const spare = least(mine.filter(at => canMortgage(g, i, at) && !full(at)).map(at => [at, rentAt(g, at) * 10 - loanOf(b[at]) * .2 + members(g, b[at].set).filter(x => ownerOf(g, x) === i).length * 40]));
    if (spare != null) return { t: 'mortgage', at: spare };
    const house = least(mine.filter(at => canSell(g, i, at)).map(at => [at, (b[at].rent[g.lands[at].houses] - b[at].rent[g.lands[at].houses - 1]) / b[at].build]));
    const land = least(mine.filter(at => canMortgage(g, i, at)).map(at => [at, b[at].price]));
    return land != null ? { t: 'mortgage', at: land } : house != null ? { t: 'sell', at: house } : null;
  };

  if (g.phase === 'auction') {
    if (!canBid(g, i)) return null;
    const { at, bid, by } = g.auction;
    let limit = landWorth(at) * L.haggle * (1 + habit * (style?.bid ?? 0));
    // When all land is auctioned, better players pace their bids so that the money lasts.
    if (g.sale === 'auction') limit *= 1 - (1 - pace(g, mind.nerve ?? 0)) * Math.min(1, L.sight);
    limit = Math.min(s.cash, limit - short(s.cash - limit) * .6);
    // Mortgaging gives the loan right back, so up to that price a land costs nothing, wanted or not. With cash
    // to spare it is worth a little more.
    const loan = loanOf(b[at]);
    limit = Math.max(limit, Math.min(s.cash, Math.max(loan, Math.min(s.cash - keep, loan * (1.2 + .1 * (mind.nerve ?? 0))))));
    // The last land that a rival needs for a color: make them pay for it, up to a part of what it is worth to
    // them, or keep it from them. Only while they lead; when someone else does, that one is already in the way.
    const rival = b[at].t === 'street' ? alive(g).find(x => x !== i && members(g, b[at].set).every(y => y === at || ownerOf(g, y) === x)) : undefined;
    if (rival !== undefined && !g.auction.outs.includes(rival)) {
      const purse = g.seats[rival].cash, see = Math.min(1, L.sight * 1.4);
      let dear = Math.min(given(at, rival), purse) * PUSH * see;
      // A rival short of cash now can still build after a few laps. With clearly more cash than they have, and
      // little land left to spend it on, a bot goes as far as it takes to keep the land from them.
      if (s.cash > purse * RICH && b.filter((sq, x) => sq.set && ownerOf(g, x) === null).length <= FEW) {
        const soon = b[at].price + areaBonus(g, b[at].set, Math.max(0, purse - bid) + 2 * g.salary) * see;
        dear = Math.max(dear, Math.min(soon, purse + MIN_RAISE, s.cash * .55));
      }
      const push = Math.min(s.cash, dear - short(s.cash - dear) * .6);
      if (by === rival) limit = Math.max(limit, push);
      else if (by !== null && push - bid >= MIN_RAISE && limit - bid < MIN_RAISE) return null; // waits for the rival's next bid
    }
    const gap = limit - bid;
    if (gap < MIN_RAISE) return say({ t: 'fold' }, 900 + Math.random() * 900);
    const step = by === null ? Math.max(MIN_RAISE, Math.round(b[at].price * .04) * 10) : gap > 150 ? 50 : gap > 50 ? 20 : MIN_RAISE;
    const n = bid + Math.min(step, Math.floor(gap / 10) * 10);
    (mind.paid ??= {})[at] = { n, round: g.round }; // what the land cost, if this bid wins
    return say({ t: 'bid', n }, 900 + Math.random() * 1300);
  }
  if (actor(g) !== i) return null;

  const deal = (from, to, give, get) => {
    const h = copy(g);
    for (const [x, y, z] of [[from, to, give], [to, from, get]]) {
      h.seats[x].cash -= z.cash; h.seats[y].cash += z.cash;
      for (const at of z.lands) h.lands[at].owner = y;
    }
    return h;
  };
  // x: who gains. y: who grudges it. Completing a color for the other side without one
  // in return costs dearly later, the more so if they have the cash to build. Pay for the next laps counts
  // as cash, since a player who is broke today still builds a little later.
  const full = (h, x) => SETS.filter(set => b.some(sq => sq.set === set && sq.t === 'street') && members(h, set).every(at => ownerOf(h, at) === x)).length;
  const grudge = (h, x, y) => {
    if (full(h, x) <= full(g, x) || full(h, y) > full(g, y)) return envy * Math.max(0, change(h, x));
    const soon = z => { const c = copy(z); c.seats[x].cash += 2 * g.salary; return standing(c, x, L.sight, fond); };
    return (envy + .4 * Math.min(1, L.sight) * Math.min(1, (h.seats[x].cash + 2 * g.salary) / 1200)) * Math.max(0, soon(h) - soon(g));
  };
  const worth = (h, x) => change(h, i) - grudge(h, x, i) - short(h.seats[i].cash) + short(s.cash);
  // No land goes for much less than its price, or than the loan on it when cash is short. The last one of a color costs
  // more, and none goes for less than the bot has just paid for it.
  // What it paid fades over the next rounds, and then only the table as it is counts.
  const cap = (h, x) => {
    const gone = landsOf(g, i).filter(at => ownerOf(h, at) === x);
    if (!gone.length || full(h, i) > full(g, i)) return Infinity;
    const floor = gone.reduce((sum, at) => {
      const last = b[at].t === 'street' && members(h, b[at].set).every(y => ownerOf(h, y) === x); // completes a color for them
      const paid = mind.paid?.[at], list = b[at].price * (last ? 1 + .5 * Math.min(1, L.sight) : (g.lands[at].mortgaged ? .5 : 1) * (s.cash < Math.max(keep, 150) ? .5 : .9));
      return sum + Math.max(list, paid ? paid.n * Math.min(1, Math.max(0, 1 - (g.round - paid.round - 1) / FADE)) * Math.min(1, L.sight) : 0);
    }, 0);
    const rest = copy(h); // the deal without those lands and without the cash
    for (const at of gone) rest.lands[at].owner = i;
    rest.seats[i].cash = s.cash; rest.seats[x].cash = g.seats[x].cash;
    return h.seats[i].cash - s.cash + change(rest, i) + FAIR - floor;
  };
  const gain = (h, x) => Math.min(worth(h, x), cap(h, x));
  if (g.phase === 'trade') {
    const { from, give, get, replies } = g.trade, h = deal(from, i, give, get);
    const mine = gain(h, from) + (give.passes - get.passes) * 40, net = give.cash - get.cash;
    // Talks about the same lands. Asking over and over makes the bot a little firmer, so its lowest price can't be felt out.
    const topic = `${from}:${get.lands}`, now = `${g.rolls} ${g.offers} ${replies}`, old = mind.talks?.[topic], talk = old && g.round - old.round <= 4 ? old : { n: 0 };
    if (talk.now === now) return say(talk.move, 2000); // asked to think again about the very same offer
    const price = [...give.lands, ...get.lands].reduce((n, at) => n + b[at].price, 0), same = talk.give === `${give.lands}`;
    if (mine >= FAIR * L.sight + Math.min(.2, .04 * talk.n) * price * Math.min(1, L.sight) || (same && net >= talk.ask && mine >= 0)) return say({ t: 'accept' }, 2200);
    let move = { t: 'decline' }, ask = same ? talk.ask : undefined, extra = talk.extra;
    // A better player names a price, but never the lowest one: it starts well above and comes down in uneven steps.
    const least = net + FAIR - mine, size = least < 0 ? -least * .7 : Math.max(least, price * .5), purse = g.seats[from].cash;
    if (sharp && !replies && talk.n < 4 && price && -mine < Math.max(350, size) && least < purse) {
      extra = Math.max(.08, talk.extra ? talk.extra * (.5 + .35 * Math.random()) : .35 + .3 * Math.random());
      const next = Math.min(least + size * extra, least + (purse - least) * (.6 + .4 * Math.random()), (ask ?? Infinity) - 10), n = Math.ceil(next / 10) * 10;
      if (n > net && n >= least && n <= purse && -n <= s.cash) {
        ask = n;
        move = { t: 'trade', to: from, give: { ...get, cash: Math.max(0, -n) }, get: { ...give, cash: Math.max(0, n) } };
      }
    }
    (mind.talks ??= {})[topic] = { n: talk.n + 1, round: g.round, give: `${give.lands}`, now, move, ask, extra };
    return say(move, move.t === 'trade' ? 3000 : 2000);
  }
  if (g.phase === 'debt') {
    const move = raisable(g, i) >= g.debts[0].n ? raise() : null;
    return say(move ?? { t: 'quit' }, move ? 700 : 1500);
  }
  if (g.phase === 'offer') {
    const v = landWorth(s.at), { price } = b[s.at], yes = v - short(s.cash - price) >= price * (g.sale === 'none' ? .85 : 1 - .15 * L.haggle);
    if (yes && s.cash >= price) return say({ t: 'buy' }, 900);
    if (yes && v > price * 1.5 && sharp) { const move = raise(); if (move?.t === 'mortgage') return say(move, 800); }
    return say({ t: 'leave' }, 1200);
  }

  // Own turn, before rolling or before ending it: build, clear loans, trade, then go on.
  const spots = landsOf(g, i).filter(at => canBuild(g, i, at)).map(at => {
    const { rent, build } = b[at], h = g.lands[at].houses, next = Math.max(rent[h + 1] - rent[h], h < 3 ? (rent[3] - rent[h]) / (3 - h) * L.sight : 0);
    return [at, -next / build * fond(b[at].set)];
  });
  const best = least(spots);
  if (best != null && s.cash - b[best].build >= keep) return say({ t: 'build', at: best }, 550);
  const loan = landsOf(g, i).filter(at => canClear(g, i, at) && s.cash - clearCost(b[at]) >= keep + 150);
  if (loan.length) return say({ t: 'clear', at: least(loan.map(at => [at, -rentAt({ ...g, lands: { ...g.lands, [at]: { ...g.lands[at], mortgaged: false } } }, at)])) }, 700);
  if (g.phase === 'end') return say({ t: 'end' }, 350);

  const eager = L.deals + late + habit * (style?.deals ?? 0);
  if (g.offers < 1 && !s.jail && g.round - mind.asked > 2 && Object.keys(g.lands).length > 8) {
    mind.asked = g.round;
    const offer = Math.random() < eager && bestTrade();
    if (offer) { mind.refused[offer.sig] = g.round; return say(offer.move, 1800); }
  }
  if (s.jail) {
    const free = b.filter((sq, at) => sq.set && ownerOf(g, at) === null).length, worst = Math.max(0, ...Object.keys(g.lands).filter(at => g.lands[at].owner !== i).map(at => rentAt(g, at))), risky = danger(g, i) > 260 || worst * JAILED > s.cash;
    const out = L.sight < .25 ? Math.random() < .5 : !risky || (free > 5 && worst * JAILED <= s.cash);
    if (out && s.passes.length) return say({ t: 'pass' }, 900);
    if (out && s.cash - BAIL >= Math.min(keep, 150)) return say({ t: 'bail' }, 900);
  }
  return say({ t: 'roll' }, 650);

  // Looks for a swap that finishes or advances one of its own areas and still pleases the other side.
  function bestTrade() {
    let top = null;
    for (const o of alive(g)) if (o !== i) {
      const bundles = (a, z) => {
        const free = landsOf(g, a).filter(at => canTrade(g, a, at)), sets = [...new Set(free.map(at => b[at].set))];
        const closes = sets.map(set => members(g, set)).filter(m => m.some(at => ownerOf(g, at) === z) && m.every(at => [a, z].includes(ownerOf(g, at)))).map(m => m.filter(at => ownerOf(g, at) === a));
        return [...free.map(at => [at]), ...closes.filter(x => x.length > 1)];
      };
      const gives = [[], ...bundles(i, o)];
      for (const get of bundles(o, i)) if (landsOf(g, i).some(at => b[at].set === b[get[0]].set)) for (const give of gives) {
        const sig = `${o}:${get}:${give}`;
        if (g.round - (mind.refused[sig] ?? -99) < 8) continue;
        const bare = deal(i, o, { cash: 0, lands: give }, { cash: 0, lands: get });
        const theirs = change(bare, o) - grudge(bare, i, o), pay = Math.ceil((FAIR * 2 - theirs) / 10) * 10; // what makes them happy
        if (pay > s.cash || -pay > g.seats[o].cash * .8) continue;
        const cash = pay >= 0 ? pay : Math.ceil(pay * .6 / 10) * 10; // leaves them some of the surplus
        const sides = [{ cash: Math.max(0, cash), lands: give }, { cash: Math.max(0, -cash), lands: get }];
        if (!sides[0].cash && !give.length) sides[0].cash = 10;
        const score = gain(deal(i, o, ...sides), o);
        if (score > FAIR && score > (top?.score ?? 0)) top = { score, sig, move: { t: 'trade', to: o, give: { ...sides[0], passes: 0 }, get: { ...sides[1], passes: 0 } } };
      }
    }
    return top;
  }
}
