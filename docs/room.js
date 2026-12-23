// The referee: one Room per game code, run by the Cloudflare Durable Object.
import { newGame, act, advance, actor, alive, landsOf, quiet, START, SALARY, SALES, MODES, CITIES, MIN_PLAYERS, MAX_PLAYERS } from './game.js';
import { TRAITS, LEVELS, TOP, levelOf } from './traits.js';
import { randomName } from './names.js';
import { DebugLog } from './debuglog.js';

// How long each step stays on screen.
export const ROLL_MS = 700, HOP_MS = 150, FLY_MS = 480, GAP_MS = 200;
export const PAY_MS = 1000, OUT_MS = 1500, CARD_MS = 3000, TRADED_MS = 2600, NO_DEAL_MS = 1400;
export const BID_MS = 5000, SOLD_MS = 700, OFFER_MS = 60000; // an auction, again from the start with each bid; nobody left to raise; answering a trade
// A walk takes one hop per square, but never drags on.
export const walkMs = now => (now.t === 'arrest' ? 900 : Math.min(Math.abs(now.n) * HOP_MS, 2400) + 250);
const rnd = n => { // 0 to n - 1, each equally likely
  const b = new Uint32Array(1), top = 2 ** 32 - 2 ** 32 % n;
  do crypto.getRandomValues(b); while (b[0] >= top);
  return b[0] % n;
};
const setting = ({ min, max, step }, n) => Math.min(max, Math.max(min, Math.round(n / step) * step));

export const NAME_MAX = 12;
// English letters and digits only.
export const cleanName = s => (typeof s === 'string' ? s.replace(/[^A-Za-z0-9]/g, '').slice(0, NAME_MAX) : '');
const cleanAvatar = s =>
  typeof s === 'string' && s.length < 40000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s) ? s : '';

export class Room {
  // send(key, message) delivers to one player; save(data) persists the room.
  // bots = { think, newMind, STYLES } plays the bots; without it there are none. later(fn, ms) is an optional timer that returns a cancel function; roller replaces the dice and the shuffle in tests.
  constructor({ send, save, later, roller, bots }, data) {
    this.send = send;
    this.save = save;
    this.bots = bots;
    this.rnd = roller ?? rnd;
    this.later = later ?? ((fn, ms) => { const id = setTimeout(fn, ms); return () => clearTimeout(id); });
    this.players = data?.players ?? []; // key is private to its owner; id is public. Bots have no key and are always online
    this.owner = data?.owner ?? null; // who created the room
    this.game = data?.game?.city && (data.game.v === 2 || data.game.mode === 'classic') ? data.game : null; // games on a board that has changed since can't go on
    this.nextId = data?.nextId ?? 1;
    this.nextNo = data?.nextNo ?? 1;
    this.first = data?.first ?? null; // who started the last game
    this.pick = data?.pick ?? null; // player id the host chose to go first, or null for random
    this.rules = data?.rules?.city ? data.rules : { start: START.normal, salary: SALARY.normal, sale: SALES[0], mode: MODES[0], city: CITIES[0] };
    this.traits = data?.traits ?? { ...LEVELS[3] }; // how the bots play: a level, or adjusted by hand
    this.minds = data?.minds ?? {}; // what each bot carries through a game
    this.clock = data?.clock ?? null; // when the running countdown ends
    this.debug = data?.debug ?? false;
    this.logs = new DebugLog(() => this.summary(), data?.logs);
    this.steps = data?.steps ?? 1;
    this.schedule(); // carry on with a step that a restart interrupted
  }

  toJSON() {
    const { players, owner, game, nextId, nextNo, first, pick, rules, traits, minds, clock, debug, step: steps } = this;
    return { players, owner, game, nextId, nextNo, first, pick, rules, traits, minds, clock, debug, steps, logs: this.logs.toJSON() };
  }

  // Debug mode only. Players appear as p1, p2... and never by name.
  log(text) {
    if (this.debug) this.logs.add(text);
  }
  // The first line of every log entry.
  summary() {
    const g = this.game, r = this.rules, who = this.players.map(p => p.id + (p.bot ? ' bot' : p.online ? '' : ' offline')).join(', ');
    return `here: ${who}; ${r.city} ${r.mode} ${r.sale} start=${r.start} salary=${r.salary}${g ? `; game ${g.phase}, round ${g.round}, turn ${g.seats[g.turn].id}, ${g.seats.map((s, i) => `${s.id} at=${s.at} cash=${s.cash} lands=${landsOf(g, i).join('+') || '-'}`).join(', ')}` : '; no game'}`;
  }

  // Returns an error code, or null when the player is in.
  join(key, msg) {
    if (typeof key !== 'string' || key.length < 16 || key.length > 64) return 'bad';
    let p = this.players.find(x => x.key === key);
    if (!p) {
      if (msg.create ? this.players.length : !this.players.length) return msg.create ? 'taken' : 'missing';
      if (this.game) return 'playing';
      if (this.players.length >= MAX_PLAYERS) { // whoever has been away longest makes room, then the newest bot
        const away = this.players.filter(x => !x.online).sort((a, b) => (a.leftAt ?? 0) - (b.leftAt ?? 0))[0] ?? this.players.findLast(x => x.bot);
        if (!away) return 'full';
        this.players = this.players.filter(x => x !== away);
        this.log(away.id + ' replaced');
      }
      p = { key, id: 'p' + this.nextId++, color: this.color() };
      if (msg.create) {
        this.owner = key;
        this.debug = msg.debug === true;
      }
      this.players.push(p);
      this.log(p.id + ' join');
    } else this.log(p.id + ' rejoin');
    p.online = true;
    delete p.leftAt;
    this.setProfile(p, msg);
    if (!this.cancel) this.schedule();
    this.push();
    this.sendAvatars();
    return null;
  }

  // The first color nobody has.
  color() {
    let c = 0;
    while (this.players.some(p => p.color === c)) c++;
    return c;
  }

  setProfile(p, msg) {
    p.name = cleanName(msg.name) || p.name || randomName();
    p.avatar = cleanAvatar(msg.avatar);
  }

  offline(key, why = 'offline') {
    const p = this.players.find(x => x.key === key);
    if (!p || !p.online) return;
    p.online = false;
    p.leftAt = Date.now();
    this.log(`${p.id} ${why}`);
    if (why === 'left') this.logs.end(); // only leaving on purpose does this, not a lost connection or a reload
    if (this.paused) { this.clock = null; this.schedule(); } // stops the clock
    this.push();
  }

  // The owner while they are here. Otherwise whoever has been in the room longest:
  // players are kept in the order they joined.
  get host() {
    return this.people.find(p => p.key === this.owner) ?? this.people[0];
  }

  // The people who are here, without bots.
  get people() { return this.players.filter(p => p.online && !p.bot); }

  // Someone still in the game has left, so nobody can move until they are back.
  get paused() {
    return !!this.game && this.game.phase !== 'over' && this.game.seats.some(s => !s.out && !this.players.find(p => p.id === s.id)?.online);
  }

  message(key, msg) {
    const p = this.players.find(x => x.key === key);
    if (!p || !msg) return;
    const isHost = p === this.host, g = this.game;
    switch (msg.t) {
      case 'profile':
        this.setProfile(p, msg);
        this.sendAvatars();
        break;
      case 'start': {
        if (!isHost || (g && g.phase !== 'over')) return;
        const here = this.players.filter(x => x.online);
        if (here.length < MIN_PLAYERS) return;
        this.players = here;
        // From the room the host's choice counts. Rematches move on to the next player.
        const ids = here.map(x => x.id), chosen = ids.indexOf(this.pick), last = ids.indexOf(this.first);
        const start = g && last >= 0 ? (last + 1) % ids.length : !g && chosen >= 0 ? chosen : Math.floor(Math.random() * ids.length);
        this.first = ids[start];
        this.game = newGame(ids, { ...this.rules, first: start, no: this.nextNo++ }, this.rnd);
        this.clock = null;
        this.minds = Object.fromEntries(here.filter(x => x.bot).map(x => [x.id, this.bots.newMind(x.style)]));
        this.log(`start ${ids.join(' ')} first=${this.first} ${this.rules.city} ${this.rules.mode} ${this.rules.sale} start=${this.rules.start} salary=${this.rules.salary} bots=${here.filter(x => x.bot).map(x => x.id).join(' ') || 'none'} level=${levelOf(this.traits) ?? JSON.stringify(this.traits)}`);
        this.moved();
        break;
      }
      case 'first':
        if (!isHost || g || (msg.id !== null && !this.players.some(x => x.id === msg.id))) return;
        this.pick = msg.id;
        break;
      case 'rules': {
        if (!isHost || g) return;
        const r = this.rules;
        if (Number.isFinite(msg.start)) r.start = setting(START, msg.start);
        if (Number.isFinite(msg.salary)) r.salary = setting(SALARY, msg.salary);
        if (SALES.includes(msg.sale)) r.sale = msg.sale;
        if (MODES.includes(msg.mode)) r.mode = msg.mode;
        if (CITIES.includes(msg.city)) r.city = msg.city;
        break;
      }
      case 'bot': {
        if (!isHost || g || !this.bots || this.players.length >= MAX_PLAYERS) return;
        let name;
        do name = randomName(); while (this.players.some(x => x.name === name));
        const all = Object.keys(this.bots.STYLES), fresh = all.filter(s => !this.players.some(x => x.style === s)), styles = fresh.length ? fresh : all; // different ones while they last
        this.players.push({ id: 'p' + this.nextId++, bot: true, color: this.color(), style: styles[Math.floor(Math.random() * styles.length)], online: true, name, avatar: '' });
        this.log(this.players.at(-1).id + ' bot added');
        break;
      }
      case 'level':
        if (!isHost || g || ![1, 2, 3, 4, 5].includes(msg.level)) return;
        this.traits = { ...LEVELS[msg.level] };
        break;
      case 'trait':
        if (!isHost || g || !TRAITS.includes(msg.key) || !Number.isInteger(msg.n) || msg.n < 0 || msg.n > TOP) return;
        this.traits[msg.key] = msg.n;
        break;
      case 'lobby':
        if (!isHost || !g) return;
        this.log(g.phase === 'over' ? 'back to room' : 'game ended by host');
        if (g.phase !== 'over') this.logs.end(); // a finished game has already ended its entry
        this.game = null;
        this.moved();
        for (const x of this.people) if (x !== p) this.send(x.key, { t: 'notice', code: g.phase === 'over' ? 'back' : 'ended', name: p.name });
        break;
      case 'kick': {
        const who = this.players.find(x => x.id === msg.id);
        if (!isHost || g || !who || who === p) return;
        this.players = this.players.filter(x => x !== who);
        if (!who.bot && who.key === this.owner) this.owner = p.key; // removed for good, so the room changes hands
        if (!who.bot) this.send(who.key, { t: 'error', code: 'removed' });
        this.log('removed ' + who.id);
        if (!who.bot && who.online) this.logs.end();
        break;
      }
      case 'exit':
        return this.offline(key, 'left');
      case 'note': // device details and errors reported by a player's browser
        if (typeof msg.text === 'string') this.log(`${p.id} ${msg.text.replace(/\s+/g, ' ').slice(0, 180)}`);
        return;
      case 'log':
        if (isHost && this.debug) this.send(key, { t: 'log', entries: this.logs.entries });
        return;
      default: { // a move in the game
        // no and step make sure that a late or repeated tap cannot act on a newer moment. Bids race
        // each other, so they only need to beat the current one on the same land.
        const race = msg.t === 'bid' || msg.t === 'fold';
        if (!g || this.paused || msg.no !== g.no || (race ? msg.at !== g.auction?.at : msg.step !== this.step)) return;
        if (!this.move(g.seats.findIndex(s => s.id === p.id), msg)) return;
        this.moved();
      }
    }
    this.push();
  }

  // Plays one move and notes it. False when the rules do not allow it.
  move(i, msg) {
    const g = this.game;
    if (i < 0 || !act(g, i, msg, this.rnd)) return false;
    const offer = msg.t === 'trade' ? JSON.stringify([msg.to, msg.give, msg.get]) : [msg.at, msg.n].filter(x => x != null).join(' ');
    this.log(`${g.seats[i].id} ${msg.t} ${offer} -> ${g.phase} dice=${g.dice?.join('+') ?? ''} at=${g.seats.map(s => s.at).join('/')} cash=${g.seats.map(s => s.cash).join('/')}`);
    return true;
  }

  // Changes with every step of every game.
  get step() { return this.steps ??= 1; }
  moved() {
    const g = this.game;
    if (g?.phase === 'over') {
      this.log(`won by ${g.seats[g.winner].id} in round ${g.round}`);
      this.logs.end();
    }
    this.steps = this.step + 1;
    this.schedule();
  }

  // Milliseconds left on a countdown that only starts again when its key changes.
  left(key, ms) {
    if (this.clock?.key !== key) this.clock = { key, until: Date.now() + ms, ms };
    return Math.max(0, this.clock.until - Date.now());
  }
  // How long the current step lasts when nobody acts, or null when it waits.
  wait(g) {
    switch (g?.phase) {
      case 'rolling': return ROLL_MS;
      case 'moving': return walkMs(g.now);
      case 'card': return CARD_MS;
      case 'pay': return (g.now.t === 'out' ? OUT_MS : PAY_MS) + GAP_MS;
      case 'traded': return g.now.t === 'noDeal' ? NO_DEAL_MS : TRADED_MS;
      case 'auction': return quiet(g) ? SOLD_MS : this.left(`${g.no} ${g.rolls} ${g.auction.at} ${g.auction.bids}`, BID_MS);
      case 'trade': return this.left(`${g.no} ${g.rolls} trade ${g.offers} ${g.trade.replies}`, OFFER_MS);
      default: return null;
    }
  }
  // Whatever happens next by itself: a step that plays on, a countdown that ends, or a bot's move.
  schedule() {
    this.cancel?.();
    this.cancel = null;
    const g = this.game;
    if (!g || g.phase === 'over' || this.paused) return; // it starts again when everyone is back
    const ms = this.wait(g), bot = this.botMove(g);
    if (ms === null && !bot) return;
    const first = bot && (ms === null || bot.ms < ms);
    this.cancel = this.later(() => {
      this.cancel = null;
      // A bot whose move is refused must never hold up the table.
      if (first) { if (!this.move(bot.i, bot.move)) { this.log(`refused ${bot.move.t}`); this.giveUp(g, bot.i); } } else advance(g);
      this.moved();
      this.push();
    }, first ? bot.ms : ms);
  }
  giveUp(g, i) {
    for (const t of { roll: ['roll'], offer: ['leave'], end: ['end'], trade: ['decline'], auction: ['fold'], debt: ['quit'] }[g.phase] ?? []) this.move(i, { t });
  }

  // The first bot to act now. It decides at once and moves after a human pause.
  botMove(g) {
    if (!this.bots) return null;
    const waiting = g.phase === 'auction' ? alive(g) : [actor(g)].filter(i => i !== null);
    let next = null;
    for (const i of waiting) {
      const { id } = g.seats[i];
      if (!this.players.find(p => p.id === id)?.bot) continue;
      const x = this.bots.think(g, i, this.traits, this.minds[id]);
      // In an auction, bots that bid go before those that drop out, or the clock could run out on them.
      const late = x?.move.t === 'fold';
      if (x && (!next || late < next.late || (late === next.late && x.ms < next.ms))) next = { i, late, ...x };
    }
    return next;
  }

  push() {
    this.save(this.toJSON());
    const players = this.players.map(({ id, name, online, bot, color }) => ({ id, name, online, bot, color }));
    for (const p of this.people) {
      this.send(p.key, { t: 'state', you: p.id, host: this.host?.id, debug: this.debug, rules: this.rules, traits: this.traits, step: this.step, players, pick: this.players.some(x => x.id === this.pick) ? this.pick : null, game: this.game && this.view() });
    }
  }

  // The order of the cards stays on the server.
  view() {
    const { decks, ...game } = this.game, timed = ['auction', 'trade'].includes(game.phase) && this.clock && !this.paused && !(game.phase === 'auction' && quiet(this.game));
    return { ...game, clock: timed ? { left: Math.max(0, this.clock.until - Date.now()), ms: this.clock.ms } : null };
  }

  // Pictures are bulky, so they travel only when someone joins or changes one.
  sendAvatars() {
    const avatars = Object.fromEntries(this.players.map(p => [p.id, p.avatar]));
    for (const p of this.people) this.send(p.key, { t: 'avatars', avatars });
  }
}
