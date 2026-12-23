import { SIGHT, UTILITY, rentAt, alive, BOARDS, CARDS, SETS, COLORS, CITIES, MODES, SALES, START, SALARY, BAIL, MIN_PLAYERS, MAX_PLAYERS, MAX_OFFERS, actor, board, canBid, canBuild, canClear, canMortgage, canSell, canTrade, clearCost, isLand, landsOf, loanOf, members, ownerOf, ownsSet, sellGain, sellsAll, total } from './game.js';
import { connect, playersHere, trace, VERSION } from './net.js';
import { t, money, LANGUAGES, language, setLanguage } from './strings.js';
import { randomName } from './names.js';
import { TRAITS, LEVELS, TOP, levelOf } from './traits.js';
import { ICONS } from './icons.js';
import { GAMES_URL, REPORT_REPO, LOG_BRANCH } from './config.js';
import { cleanName, NAME_MAX, ROLL_MS, FLY_MS, CARD_MS, OUT_MS, walkMs } from './room.js';
import { entryName, logFile, githubLink } from './debuglog.js';
import { keepBarShrunk, barShowing } from './addressbar.js';
import { CHANGES } from './changes.js';
import './tips.js';
import qrcode from './vendor/qrcode.js';

const BUILD = document.querySelector('meta[name=build]')?.content || 'unknown'; // changes with every update
const $app = document.getElementById('app');
const store = {
  get(k) { try { return localStorage.getItem('conglomerate:' + k) ?? ''; } catch { return ''; } },
  set(k, v) { try { localStorage.setItem('conglomerate:' + k, v); } catch {} },
};

// el('button.btn', { onclick }, child, ...) builds DOM. Text is never parsed as HTML.
function el(spec, props = {}, ...kids) {
  const [tag, ...cls] = spec.split('.');
  const e = document.createElement(tag || 'div');
  if (cls.length) e.className = cls.join(' ');
  for (const [k, v] of Object.entries(props)) {
    if (v == null) continue;
    if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v);
  }
  e.append(...kids.flat().filter(k => k != null && k !== false));
  return e;
}

const TOAST_MS = 2400;
const toasts = []; // shown one after another, so none is lost
function toast(text) {
  if (toasts.includes(text) || toasts.length > 5) return;
  toasts.push(text);
  if (toasts.length === 1) nextToast();
}
function nextToast() {
  const e = document.getElementById('toast');
  if (!toasts.length) return;
  e.textContent = toasts[0];
  e.classList.add('show');
  setTimeout(() => {
    e.classList.remove('show');
    setTimeout(() => { toasts.shift(); nextToast(); }, 500);
  }, TOAST_MS);
}

// ---- Icons and marks -------------------------------------------------------
const icon = path => {
  const s = el('span.icon', { ariaHidden: 'true' });
  s.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
  return s;
};
const BOOK = '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.300c-.7.4-1 .9-1 1.700M12 17v.01"/>';
const COPY = '<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5"/>';
const SIGNAL = '<path d="M2.5 9a14 14 0 0 1 19 0M6 12.8a9 9 0 0 1 12 0M9.3 16.4a4.2 4.2 0 0 1 5.4 0M12 20v.01"/>';
const CROSS = '<path d="M6 6l12 12M18 6L6 18"/>';
const PEOPLE = '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.8a3.5 3.5 0 0 1 0 6.4M18.5 14.5A6.5 6.5 0 0 1 21.5 20"/>';
const HOUSE = '<path d="M3.500 11.500 12 4l8.500 7.500M6 9.500V20h12V9.500M10 20v-5.500h4V20"/>';
const DICE = '<rect x="4" y="4" width="16" height="16" rx="3.500"/><path d="M9 9v.01M15 9v.01M12 12v.01M9 15v.01M15 15v.01"/>';
const ROBOT = '<path d="M12 8V4.500M9.500 13v1M14.500 13v1M2.500 12v3M21.500 12v3"/><rect x="5.500" y="8" width="13" height="11" rx="2.500"/>';
const HISTORY = '<path d="M3.500 12a8.500 8.500 0 1 0 2.800-6.300L3.500 8.200M3.500 3.500v4.700h4.700M12 7.500V12l3 2"/>';
// A hand that swipes up, leaving a trail.
const SWIPE = '<svg viewBox="0 0 96 120"><path class="trail" pathLength="1" d="M42 92V22"/><path class="tipend" d="M30 32 42 20l12 12"/><g class="hand"><path d="M36 78V50a6 6 0 0 1 12 0v18l17 4.500a8 8 0 0 1 5.800 9.300L67.500 97a10 10 0 0 1-9.800 8H45a12 12 0 0 1-9.600-4.800L24.500 86a5.500 5.500 0 0 1 8.200-7.300z"/></g></svg>';
const GEAR = '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>';
const STOP = '<circle cx="12" cy="12" r="9"/><rect x="9" y="9" width="6" height="6" rx=".5"/>';
const PEN = '<path d="M4 20l1-4.5L16.5 4 20 7.5 8.5 19z"/>', CROWN = '<path d="M4 18h16M4.5 14.5 3 6.5l5 3.5 4-6 4 6 5-3.5-1.5 8z"/>';
const EXIT = '<path d="M14 4H6v16h8M11 12h10M17.5 8.5 21 12l-3.5 3.5"/>', BUG = '<path d="M8 9a4 4 0 0 1 8 0v6a4 4 0 0 1-8 0zM4 8l4 2M20 8l-4 2M3.5 13H8M16 13h4.5M4 19l4-2M20 19l-4-2"/>';
// Words on wide screens, icons on phones.
const tool = (path, label, onclick, cls = '') => el('button.link.tool' + cls, { onclick, title: label, ariaLabel: label }, icon(path), el('span.word', {}, label));
const SUN = '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>', MOON = '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.500z"/>';


const mark = key => { const e = el(`span.mark.m-${key}`, { ariaHidden: 'true' }); e.innerHTML = `<svg viewBox="0 0 24 24">${ICONS[key]}</svg>`; return e; };
// Areas and lands are named after the city in play: the area first, then its lands along the board.
const names = city => t('boards')[city ?? state?.game?.city ?? 'taipei'];
const placeName = (key, city) => { const [, set, n] = key.match(/^(\D+)(\d)$/) ?? []; return set ? names(city)[set][n] : t('places')[key]; };
const areaName = (set, city) => names(city)[set]?.[0] ?? t('utilities');
// One land as a small card. The home page uses it too.
const landCard = (sq, tag = 'button') => el(`${tag}.card.c-${sq.set}`, {}, el('span.band', {}, areaName(sq.set)), el('span.title', {}, placeName(sq.k)), COLORS[sq.set] ? '' : mark(['station', 'sight'].includes(sq.t) ? sq.t : sq.k), el('span.cost', {}, money(sq.price)));
// The three lands on the home page. They lean toward the mouse or finger, and a tap builds: four houses, then a
// tower, then an empty lot again. Left alone, they build by themselves.
const lots = [0, 1, 3]; // houses on each, kept while the page is redrawn
let dealt = false;
function showpiece() {
  const box = el('.fan' + (dealt ? '.still' : ''), { ariaHidden: 'true' }), calm = matchMedia('(prefers-reduced-motion: reduce)');
  let rest = 0; // when it may build by itself again
  const cards = [1, 32, 39].map((at, i) => {
    const sq = BOARDS.classic[at], card = landCard(sq, 'div'), cost = card.lastChild, homes = el('span.homes');
    cost.before(homes);
    const paint = () => {
      const n = lots[i];
      homes.replaceChildren(...n === 5 ? [mark('tower')] : Array.from({ length: n }, () => mark('house')));
      cost.replaceChildren(money(n ? sq.rent[n] : sq.price));
      cost.classList.toggle('earns', n > 0);
    };
    card.build = () => { lots[i] = (lots[i] + 1) % 6; paint(); homes.lastChild?.classList.add('fresh'); };
    card.onclick = () => { rest = performance.now() + 5000; card.build(); };
    card.style.setProperty('--i', i);
    paint();
    return card;
  });
  const lean = e => {
    rest = performance.now() + 2500;
    for (const c of cards) {
      const r = box.getBoundingClientRect(), x = r.left + c.offsetLeft - box.offsetLeft + c.offsetWidth / 2, y = r.top + r.height / 2, to = (n, size) => Math.max(-1, Math.min(1, n / size));
      c.style.setProperty('--ry', to(e.clientX - x, r.width / 2) * 20 + 'deg');
      c.style.setProperty('--rx', to(y - e.clientY, r.height / 2) * 14 + 'deg');
      c.classList.toggle('near', Math.abs(e.clientX - x) < c.offsetWidth / 2);
    }
  };
  const level = () => { for (const c of cards) { c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); c.classList.remove('near'); } };
  box.append(...cards);
  box.addEventListener('pointermove', lean);
  box.addEventListener('pointerdown', lean);
  for (const end of ['pointerleave', 'pointercancel']) box.addEventListener(end, level);
  let turn = 0;
  const tick = setInterval(() => {
    if (!box.isConnected) return clearInterval(tick);
    if (!document.hidden && !calm.matches && performance.now() > rest) cards[turn++ % 3].build();
  }, 1300);
  dealt = true;
  return box;
}
const PIPS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
function setDie(d, n) {
  if (d.n === n) return d;
  d.n = n;
  d.replaceChildren(...PIPS[n].map(at => { const p = el('i'); p.style.gridArea = `${Math.ceil(at / 3)} / ${(at - 1) % 3 + 1}`; return p; }));
  return d;
}
const newDie = n => setDie(el('span.die', { ariaHidden: 'true' }), n);

const GLOBE = '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5.5 5.5 5.5 12.5 0 18M12 3c-5.5 5.5-5.5 12.5 0 18"/>';
// Opens a short list of languages. Choosing one redraws the page in place.
function languageButton() {
  if (Object.keys(LANGUAGES).length < 2) return '';
  const box = el('.language');
  const close = () => { box.querySelector('.menu')?.remove(); b.ariaExpanded = 'false'; removeEventListener('pointerdown', outside, true); removeEventListener('keydown', escape); };
  const outside = e => { if (!box.contains(e.target)) close(); };
  const escape = e => { if (e.key === 'Escape') { close(); b.focus(); } };
  const b = el('button.link.iconbtn', { type: 'button', title: t('language'), ariaLabel: t('language'), ariaHasPopup: 'true', ariaExpanded: 'false', onclick: () => {
    if (box.querySelector('.menu')) return close();
    box.append(el('.menu', {}, Object.entries(LANGUAGES).map(([tag, name]) => el('button', { type: 'button', lang: tag, ariaPressed: String(tag === language()), onclick: async () => {
      close();
      if (!await setLanguage(tag)) return;
      if (state) {
        table?.stop();
        table = null;
        render();
      } else home();
    } }, name))));
    b.ariaExpanded = 'true';
    addEventListener('pointerdown', outside, true);
    addEventListener('keydown', escape);
  } }, icon(GLOBE));
  box.append(b);
  return box;
}
// Full screen, where the browser allows it. iPhones do not; there, swipeTip helps instead. Opened from the Home
// Screen there are no browser bars, so no button either.
const FULL = '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>', UNFULL = '<path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/>';
const root = document.documentElement;
const goFull = root.requestFullscreen ?? root.webkitRequestFullscreen, noFull = document.exitFullscreen ?? document.webkitExitFullscreen;
const canFull = !!goFull && !!(document.fullscreenEnabled ?? document.webkitFullscreenEnabled) && !/iPhone|iPod/.test(navigator.userAgent);
const isFull = () => !!(document.fullscreenElement ?? document.webkitFullscreenElement);
const asApp = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
function paintFull(b) {
  b.replaceChildren(icon(isFull() ? UNFULL : FULL));
  b.title = b.ariaLabel = t(isFull() ? 'exitFull' : 'goFull');
}
for (const e of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(e, () => document.querySelectorAll('.fullbtn').forEach(paintFull));
function fullButton() {
  if (asApp() || !canFull) return '';
  const b = el('button.link.iconbtn.fullbtn', { type: 'button', onclick: async () => {
    try { await (isFull() ? noFull.call(document) : goFull.call(root)); } catch { /* the browser said no */ }
  } });
  paintFull(b);
  return b;
}
function themeButton() {
  const b = el('button.link.iconbtn', { type: 'button', onclick: () => {
    if (root.dataset.theme === 'light') delete root.dataset.theme; else root.dataset.theme = 'light';
    store.set('theme', root.dataset.theme ?? 'dark');
    paint();
  } });
  const paint = () => {
    const light = root.dataset.theme === 'light';
    b.replaceChildren(icon(light ? MOON : SUN));
    b.title = b.ariaLabel = t(light ? 'toDark' : 'toLight');
    document.querySelector('meta[name=theme-color]').content = light ? '#e9edf3' : '#36393f';
  };
  paint();
  return b;
}

// ---- Profile ---------------------------------------------------------------
const me = { name: cleanName(store.get('name')), avatar: store.get('avatar') };
// One color per player, on their picture, their panel and the lands they own.
const HUES = ['#6a9bff', '#ff7b66', '#35cba4', '#f5a94a', '#c3ccd9', '#a3dc58'];

const BOT = 'bot'; // bots show a robot where people show a picture or a letter
function paintAvatar(node, name, src, seed = 0) {
  const sig = name + '|' + src;
  node.classList.toggle('isbot', src === BOT);
  if (node.sig === sig) return node;
  node.sig = sig;
  node.style.backgroundImage = src && src !== BOT ? `url("${src}")` : '';
  node.style.backgroundColor = HUES[seed % HUES.length];
  if (src === BOT) node.innerHTML = `<svg viewBox="0 0 24 24">${ICONS.bot}</svg>`;
  else node.textContent = src ? '' : [...(name || '?')][0].toUpperCase();
  return node;
}

async function shrinkPicture(file) { // center crop to 128 px so it is quick to share
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const s = Math.min(img.naturalWidth, img.naturalHeight), size = 128;
    const c = el('canvas', { width: size, height: size }), x = c.getContext('2d');
    x.fillStyle = '#fff';
    x.fillRect(0, 0, size, size);
    x.imageSmoothingQuality = 'high';
    x.drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, size, size);
    return c.toDataURL('image/jpeg', 0.82);
  } finally { URL.revokeObjectURL(url); }
}

function profileFields(draft) {
  const av = el('.avatar');
  const clear = el('button.link.muted', { type: 'button', onclick: () => { draft.avatar = ''; paint(); } }, t('removePicture'));
  const paint = () => { paintAvatar(av, draft.name, draft.avatar); clear.hidden = !draft.avatar; };
  const file = el('input', { type: 'file', accept: 'image/*', hidden: true, onchange: async () => {
    if (!file.files[0]) return;
    try { draft.avatar = await shrinkPicture(file.files[0]); paint(); draft.changed?.(); } catch { toast(t('err_picture')); }
    file.value = '';
  } });
  const name = el('input.field', { value: draft.name, placeholder: t('namePlaceholder'), autocomplete: 'nickname', oninput: e => !e.isComposing && tidy(), oncompositionend: () => tidy() });
  name.setAttribute('aria-describedby', 'name-rule');
  const tidy = () => {
    const ok = cleanName(name.value);
    rule.classList.toggle('hit', ok !== name.value);
    if (ok !== name.value) name.value = ok;
    draft.name = ok;
    paint();
    draft.changed?.();
  };
  const rule = el('small', { id: 'name-rule' }, t('nameRule', { n: NAME_MAX }));
  paint();
  return el('div', {}, el('.me', {},
    el('button.pic', { type: 'button', ariaLabel: t('changePicture'), title: t('changePicture'), onclick: () => file.click() }, av),
    el('label', {}, t('yourName'), el('span.namebox', {}, name,
      el('button.reroll', { type: 'button', title: t('randomName'), ariaLabel: t('randomName'), onclick: () => { name.value = randomName(); tidy(); } }, icon(DICE))), rule), file), clear);
}
const saveMe = d => { me.name = d.name.trim(); me.avatar = d.avatar; for (const s of ['', mySlot]) { store.set('name' + s, me.name); store.set('avatar' + s, me.avatar); } };
const profile = () => ({ name: me.name, avatar: me.avatar });

function dialog(...kids) {
  const d = el('dialog', { onclose: () => d.remove(), onclick: e => { if (e.target === d) d.close(); } }, el('div', {}, kids.map(k => typeof k === 'function' ? k(() => d.close()) : k)));
  d.tabIndex = -1;
  document.body.append(d);
  d.showModal();
  d.focus({ preventScroll: true }); // otherwise the browser jumps to the first button, often at the bottom
  d.scrollTop = 0;
  return d;
}
function editProfile() {
  const draft = { ...me };
  dialog(el('h2', {}, t('profile')), profileFields(draft), close => el('.row', {},
    el('button.btn.primary', { onclick: () => { saveMe(draft); net?.send({ t: 'profile', ...profile() }); close(); } }, t('save')),
    el('button.btn', { onclick: close }, t('cancel'))));
}
function credit() {
  const [before, rest] = t('madeBy', { maker: '\u0000', claude: '\u0001' }).split('\u0000'), [mid, end] = rest.split('\u0001');
  return el('p.credit', {}, before, el('strong', {}, 'Nvertd'), mid, el('a', { href: 'https://claude.ai', target: '_blank', rel: 'noopener' }, 'Claude'), end);
}
function howTo() {
  dialog(el('h2', {}, t('howTo')), el('dl', {}, t('rules').map(([a, b]) => el('div', {}, el('dt', {}, a), el('dd', {}, b)))), credit(),
    close => el('.row', {}, el('button.btn.primary', { onclick: close }, t('close'))));
}
// What changed, newest first, on a line with a dot for each. Only what players notice: small changes are left
// out or joined together.
function changeLog() {
  const day = new Intl.DateTimeFormat(language(), { year: 'numeric', month: language() === 'en' ? 'short' : 'numeric', day: 'numeric', timeZone: 'UTC' });
  let shown;
  dialog(el('h2', {}, t('changeLog')), el('ol.changes', { tabIndex: 0 }, CHANGES.flatMap(c => c.items.map((x, i) => {
    const same = shown === (shown = x.build); // a build is named once, on its first entry
    return el('li', {}, el('.when', {}, !i && el('time', { dateTime: c.date }, day.format(new Date(c.date))), !same && el('small', {}, x.build)), el('i'), el('span', {}, x[language()]));
  }))),
  close => el('.row', {}, el('button.btn.primary', { onclick: close }, t('close'))));
}
// The build number, wherever it shows, with the change log beside it.
const buildLine = (text = `build ${BUILD}`) => el('.build', {}, el('small.muted', {}, text),
  el('button.logbtn', { type: 'button', title: t('changeLog'), ariaLabel: t('changeLog'), onclick: e => { e.currentTarget.closest('dialog')?.close(); changeLog(); } }, icon(HISTORY)));

// ---- Identity: survives reloads, but separate tabs are separate players -----
let mySlot = 'x';
async function myKey() {
  const make = slot => {
    let k = store.get('key' + slot);
    if (!k) store.set('key' + slot, k = crypto.randomUUID());
    return k;
  };
  const claim = slot => { mySlot = slot; return make(slot); };
  if (!navigator.locks) return claim(0);
  let hint = '';
  try { hint = sessionStorage.getItem('conglomerate:slot'); } catch {}
  for (const slot of [...new Set([hint || 0, 0, 1, 2, 3, 4, 5, 6, 7].map(Number))]) {
    const got = await new Promise(done => {
      navigator.locks.request('conglomerate-slot-' + slot, { ifAvailable: true }, lock => {
        done(!!lock);
        if (lock) return new Promise(() => {}); // held until this tab closes
      });
    });
    if (got) { try { sessionStorage.setItem('conglomerate:slot', slot); } catch {} return claim(slot); }
  }
  return crypto.randomUUID();
}
const keyReady = myKey();

// ---- Session ---------------------------------------------------------------
let net, state, avatars = {}, code = '', table;
const codeFromLink = () => (location.hash.slice(1).toUpperCase().match(/^[A-Z0-9]{5}$/) ?? [''])[0];
const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');

async function enter(room, create, debug) {
  if (!me.name) saveMe({ ...me, name: randomName() });
  code = room;
  Object.assign(trace, { lines: [], stage: 0, tries: 0, began: Date.now(), onChange: null });
  connecting();
  const key = await keyReady;
  if (code !== room) return;
  net?.close();
  net = connect({ code, key, create, debug, profile, onMessage, onStatus: s => { if (s === 'lost' && state) toast(t('reconnecting')); } });
}
// ---- Connection status and report ------------------------------------------
const inApp = () => (navigator.userAgent.match(/\b(Line|FBAN|FBAV|Instagram|MicroMessenger|Discord|Telegram)\b/i) ?? [])[1] ?? (/; wv\)/.test(navigator.userAgent) ? 'app webview' : 'none');
const reportText = () => [
  `Conglomerate connection report`,
  `version ${VERSION}, build ${BUILD}, ${new Date().toISOString()}`,
  `room ${code}, ${state ? 'joined' : 'not joined, reached step ' + trace.stage + ' of 2'}, attempts ${trace.tries}`,
  `online ${navigator.onLine}, network ${navigator.connection?.type ?? navigator.connection?.effectiveType ?? 'unknown'}, in-app browser ${inApp()}`,
  navigator.userAgent, '', ...trace.lines].join('\n');
async function copyReport() {
  try { await navigator.clipboard.writeText(reportText()); toast(t('reportCopied')); } catch { prompt(t('copyReport'), reportText()); }
}
// Opens a new GitHub issue with the report filled in. The link is built when it is
// pressed, so it always holds the latest lines.
function issueUrl() {
  const role = !state ? 'joining' : state.you === state.host ? 'host' : 'player';
  const title = `Connection report: ${role}, room ${code}${state ? '' : `, stuck after step ${trace.stage} of 2`}`;
  const all = reportText().split('\n'), head = all.slice(0, 6);
  let log = all.slice(6);
  const build = () => `https://github.com/${REPORT_REPO}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent('```\n' + [...head, ...log].join('\n') + '\n```\n')}`;
  while (build().length > 7500 && log.length > 1) log = ['(older lines left out)', ...log.slice(log[0].startsWith('(older') ? 2 : 1)]; // GitHub refuses longer addresses
  return build();
}
const sendButton = cls => {
  const a = el('a.btn' + cls, { href: '#', target: '_blank', rel: 'noopener' }, t('sendReport'));
  const fresh = () => { a.href = issueUrl(); };
  a.addEventListener('click', fresh);
  a.addEventListener('auxclick', fresh);
  return a;
};
function connInfo() {
  dialog(el('h2', {}, t('connInfo')), el('p', {}, t('connIntro')), el('pre.log', { tabIndex: 0 }, reportText()), el('p.muted', {}, t('reportNote')),
    close => el('.row', {}, sendButton('.primary'), el('button.btn', { onclick: copyReport }, t('copyReport')), el('button.btn', { onclick: close }, t('close'))));
}
function connecting() {
  const began = Date.now(), steps = ['stepServer', 'stepJoin'].map(k => el('li', {}, t(k)));
  const why = el('p.why', { role: 'status' }), tries = el('p.muted'), log = el('pre.log', { tabIndex: 0 });
  const more = el('details', {}, el('summary', {}, t('details')), log);
  const copy = el('button.btn', { onclick: copyReport }, t('copyReport')), send = sendButton('.primary'), privacy = el('small.muted', {}, t('reportNote'));
  screen(el('.home', {}, el('div.homebox', {}, el('h2', {}, t('connecting')), el('ol.steps', {}, steps), why, tries, more,
    el('.row', {}, send, copy, el('button.btn', { onclick: () => quit() }, t('cancel'))), privacy, buildLine(`v${VERSION} \u00b7 ${BUILD}`))));
  let best = 0; // the furthest any attempt got says most about the cause
  const paint = () => {
    if (!log.isConnected) { clearInterval(tick); trace.onChange = null; return; }
    best = Math.max(best, trace.stage);
    steps.forEach((s, i) => { s.className = i < trace.stage ? 'done' : i === trace.stage ? 'now' : ''; });
    const slow = Date.now() - began > 8000 || trace.tries > 1;
    for (const e of [why, tries, more, copy, send, privacy]) e.hidden = !slow;
    if (!slow) return;
    why.textContent = t('slow') + ' ' + t(best ? 'whyRoom' : 'whyServer');
    tries.textContent = t('attempt', { n: Math.max(1, trace.tries) });
    if (log.textContent !== trace.lines.join('\n')) log.textContent = trace.lines.join('\n');
  };
  const tick = setInterval(paint, 1000);
  trace.onChange = () => queueMicrotask(paint);
  paint();
}
function onMessage(msg) {
  if (msg.t === 'error') {
    if (msg.code === 'taken') return enter(newCode(), true, wantDebug);
    if (['missing', 'removed'].includes(msg.code) && store.get('last' + mySlot) === code) store.set('last' + mySlot, '');
    return quit(t('err_' + msg.code));
  }
  if (msg.t === 'notice') return toast(t('notice_' + msg.code, { name: msg.name }));
  if (msg.t === 'log') return showLogs(msg.entries);
  if (msg.t === 'avatars') avatars = msg.avatars;
  if (msg.t === 'state') {
    if (!state) { history.replaceState(null, '', '#' + code); store.set('room' + mySlot, code); store.set('last' + mySlot, code); if (msg.debug) net.send({ t: 'note', text: device() }); }
    keepWanted(msg);
    state = msg;
    store.set('lastAt' + mySlot, Date.now());
  }
  if (state) render();
}
// The way back to a room lasts this long after leaving it.
const BACK_MS = 10 * 60 * 1000;
addEventListener('pagehide', () => { if (state) store.set('lastAt' + mySlot, Date.now()); });
const alone = () => !state.players.some(p => p.online && !p.bot && p.id !== state.you);
function quit(error) {
  if (state) {
    store.set('lastAt' + mySlot, Date.now());
    if (alone()) store.set('last' + mySlot, ''); // nobody is left to go back to
    if (!error) net?.send({ t: 'exit' }); // so the room knows it wasn't a lost connection
  }
  net?.close();
  table?.stop();
  net = state = table = null;
  avatars = {};
  code = '';
  store.set('room' + mySlot, '');
  history.replaceState(null, '', location.pathname + location.search);
  home(error);
}
// Everything about this game in one place. Ending and leaving still ask first.
// It closes by itself when the border has drained.
const SETTINGS_MS = 3250;
const settingsButton = () => el('button.link.iconbtn', { type: 'button', title: t('settings'), ariaLabel: t('settings'), onclick: settings }, icon(GEAR));
function settings() {
  const option = (path, label, run, cls = '') => close => el('button.btn.option' + cls, { type: 'button', onclick: () => { close(); run(); } }, icon(path), label);
  const d = dialog(el('h2', {}, t('settings')), close => el('.options', {},
    option(SIGNAL, t('connInfo'), connInfo)(close),
    state.you === state.host && state.game && state.game.phase !== 'over' && option(STOP, t('endGame'), endGame)(close),
    option(EXIT, t('leave'), leave, '.danger')(close)), buildLine(),
    close => el('.row', {}, el('button.btn.primary', { onclick: close }, t('close'))));
  d.classList.add('settings');
  const ring = el('span.countdown', { ariaHidden: 'true' });
  ring.innerHTML = '<svg><rect pathLength="1"/></svg>';
  ring.style.setProperty('--ms', SETTINGS_MS + 'ms');
  d.append(ring);
  const timer = setTimeout(() => d.close(), SETTINGS_MS);
  d.addEventListener('close', () => clearTimeout(timer));
}
function endGame() {
  dialog(el('h2', {}, t('endSure')), el('p', {}, t('endText')), close => el('.row', {},
    el('button.btn.primary.first', { onclick: close }, t('keepPlaying')), el('button.btn.danger', { onclick: () => { close(); net?.send({ t: 'lobby' }); } }, t('endGame'))))
    .querySelector('.first').focus({ preventScroll: true }); // Enter keeps playing
}
function leave() {
  dialog(el('h2', {}, t('leaveSure')), el('p', {}, t(alone() ? 'leaveLast' : 'leaveText')), close => el('.row', {},
    el('button.btn.primary.first', { onclick: close }, t('stay')), el('button.btn.danger', { onclick: () => { close(); quit(); } }, t('leave'))))
    .querySelector('.first').focus({ preventScroll: true }); // Enter stays
}
async function copyCode() {
  try { await navigator.clipboard.writeText(code); toast(t('codeCopied')); } catch { prompt(t('copyCode'), code); }
}
async function copyLink() {
  try { await navigator.clipboard.writeText(location.href); toast(t('copied')); } catch { prompt(t('copyLink'), location.href); }
}

// ---- Debug mode ------------------------------------------------------------
let wantDebug = false;
const device = () => `device ${innerWidth}x${innerHeight} ${navigator.userAgent}`;
const report = text => { if (state?.debug) net?.send({ t: 'note', text: 'error ' + text }); };
addEventListener('error', e => report(`${e.message} ${(e.filename || '').split('/').pop()}:${e.lineno}`));
addEventListener('unhandledrejection', e => report(String(e.reason)));

function debugSetting() {
  const info = el('p.info', { id: 'debug-info', hidden: true }, t('debugInfo'));
  const more = el('button.infobtn', { type: 'button', title: t('debugWhat'), ariaLabel: t('debugWhat'), ariaExpanded: 'false', onclick: () => {
    info.hidden = !info.hidden;
    more.ariaExpanded = String(!info.hidden);
  } }, 'i');
  more.setAttribute('aria-controls', 'debug-info');
  const box = el('input', { type: 'checkbox', checked: wantDebug, onchange: () => { wantDebug = box.checked; } });
  box.setAttribute('role', 'switch');
  return el('.setting', {}, el('.settingrow', {}, el('label', {}, box, el('span', {}, t('debug'))), more), info);
}
// The debug page: every entry, newest first. Those chosen are saved or downloaded as one file.
function showLogs(entries) {
  if (!entries?.length) return;
  const list = entries.toReversed(), chosen = new Set([list[0]]);
  const boxes = list.map(e => el('input', { type: 'checkbox', checked: chosen.has(e), onchange: ev => { if (ev.target.checked) chosen.add(e); else chosen.delete(e); paint(); } }));
  const all = el('input', { type: 'checkbox', onchange: () => { list.forEach((e, i) => { boxes[i].checked = all.checked; if (all.checked) chosen.add(e); else chosen.delete(e); }); paint(); } });
  const save = el('a.btn.primary', { target: '_blank', rel: 'noopener' }), get = el('a.btn', {}, t('logDownload')), long = el('p.muted', { hidden: true }, t('logLong'));
  const paint = () => {
    const picked = list.filter(e => chosen.has(e));
    all.checked = picked.length === list.length;
    all.indeterminate = picked.length > 0 && !all.checked;
    URL.revokeObjectURL(get.href);
    for (const a of [save, get]) { a.removeAttribute('href'); a.ariaDisabled = String(!picked.length); }
    long.hidden = true;
    save.textContent = t('logSave');
    if (!picked.length) return;
    const file = logFile(picked, { title: 'Conglomerate', code, backend: 'Cloudflare', build: BUILD, connections: trace.lines });
    const github = githubLink(file, REPORT_REPO, LOG_BRANCH);
    save.href = github.href;
    save.textContent = t(github.fits ? 'logSave' : 'logUpload');
    long.hidden = github.fits;
    get.href = URL.createObjectURL(new Blob([file.text], { type: 'text/plain' }));
    get.download = file.name;
  };
  paint();
  dialog(el('h2', {}, t('getLog')), el('p.muted', {}, t('logIntro')),
    el('.logs', {}, el('.logpick', {}, list.length > 1 && el('label.all', {}, all, t('logAll')), el('.loglist', {}, list.map((e, i) => el('label', {}, boxes[i], entryName(e))))),
      el('.logview', {}, el('small.muted', {}, t('logLatest', { name: entryName(list[0]) })), el('pre.log', { tabIndex: 0 }, list[0].lines.join('\n')))),
    long, close => el('.row', {}, save, get, el('button.btn', { onclick: close }, t('close')))).classList.add('debugpage');
}
const debugTools = () => !state.debug ? null : state.you === state.host
  ? tool(BUG, t('getLog'), () => net.send({ t: 'log' }), '.debugtag')
  : el('span.debugtag.tool', { title: t('debugInfo') }, icon(BUG), el('span.word', {}, t('debugOn')));

// White on the dark theme, black on the light one, with a quiet border around it.
function qr() {
  const q = qrcode(0, 'M');
  q.addData(location.href);
  q.make();
  const n = q.getModuleCount();
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + 4} ${y + 4}h1v1h-1z`;
  const box = el('.qr', { role: 'img', ariaLabel: t('qrLabel', { code }) });
  box.innerHTML = `<svg viewBox="0 0 ${n + 8} ${n + 8}" shape-rendering="crispEdges"><path d="${d}"/></svg>`;
  return box;
}

let tipped = null; // the game that swipeTip was shown for
function screen(node) {
  table?.stop();
  table = null;
  // Someone joining or a changed setting redraws the room; Settings stays open through that.
  if (!(node.matches('.lobby') && $app.querySelector('.lobby'))) document.querySelector('dialog.settings')?.close();
  $app.replaceChildren(node);
  const playing = node.matches('.game');
  if (!playing) tipped = null;
  keepBarShrunk(playing);
}

// ---- Home ------------------------------------------------------------------
// Takes the button away once its time is up or everyone has left the room.
function watchBack(button, room, until, gone) {
  let empty = 0;
  const check = async () => {
    if (!button.isConnected) return;
    const here = Date.now() < until && !document.hidden ? await playersHere(room) : null; // null: could not tell
    if (!button.isConnected) return;
    empty = here === 0 ? empty + 1 : 0;
    // Asked twice, because players who only lost their connection are back within seconds.
    if (Date.now() >= until || empty > 1) {
      if (store.get('last' + mySlot) === room) store.set('last' + mySlot, '');
      button.remove();
      return gone();
    }
    setTimeout(check, Math.min(empty ? 3000 : 5000, Math.max(0, until - Date.now())));
  };
  check();
}
function home(error) {
  const invited = codeFromLink(), until = Number(store.get('lastAt' + mySlot)) + BACK_MS;
  if (Date.now() >= until) store.set('last' + mySlot, '');
  const last = store.get('last' + mySlot);
  const back = last && !invited && el('button.btn.primary', { onclick: () => enter(last, false) }, t('backTo', { code: last }));
  const create = el('button.btn' + (back ? '' : '.primary'), { onclick: () => enter(newCode(), true, wantDebug) }, t('createRoom'));
  const err = el('p.error', { role: 'alert', hidden: !error }, error || '');
  const draft = { ...me, changed: () => saveMe(draft) };
  const field = el('input.field', { maxLength: 5, placeholder: t('roomCode'), ariaLabel: t('roomCode'), autocomplete: 'off', spellcheck: false });
  const join = e => {
    e.preventDefault();
    const c = field.value.trim().toUpperCase();
    if (/^[A-Z0-9]{5}$/.test(c)) return enter(c, false);
    err.textContent = t('err_code');
    err.hidden = false;
  };
  screen(el('.home', {}, el('.corner.left', {}, el('a.link.iconbtn', { href: GAMES_URL, title: t('allGames'), ariaLabel: t('allGames') }, icon(HOUSE))), el('.corner', {}, fullButton(), languageButton(), themeButton()), el('div.homebox.split', {},
    el('.brand', {}, showpiece(), el('h1', {}, t('title')), credit(), el('p', {}, t('tagline'))),
    el('.setup', {}, profileFields(draft), err,
    el('.actions', {},
      back,
      invited
        ? el('button.btn.primary', { onclick: () => enter(invited, false) }, t('joinRoom', { code: invited }))
        : [create, debugSetting(),
           el('form.joinrow', { onsubmit: join }, field, el('button.btn', {}, t('join')))],
      el('button.btn', { onclick: howTo }, t('howTo'))), buildLine()))));
  if (back) watchBack(back, last, until, () => create.classList.add('primary'));
}

// ---- Lobby -----------------------------------------------------------------
const nameOf = id => state.players.find(p => p.id === id)?.name ?? '';
const seedOf = id => state.players.find(p => p.id === id)?.color ?? 0;
const pictureOf = id => (state.players.find(p => p.id === id)?.bot ? BOT : avatars[id]);
const face = id => paintAvatar(el('.avatar'), nameOf(id), pictureOf(id), seedOf(id));

// The host chooses who starts; everyone else only sees the current choice.
function firstPicker(host) {
  const label = id => id === null ? [icon(DICE), t('random')] : [face(id), el('span.who', {}, nameOf(id))];
  const pick = state.pick ?? null;
  if (!host) return el('.first-shown', {}, el('span.muted', {}, t('goesFirst')), el('span.choice', {}, label(pick)));
  const option = id => el('button', { type: 'button', ariaPressed: String(pick === id), onclick: () => net.send({ t: 'first', id }) }, label(id));
  return el('.first-pick', {}, el('p.muted', {}, t('goesFirst')), el('.segment', { role: 'group', ariaLabel: t('goesFirst') }, option(null), state.players.filter(p => p.online).map(p => option(p.id))));
}

const cityPicker = (host, send, shown) => !host ? shown(t('city'), t('cities')[state.rules.city])
  : el('.first-pick', {}, el('p.muted', {}, t('city')), el('.segment.cities', { role: 'group', ariaLabel: t('city') }, CITIES.map(c => el('button', { type: 'button', ariaPressed: String(state.rules.city === c), onclick: () => send({ city: c }) }, t('cities')[c]))));

// The rules of the room. The host sets them; the others see the current choice.
function rulesPicker(host) {
  const { rules } = state, send = part => net.send({ t: 'rules', ...part });
  const shown = (label, value) => el('.first-shown', {}, el('span.muted', {}, label), el('span.choice', {}, value));
  const choice = (key, label, list, names, hints) => !host ? shown(label, names[rules[key]])
    : el('.first-pick', {}, el('p.muted', {}, label), el('.segment.even', { role: 'group', ariaLabel: label }, list.map(v => el('button', { type: 'button', ariaPressed: String(rules[key] === v), onclick: () => send({ [key]: v }) }, names[v]))), el('small.muted', {}, hints[rules[key]]));
  const amount = (key, label, range, by) => {
    if (!host) return shown(label, money(rules[key]));
    const field = el('input.field', { type: 'number', inputMode: 'numeric', min: range.min, max: range.max, step: range.step, value: rules[key], ariaLabel: label, onchange: () => {
      const n = Number(field.value);
      if (field.value.trim() && Number.isFinite(n)) send({ [key]: n });
      field.value = rules[key]; // the answer brings the new one
    } });
    const step = (n, sign, name) => el('button.btn', { type: 'button', ariaLabel: `${label}: ${name}`, disabled: n < 0 ? rules[key] <= range.min : rules[key] >= range.max, onclick: () => send({ [key]: rules[key] + n }) }, sign);
    return el('.first-pick', {}, el('p.muted', {}, label), el('.amount', {}, step(-by, '\u2212', t('less')), field, step(by, '+', t('more'))));
  };
  return [cityPicker(host, send, shown), choice('mode', t('mode'), MODES, t('modes'), t('modeHints')), choice('sale', t('sale'), SALES, t('sales'), t('saleHints')),
    el('.two', {}, amount('start', t('startCash'), START, 100), amount('salary', t('salary'), SALARY, 50))];
}

// How well the bots play. The host drags; the others only see the level. Levels are presets of the
// traits under Advanced, and a trait moved by hand makes the level custom. Everything follows the
// handle while it moves. The room is not redrawn under a finger, and wanted holds the traits chosen
// here until the server has them, so an older answer cannot move a slider back.
let advanced = false, lastLevel = 3, dragging = false, wanted = null, wantedAt = 0;
const sameTraits = (a, b) => TRAITS.every(k => a[k] === b[k]);
for (const type of ['pointerup', 'pointercancel']) addEventListener(type, () => {
  if (dragging) setTimeout(() => { dragging = false; if (state) render(); });
});
function keepWanted(msg) {
  if (!wanted) return;
  if (sameTraits(wanted, msg.traits) || Date.now() - wantedAt > 3000) wanted = null; else msg.traits = { ...wanted };
}
function levelPicker(host) {
  const name = l => (l ? t('levelOf', { n: l }) : t('custom'));
  lastLevel = levelOf(state.traits) ?? lastLevel;
  if (!host) return el('.first-shown', {}, el('span.muted', {}, t('botLevel')), el('span.choice', {}, name(levelOf(state.traits))));
  const range = props => el('input.range', { type: 'range', step: 1, onpointerdown: () => { dragging = true; }, ...props });
  const choose = (traits, msg) => {
    if (sameTraits(traits, state.traits)) return;
    state.traits = wanted = { ...traits };
    wantedAt = Date.now();
    net.send(msg);
    paint();
  };
  const pickLevel = () => choose(LEVELS[main.value], { t: 'level', level: Number(main.value) });
  const shown = el('b'), main = range({ min: 1, max: 5, value: lastLevel, ariaLabel: t('botLevel'), oninput: pickLevel, onclick: pickLevel }); // a click on the same level brings its preset back
  const rows = TRAITS.map(key => {
    const value = el('b'), bar = range({ min: 0, max: TOP, value: state.traits[key], ariaLabel: t('traits')[key], oninput: () => choose({ ...state.traits, [key]: Number(bar.value) }, { t: 'trait', key, n: Number(bar.value) }) });
    return { key, value, bar };
  });
  const paint = () => {
    const level = levelOf(state.traits);
    lastLevel = level ?? lastLevel;
    shown.textContent = name(level);
    main.value = lastLevel;
    main.classList.toggle('custom', !level);
    main.style.setProperty('--at', (lastLevel - 1) / 4);
    for (const { key, value, bar } of rows) { bar.value = value.textContent = state.traits[key]; bar.style.setProperty('--at', state.traits[key] / TOP); }
  };
  paint();
  const more = el('details.advanced', { open: advanced, ontoggle: () => { advanced = more.open; } }, el('summary', {}, t('advanced')),
    el('.traits', {}, rows.map(({ key, value, bar }) => el('label', {}, el('span.levelhead', {}, t('traits')[key], value), bar, el('small.muted', {}, t('traitHints')[key])))));
  return el('.first-pick', {}, el('p.muted.levelhead', {}, t('botLevel'), shown), main, el('.notches', { ariaHidden: 'true' }, [1, 2, 3, 4, 5].map(() => el('i'))), more);
}

function lobby() {
  const host = state.you === state.host, online = state.players.filter(p => p.online).length;
  const act = (path, label, onclick) => el('button.act', { type: 'button', title: label, ariaLabel: label, onclick }, icon(path));
  const rows = state.players.map(p => el('li' + (p.online ? '' : '.gone'), {}, face(p.id), el('span.who', {}, p.name),
    p.id === state.host && el('span.crown', { title: t('host'), role: 'img', ariaLabel: t('host') }, icon(CROWN)),
    !p.online && el('small.muted', {}, t('offline')),
    p.id === state.you ? act(PEN, t('editProfile'), editProfile)
      : host && act(CROSS, t('removePlayer', { name: p.name }), () => net.send({ t: 'kick', id: p.id }))));
  while (rows.length < MAX_PLAYERS) rows.push(host ? el('li.empty', {}, el('button.addbot', { type: 'button', onclick: () => net.send({ t: 'bot' }) }, el('.avatar', {}, icon(ROBOT)), el('span.who', {}, t('addBot')))) : el('li.empty', {}, el('.avatar'), el('span.who', {}, t('openSeat'))));
  const exit = el('button.link.iconbtn', { type: 'button', title: t('leave'), ariaLabel: t('leave'), onclick: leave }, icon(EXIT));
  screen(el('.home.lobby', {}, el('.corner.left', {}, exit), el('.corner', {}, debugTools(),
    el('button.btn.howto', { type: 'button', onclick: howTo }, t('howTo')),
    settingsButton(), fullButton(), languageButton(), themeButton()), el('div.homebox', {},
    el('.half', {}, el('.share', {},
      el('button.qrbtn', { type: 'button', title: t('copyLink'), ariaLabel: t('copyLink'), onclick: copyLink }, qr(), el('small.muted', {}, t('clickCopy'))),
      el('.coderow', {}, el('h1', {}, code), el('button.iconbtn', { type: 'button', title: t('copyCode'), ariaLabel: t('copyCode'), onclick: copyCode }, icon(COPY)))),
    el('ul.roster', {}, rows),
    state.players.some(p => p.bot) && levelPicker(host)),
    el('.half', {}, rulesPicker(host),
    online >= MIN_PLAYERS && firstPicker(host),
    host && el('button.btn.primary', { disabled: online < MIN_PLAYERS, onclick: () => net.send({ t: 'start' }) }, t('start')),
    online < MIN_PLAYERS ? el('p.muted', {}, t('needPlayers')) : !host && el('p.muted', {}, t('waitHost', { name: nameOf(state.host) }))))));
}

// ---- Table: built once per game, then updated in place so things can animate -
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const act = msg => net?.send({ no: state.game.no, step: state.step, ...msg });
const seatName = i => (i === null ? t('bank') : nameOf(state.game.seats[i].id));
const seatColor = i => HUES[seedOf(state.game.seats[i].id)];
// A text with every player's name in it shown in that player's color.
const tinted = text => {
  const seats = (state.game?.seats ?? []).map((s, i) => [nameOf(s.id), i]).filter(([n]) => n), by = new Map(seats);
  return seats.length ? text.split(new RegExp(`\\b(${seats.map(([n]) => n).join('|')})\\b`)).map(x => (by.has(x) ? colored(el('span.tint', {}, x), by.get(x)) : x)) : [text];
};
const colored = (node, i) => { if (i == null) node.style.removeProperty('--o'); else node.style.setProperty('--o', seatColor(i)); return node; };

// Where a square sits: its row and column in an 11 by 11 grid, and its center in percent.
// The corners are wider than the other squares, by as much as --ring in style.css says.
const narrow = matchMedia('(max-width: 860px)');
const cornerSize = () => { const c = narrow.matches ? 1.5 : 1.8; return c / (9 + 2 * c) * 100; };
const spot = at => {
  const n = at % 10, side = Math.floor(at / 10);
  const [row, col] = [[11, 11 - n], [11 - n, 1], [1, 1 + n], [1 + n, 11]][side];
  const c = cornerSize(), mid = k => (k === 1 ? c / 2 : k === 11 ? 100 - c / 2 : c + (k - 1.5) * (100 - 2 * c) / 9);
  return { row, col, x: mid(col), y: mid(row), side: 'bltr'[side] };
};

function buildTable(g) {
  const T = { no: g.no, step: null, people: [], squares: [], tokens: [], look: null, hover: null, mode: null, draft: null, lands: null, timers: new Set() }, squares = board(g);
  T.after = (ms, fn) => { const id = setTimeout(() => { T.timers.delete(id); if (table === T) fn(); }, ms); T.timers.add(id); };
  T.stop = () => { T.timers.forEach(clearTimeout); clearInterval(T.spin); clearInterval(T.auto); clearTimeout(T.asking); T.closeTip?.(); T.sizes?.disconnect(); };
  const mineAt = g.seats.findIndex(s => s.id === state.you), n = g.seats.length;
  T.mine = mineAt;
  T.squares = squares.map((sq, at) => {
    const { row, col, side } = spot(at), land = isLand(sq), e = el(`button.sq.s-${side}.c-${sq.set ?? sq.t}` + (at % 10 ? '' : '.cnr'), { type: 'button', onclick: () => look(at, e) });
    e.style.gridArea = `${row} / ${col}`;
    e.houses = el('span.houses');
    e.append(...(land ? [el('span.band', {}, e.houses)] : []), el('span.nm', {}, placeName(sq.k)),
      ...(COLORS[sq.set] ? [] : [mark(['station', 'sight'].includes(sq.t) ? sq.t : sq.t === 'tax' ? 'tax' : sq.k)]), ...(sq.price || sq.n ? [el('span.pr', {}, money(sq.price ?? sq.n))] : []));
    e.about = { at, by: () => e };
    return e;
  });
  // Area names run along the inside of the board, beside their lands.
  const labels = Object.keys(COLORS).map(set => {
    const list = members(g, set), a = spot(list[0]), z = spot(list.at(-1)), e = el(`span.area.s-${a.side}.c-${set}`, {}, areaName(set));
    const [r1, r2, c1, c2] = [Math.min(a.row, z.row), Math.max(a.row, z.row), Math.min(a.col, z.col), Math.max(a.col, z.col)];
    e.style.gridArea = a.side === 'b' ? `10 / ${c1} / 11 / ${c2 + 1}` : a.side === 't' ? `2 / ${c1} / 3 / ${c2 + 1}` : a.side === 'l' ? `${r1} / 2 / ${r2 + 1} / 3` : `${r1} / 10 / ${r2 + 1} / 11`;
    return e;
  });
  T.tokens = g.seats.map((s, i) => colored(paintAvatar(el('.avatar.token'), nameOf(s.id), pictureOf(s.id), seedOf(s.id)), i));
  T.dice = [newDie(1), newDie(1)];
  T.throw = el('button.dicebtn', { type: 'button', ariaLabel: t('roll'), onclick: () => act({ t: 'roll' }) }, T.dice);
  T.status = el('.status', { role: 'status' });
  T.prompt = el('.prompt');
  T.acts = el('.acts', { role: 'group' });
  T.trade = el('.draft');
  T.mid = el('.mid', {}, T.status, T.throw, T.prompt, T.acts, T.trade);
  T.board = el('.board', {}, T.squares, labels, T.mid, T.tokens);
  g.seats.forEach((s, i) => {
    const P = { id: s.id, i, mine: i === mineAt, avatar: el('.avatar'), name: el('.name'), cash: el('span.cash'), shown: s.cash, tags: el('span.tags') };
    P.lands = el('.lands', { role: 'group' });
    P.root = colored(el('.person' + (P.mine ? '.self' : '')), i);
    P.root.append(el('.idline', {}, el('.who2', {}, P.avatar, P.name), P.tags, P.cash), P.lands);
    // While an offer is put together, a tap on a land in a player's list picks it, and a tap elsewhere picks the player.
    P.root.addEventListener('click', e => {
      if (!T.draft) return;
      e.stopPropagation();
      const at = aboutAt(e)?.at;
      if (at !== undefined && ownerOf(state.game, at) === i && canPick.trade(state.game, T.mine, at)) pickLand(at);
      else if (partners(state.game).includes(i)) pickPartner(i);
    }, true);
    P.root.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') peek(P); });
    P.root.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') peek(null); });
    P.order = (i - mineAt + n) % n;
    T.people.push(P);
  });
  T.info = el('.details.window', { ariaLive: 'polite' });
  T.view = el('.game', {},
    el('header.top', {}, el('b.cityname', {}, t('cities')[g.city]), T.debug = el('span'),
      tool(BOOK, t('rulesShort'), howTo), settingsButton(), fullButton(), languageButton(), themeButton()),
    el('.table', {}, T.board, el('.side.of' + n, {}, [...T.people].sort((a, b) => a.order - b.order).map(P => P.root))), T.info);
  screen(T.view);
  fitNames(T);
  if (tipped !== g.no && barShowing()) T.closeTip = swipeTip();
  tipped = g.no;
  return T;
}
// On iPhones only a finger can shrink the address bar. This asks for that swipe when the table opens
// with the bar showing. The swipe goes through to the page, and the window leaves as it starts.
const SWIPE_MS = 4000, SWIPED = 10; // ms, px
function swipeTip() {
  const ring = el('span.countdown', { ariaHidden: 'true' }), hand = el('.swipehand', { ariaHidden: 'true' });
  ring.innerHTML = '<svg><rect pathLength="1"/></svg>';
  ring.style.setProperty('--ms', SWIPE_MS + 'ms');
  hand.innerHTML = SWIPE;
  const tip = el('.swipetip', { role: 'status' }, el('.swipebox', {}, hand, el('h2', {}, t('swipeUp')), el('p.muted', {}, t('swipeWhy')), ring));
  const listening = new AbortController(), { signal } = listening, top = scrollY;
  let touching = false, startY = 0;
  const leave = () => { tip.style.pointerEvents = 'none'; setTimeout(() => tip.remove(), 200); };
  const close = () => {
    if (signal.aborted) return;
    listening.abort();
    clearTimeout(timer);
    tip.classList.add('gone');
    // It must stay under the finger until that lifts. Otherwise the page never hears that it did,
    // and the swipe can land on the table below instead of the page.
    if (!touching) leave();
  };
  const timer = setTimeout(close, SWIPE_MS);
  tip.addEventListener('touchstart', e => { touching = true; startY = e.touches[0].clientY; }, { passive: true });
  tip.addEventListener('touchmove', e => { if (startY - e.touches[0].clientY > SWIPED) close(); }, { passive: true });
  for (const type of ['touchend', 'touchcancel']) tip.addEventListener(type, e => {
    touching = e.touches.length > 0;
    if (signal.aborted && !touching) leave();
  }, { passive: true });
  addEventListener('scroll', () => { if (scrollY - top > SWIPED) close(); }, { signal, passive: true });
  addEventListener('resize', () => { if (!barShowing()) close(); }, { signal });
  document.body.append(tip);
  return close;
}
// Long names get smaller letters, so that no word breaks and nothing leaves its square. Squares and letters
// grow together, so once is enough.
function fitNames(T) {
  const pen = document.createElement('canvas').getContext('2d');
  for (const e of T.squares) {
    const name = e.querySelector('.nm'), s = getComputedStyle(name), box = getComputedStyle(e), px = parseFloat;
    pen.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    const word = Math.max(...name.textContent.split(/(?<=[ -])/).map(w => pen.measureText(w.trimEnd()).width)), room = e.clientWidth - px(box.paddingLeft) - px(box.paddingRight) - 1;
    let size = /^(zh|ja)/.test(language()) ? 1 : Math.min(1, room / word);
    const apply = () => { name.style.fontSize = size < 1 ? size.toFixed(2) + 'em' : ''; };
    const parts = [...e.children].filter(c => getComputedStyle(c).position !== 'absolute');
    const tall = () => parts.reduce((n, c) => n + c.offsetHeight, px(box.rowGap) * (parts.length - 1)) > e.clientHeight - px(box.paddingTop) - px(box.paddingBottom) + 1;
    for (apply(); size > .6 && name.offsetHeight && tall(); apply()) size -= .05;
  }
}

// ---- Land cards --------------------------------------------------------------
// What a square is, with its rents. The rent that applies now is marked.
function deed(at) {
  const g = state.game, sq = board(g)[at], l = g.lands[at], line = (label, value, on) => el('tr' + (on ? '.now' : ''), {}, el('th', { scope: 'row' }, label), el('td', {}, value));
  if (!isLand(sq)) return [el('.deedhead', {}, mark(sq.t === 'tax' ? 'tax' : sq.k), el('b', {}, placeName(sq.k))), el('p', {}, t('about')[sq.t === 'card' ? sq.k : sq.t].replace('{n}', money(sq.t === 'go' ? g.salary : sq.n ?? 0)))];
  const live = l && !l.mortgaged, whole = l && ownsSet(g, l.owner, sq.set), count = l ? members(g, sq.set).filter(x => ownerOf(g, x) === l.owner).length : 0;
  const rents = sq.t === 'street' ? [line(t('rent'), money(sq.rent[0]), live && !whole), line(t('fullCity'), money(sq.rent[0] * 2), live && whole && !l.houses), ...[1, 2, 3, 4, 5].map(n => line(el('span.hicons', { role: 'img', ariaLabel: t('houses')[n], title: t('houses')[n] }, n === 5 ? mark('tower') : Array.from({ length: n }, () => mark('house'))), money(sq.rent[n]), live && l.houses === n))]
    : sq.t === 'station' ? [1, 2, 3, 4].map(n => line(t('nStations')[n], money(25 * 2 ** (n - 1)), live && count === n))
    : members(g, sq.set).map((_, k) => k + 1).map(n => (sq.t === 'sight' ? line(t('nSights')[n], t('timesLands', { n: money(SIGHT * n) }), live && count === n) : line(t('nUtilities')[n], t('timesDice', { n: UTILITY[n] }), live && count === n)));
  return [el(`.deedhead.c-${sq.set}`, {}, COLORS[sq.set] ? '' : mark(['station', 'sight'].includes(sq.t) ? sq.t : sq.k), el('div', {}, el('small', {}, areaName(sq.set)), el('b', {}, placeName(sq.k)))),
    el('table', {}, rents),
    el('dl', {}, [sq.t === 'sight' && live && [t('rentNow'), money(rentAt(g, at))], [t('price'), money(sq.price)], [t('mortgage'), money(loanOf(sq))], sq.build && [t('houseCost'), money(sq.build)],
      [t('owner'), l ? el('span.ownedby', {}, face(g.seats[l.owner].id), nameOf(g.seats[l.owner].id)) : t('nobody')]].filter(Boolean).map(([a, b]) => el('div', {}, el('dt', {}, a), el('dd', {}, b)))),
    l?.mortgaged && el('p.warn', {}, t('mortgaged'))].filter(Boolean);
}
// On your turn, the card of a land of yours has buttons to buy and sell houses and to mortgage it.
function deals(at) {
  const g = state.game, i = table.mine, sq = board(g)[at], l = g.lands[at], owing = g.phase === 'debt';
  if (l?.owner !== i || actor(g) !== i || table.missing.length || !['roll', 'offer', 'end', 'debt'].includes(g.phase)) return '';
  const button = (kind, pic, label, n, can) => el(`button.btn.${kind}`, { type: 'button', disabled: !can, onclick: () => act({ t: kind, at }) }, mark(pic), el('span', {}, label), el('small', {}, (n < 0 ? '\u2212' : '+') + money(Math.abs(n))));
  const all = l.houses && sellsAll(g, at);
  return el('.deals', {},
    sq.build && [button('build', l.houses === 4 ? 'tower' : 'house', t(l.houses === 4 ? 'buyTower' : 'buyHouse'), -sq.build, !owing && canBuild(g, i, at)),
      button('sell', l.houses === 5 ? 'tower' : 'house', t(all ? 'sellAll' : l.houses === 5 ? 'sellTower' : 'sellHouse'), l.houses ? sellGain(g, at) : sq.build / 2, canSell(g, i, at))],
    l.mortgaged ? button('clear', 'fund', t('clear'), -clearCost(sq), !owing && canClear(g, i, at)) : button('mortgage', 'fund', t('mortgage'), loanOf(sq), canMortgage(g, i, at)),
    sq.build && !ownsSet(g, i, sq.set) && el('small.muted', {}, t('needArea', { area: areaName(sq.set) })));
}
// Details show on hover with a mouse, and after a tap everywhere. A tap keeps them open.
// by is the node that they must not cover.
// While choosing, a tap on a yellow land acts at once instead.
const tapActs = at => !!table.mode && !table.missing.length && canPick[table.mode](state.game, table.mine, at);
function look(at, by) {
  const g = state.game, { mode } = table;
  if (tapActs(at)) {
    if (mode === 'trade') return pickLand(at);
    table.look = null;
    drawInfo();
    return act({ t: mode === 'mortgage' && g.lands[at].mortgaged ? 'clear' : mode, at });
  }
  table.look = table.look?.at === at && table.look.by() === by ? null : { at, by: () => by };
  table.hover = null;
  drawInfo();
}
const aboutAt = e => { for (let n = e.target; n && n !== document; n = n.parentNode) if (n.about) return n.about; return null; };
function hover(at) {
  if (at?.tapOnly) at = null; // cards in the middle appear under the mouse by themselves
  if (!table || pressed || table.hover === at) return; // a finger on a land decides by itself
  table.hover = at;
  drawInfo();
}
document.addEventListener('pointerover', e => { if (e.pointerType === 'mouse' && !table?.info.contains(e.target)) hover(aboutAt(e)); });
document.documentElement.addEventListener('pointerleave', () => hover(null));
document.addEventListener('focusin', e => { if (e.target.matches?.(':focus-visible') && !table?.info.contains(e.target)) hover(aboutAt(e)); });
document.addEventListener('focusout', () => hover(null));
// A finger on a land shows its card at once. Lifted quickly, that was a tap, which keeps the card open;
// after a hold the card closes. Where a tap acts, the card waits until it is a hold. A mouse has hover and click.
const HOLD_MS = 400;
let holding = null, held = false, pressed = null;
// Where the lists of lands don't fit on the screen, each opens over the page: while the mouse is on its player,
// or while a finger holds them.
function fit(T) {
  const { view } = T, page = root.classList.contains('barroom') ? view : root;
  peek(null);
  view.classList.remove('tight');
  view.classList.toggle('tight', page.scrollHeight > page.clientHeight + 1);
}
function peek(P) {
  if (!table) return;
  const tight = table.view.classList.contains('tight');
  for (const Q of table.people) Q.root.classList.toggle('peek', tight && Q === P);
  if (!tight || !P) return;
  const a = P.root.getBoundingClientRect(), s = P.root.parentNode.getBoundingClientRect(), width = Math.min(s.width, 460);
  P.lands.style.setProperty('--x', Math.min(a.left, s.right - width) - a.left + 'px');
  P.lands.style.setProperty('--w', width + 'px');
  P.lands.classList.toggle('under', a.top < P.lands.offsetHeight + 12);
}
const letGo = () => { clearTimeout(holding?.timer); holding = null; };
document.addEventListener('pointerdown', e => {
  letGo();
  held = false;
  const about = table && !table.info.contains(e.target) && !e.button && aboutAt(e);
  const P = !about && e.pointerType !== 'mouse' && table?.view.classList.contains('tight') && table.people.find(P => P.root.contains(e.target));
  if (P) {
    peek(P); // at once; only a long hold is no longer a tap
    holding = { x: e.clientX, y: e.clientY, timer: setTimeout(() => { held = true; }, HOLD_MS) };
  }
  if (!about || e.pointerType === 'mouse') return;
  const show = () => {
    if (!table || !about.by().isConnected || (table.look?.at === about.at && table.look.by() === about.by())) return;
    table.look = null;
    table.hover = about;
    drawInfo();
  };
  const waits = tapActs(about.at);
  pressed = about;
  if (!waits) show();
  holding = { x: e.clientX, y: e.clientY, timer: setTimeout(() => { held = true; if (waits) show(); }, HOLD_MS) };
});
function lift(e) {
  letGo();
  if (e.pointerType === 'mouse') return;
  peek(null);
  const about = pressed;
  pressed = null;
  if (!about || !table) return;
  if (held || e.type === 'pointercancel') {
    table.look = table.hover = null;
    drawInfo();
  } else setTimeout(() => { if (table?.hover === about) hover(null); }, 60); // the click that follows pins the card first
}
document.addEventListener('pointermove', e => { if (holding && Math.hypot(e.clientX - holding.x, e.clientY - holding.y) > 10) letGo(); });
for (const end of ['pointerup', 'pointercancel']) document.addEventListener(end, lift);
document.addEventListener('click', e => { if (held) { held = false; e.stopPropagation(); e.preventDefault(); } }, true);
document.addEventListener('contextmenu', e => { if (table && (aboutAt(e) || e.target.closest('.tight .person'))) e.preventDefault(); }); // a long press on a phone
// A tap anywhere else, or Escape, closes it.
const unlook = () => { if (table?.look) { table.look = null; drawInfo(); } };
document.addEventListener('click', e => { if (e.target.isConnected && !aboutAt(e) && !table?.info.contains(e.target)) unlook(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { unlook(); if (table?.mode) setMode(null); } });
addEventListener('resize', () => { if (table) { fit(table); drawInfo(); } });
// The keyboard may have moved the page. addressbar.js puts it back after a scroll, so it hears one.
document.addEventListener('focusout', e => { if (e.target.matches?.('.field')) setTimeout(() => dispatchEvent(new Event('scroll')), 300); });
function drawInfo() {
  const T = table, about = T.look ?? T.hover;
  T.info.hidden = !about;
  if (!about) return;
  if (!about.by().isConnected) { T.look = T.hover = null; T.info.hidden = true; return; }
  T.info.classList.toggle('pinned', !!T.look);
  T.info.replaceChildren(...deed(about.at), T.look ? deals(about.at) : '');
  // Always over the board, never over the players: just inside the square, or at the edge nearest the list.
  const a = about.by().getBoundingClientRect(), B = T.board.getBoundingClientRect(), w = T.info.offsetWidth, h = T.info.offsetHeight, gap = 6, on = T.board.contains(about.by());
  const midX = a.left + a.width / 2 - w / 2, midY = a.top + a.height / 2 - h / 2, edge = B.width * .13; // the depth of a square
  let x = on ? midX : B.right - w - gap, y = midY;
  if (on && a.right < B.left + edge * 1.5) x = a.right + gap;
  else if (on && a.left > B.right - edge * 1.5) x = a.left - gap - w;
  else if (on && a.bottom < B.top + edge * 1.5) y = a.bottom + gap;
  else if (on && a.top > B.bottom - edge * 1.5) y = a.top - gap - h;
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  x = clamp(x, B.left + gap, B.right - w - gap);
  y = clamp(y, B.top + gap, B.bottom - h - gap);
  T.info.style.left = clamp(x, gap, document.documentElement.clientWidth - w - gap) + 'px';
  T.info.style.top = clamp(y, gap, innerHeight - h - gap) + 'px';
}

// A land as a small tile in a player's list, colored by its area. Gray while they don't own it.
function mini(at, i) {
  const g = state.game, sq = board(g)[at], l = g.lands[at]?.owner === i ? g.lands[at] : null;
  const e = el(`button.mini.c-${sq.set}` + (!l ? '.none' : l.mortgaged ? '.loan' : ''), { type: 'button', ariaLabel: `${placeName(sq.k)}, ${areaName(sq.set)}, ${l ? t('owned') : t('notOwned')}${l?.mortgaged ? ', ' + t('mortgaged') : ''}${l?.houses ? ', ' + t('houses')[l.houses] : ''}`, onclick: () => look(at, e) },
    l?.houses === 5 ? mark('tower') : l?.houses ? el('b', {}, String(l.houses)) : COLORS[sq.set] ? '' : mark(['station', 'sight'].includes(sq.t) ? sq.t : sq.k));
  e.about = { at, by: () => e };
  return e;
}
const allLands = g => SETS.flatMap(set => members(g, set));
// Every land of the city, one column per area, as one player holds it.
const holdings = i => bySet(allLands(state.game)).map(([set, ats]) => el(`.group.c-${set}` + (ownsSet(state.game, i, set) ? '.whole' : ''), {}, ats.map(at => mini(at, i))));
const bySet = list => { const g = state.game, sets = new Map(); for (const at of list) { const { set } = board(g)[at]; sets.set(set, [...(sets.get(set) ?? []), at]); } return [...sets]; };
// A land with its name, for the lists and for trades.
function chip(at, tag = 'span', held = true) {
  const g = state.game, sq = board(g)[at], l = held ? g.lands[at] : null;
  return el(`${tag}.chip.c-${sq.set}` + (l?.mortgaged ? '.loan' : ''), { title: l?.mortgaged ? t('mortgaged') : '' }, el('i'), el('span', {}, placeName(sq.k)), l?.houses ? el('b.hs', {}, l.houses === 5 ? mark('tower') : [String(l.houses), mark('house')]) : '');
}
// ---- Trading -------------------------------------------------------------------
const PASS_ICON = () => mark('key');
// One side of an offer, as everyone sees it.
const tradeSide = (i, x) => colored(el('.tradeside', {}, el('.wperson', {}, face(state.game.seats[i].id), el('span.pname', {}, nameOf(state.game.seats[i].id))),
  x.cash ? el('b.sum', {}, money(x.cash)) : '', x.lands.map(at => { const c = chip(at, 'button'); c.type = 'button'; c.about = { at, by: () => c }; c.onclick = () => look(at, c); return c; }), x.passes ? el('span.chip', {}, PASS_ICON(), `${t('jailPass')} \u00d7${x.passes}`) : ''), i);
// ---- Putting an offer together ---
// The card in the middle starts with only your name. Lands tapped on the board or in a player's list
// go onto it, and the other side appears with the first land of theirs, or once a player is tapped.
const side = (x = {}) => ({ cash: 0, lands: [], passes: 0, ...x, lands: [...(x.lands ?? [])] });
function openDraft(offer) {
  const T = table;
  T.draft = offer ? { to: offer.to, give: side(offer.give), get: side(offer.get), reply: true } : { to: null, give: side(), get: side() };
  T.mode = 'trade';
  T.look = T.hover = null;
  drawTable();
}
function pickPartner(i) {
  const { draft } = table;
  if (draft.reply || draft.to === i) return;
  draft.to = i;
  draft.get = side();
  drawTable();
}
function pickLand(at) {
  const { draft, mine } = table, owner = ownerOf(state.game, at);
  if (owner !== mine) pickPartner(owner);
  const x = owner === mine ? draft.give : draft.get;
  x.lands = x.lands.includes(at) ? x.lands.filter(y => y !== at) : [...x.lands, at];
  drawTable();
}
function drawDraft(T, g) {
  const { draft } = T;
  T.mid.classList.toggle('drafting', !!draft);
  if (!draft) return T.trade.replaceChildren();
  const full = x => x.cash || x.lands.length || x.passes, send = el('button.btn.primary', { type: 'button', onclick: () => { const { to, give, get } = draft; setMode(null); act({ t: 'trade', to, give, get }); } }, t('send'));
  const check = () => { send.disabled = draft.to === null || !full(draft.give) || !full(draft.get); };
  const half = (i, x) => {
    if (i === null) return el('.tradeside.nobody', {}, el('.wperson', {}, el('.avatar'), el('span.muted', {}, t('pickPartner'))));
    const s = g.seats[i], own = i === T.mine ? t('youGive') : t('youGet'), chipButton = (node, what, onclick) => { node.type = 'button'; node.title = node.ariaLabel = what; node.onclick = onclick; return node; };
    const set = n => { x.cash = Math.max(0, Math.min(s.cash, Math.round(n) || 0)); drawDraft(T, state.game); };
    const field = el('input.field', { type: 'number', inputMode: 'numeric', min: 0, max: s.cash, value: x.cash, ariaLabel: `${own}: ${t('cash')}`, oninput: () => { x.cash = Math.max(0, Math.min(s.cash, Math.round(Number(field.value)) || 0)); check(); }, onchange: () => { field.value = x.cash; } }); // no redraw here: it would swallow the tap that left the field
    const step = (by, sign, name) => el('button.btn', { type: 'button', ariaLabel: `${own}: ${name}`, onclick: () => set(x.cash + by) }, sign);
    return colored(el('.tradeside', {}, el('.wperson', {}, face(s.id), el('span.pname', {}, nameOf(s.id))),
      x.lands.map(at => { const c = chip(at, 'button'); c.append(el('span.x', { ariaHidden: 'true' }, '\u00d7')); return chipButton(c, t('remove', { what: placeName(board(g)[at].k) }), () => pickLand(at)); }),
      x.cash ? el('.amount', {}, step(-50, '\u2212', t('less')), field, step(50, '+', t('more'))) : '',
      x.passes ? chipButton(el('button.chip', {}, PASS_ICON(), el('span', {}, t('jailPass')), el('span.x', { ariaHidden: 'true' }, '\u00d7')), t('remove', { what: t('jailPass') }), () => { x.passes = 0; drawDraft(T, state.game); }) : '',
      el('.adders', {}, !x.cash && s.cash > 0 && el('button.add', { type: 'button', onclick: () => set(50) }, '+ ' + t('cash')), !x.passes && s.passes.length > 0 && el('button.add', { type: 'button', title: t('jailPass'), ariaLabel: t('jailPass'), onclick: () => { x.passes = 1; drawDraft(T, state.game); } }, '+ ', PASS_ICON()))), i);
  };
  T.trade.replaceChildren(el('.offerbox', {}, half(T.mine, draft.give), half(draft.to, draft.get)), el('.row', {}, send, el('button.btn', { type: 'button', onclick: () => setMode(null) }, t('cancel'))));
  check();
}

// ---- Actions on your own turn ------------------------------------------------------
// Trade, Build, Sell and Mortgage mark what can be picked in yellow. The pick itself is made on the board or
// in a player's list.
const partners = g => alive(g).filter(i => i !== table.mine);
const canPick = {
  build: (g, me, at) => g.phase !== 'debt' && canBuild(g, me, at),
  sell: (g, me, at) => canSell(g, me, at),
  mortgage: (g, me, at) => canMortgage(g, me, at) || (g.phase !== 'debt' && canClear(g, me, at)),
  trade: (g, me, at) => { const o = ownerOf(g, at), { draft } = table; return o !== null && canTrade(g, o, at) && (!draft?.reply || o === me || o === draft.to); },
};
function setMode(mode) {
  if (mode === 'trade') return openDraft();
  table.mode = mode;
  table.look = table.hover = null;
  drawTable();
}
function drawActs(T, g, managing) {
  const me = T.mine, all = allLands(g), any = mode => all.some(at => canPick[mode](g, me, at));
  const open = { trade: managing && g.offers < MAX_OFFERS && partners(g).length > 0, build: managing && any('build'), sell: managing && any('sell'), mortgage: managing && any('mortgage') };
  const replying = T.draft?.reply && g.phase === 'trade' && actor(g) === me && !T.missing.length;
  if (T.draft?.reply ? !replying : !open[T.mode]) T.mode = null;
  if (T.mode !== 'trade') T.draft = null;
  T.acts.hidden = !managing;
  const button = (mode, pic, label) => el(`button.btn.${mode}`, { type: 'button', disabled: !open[mode], ariaPressed: String(T.mode === mode), onclick: () => setMode(T.mode === mode ? null : mode) }, mark(pic), label);
  // The Build button also says how many houses and towers the bank has left for everyone.
  const build = button('build', 'house', t('build')), left = t('supplyLeft', { houses: g.houses, towers: g.towers });
  build.append(el('span.supply', { ariaHidden: 'true' }, ...['house', 'tower'].map(k => el(`span.${k}` + (g[k + 's'] ? '' : '.out'), {}, mark(k), String(g[k + 's'])))));
  build.title = left;
  build.ariaLabel = `${t('build')}. ${left}`;
  if (managing) T.acts.replaceChildren(button('trade', 'swap', t('trade')), build, button('sell', 'house', t('sell')), button('mortgage', 'fund', t('mortgage')));
}
const modeHint = T => (T.mode ? t({ trade: 'pickTrade', build: 'pickBuild', sell: 'pickSell', mortgage: 'pickMortgage' }[T.mode]) : '');
function drawStatus(T, g) {
  const [head, small] = T.draft ? [t('trade')] : T.said ?? ['', ''], hint = modeHint(T) || small, sig = head + '|' + hint;
  if (T.status.sig === sig) return;
  T.status.sig = sig;
  T.status.replaceChildren(el('b', {}, tinted(head)), hint ? el('small', {}, tinted(hint)) : '');
}

// ---- Movement and money -----------------------------------------------------------
const middle = node => { const r = node.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
function fly(node, from, to, ms = FLY_MS) {
  node.classList.add('flying');
  document.body.append(node);
  const at = ([x, y], size) => `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${size})`, mid = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 - 24];
  node.animate([{ transform: at(from, .6), opacity: 0 }, { transform: at(from, 1), opacity: 1, offset: .15 }, { transform: at(mid, 1.15), opacity: 1, offset: .55 }, { transform: at(to, 1), opacity: 1, offset: .95 }, { transform: at(to, .8), opacity: 0 }],
    { duration: ms, easing: 'cubic-bezier(.45, .1, .3, 1)', fill: 'both' }).finished.finally(() => node.remove());
}
function setCash(P, n) { P.shown = n; P.cash.textContent = money(n); }
function bump(P, by) {
  const b = el('span.bump' + (by < 0 ? '.minus' : ''), { ariaHidden: 'true' }, (by > 0 ? '+' : '\u2212') + money(Math.abs(by)));
  P.root.append(b);
  setTimeout(() => b.remove(), 1200);
}
// Plays what has just been paid: cash crosses the table and the totals follow.
function pay(T, g) {
  const quick = still(), sums = new Map(), add = (i, n) => i !== null && sums.set(i, (sums.get(i) ?? 0) + n);
  for (const [from, to, n] of g.now.moves) {
    if (!n) continue;
    if (!quick) fly(el('span.bill', {}, money(n)), middle(from === null ? T.mid : T.people[from].cash), middle(to === null ? T.mid : T.people[to].cash));
    add(from, -n);
    add(to, n);
  }
  for (const [i, n] of sums) T.after(quick || n < 0 ? 0 : FLY_MS, () => { setCash(T.people[i], state.game.seats[i].cash); if (n) bump(T.people[i], n); });
}
// What just changed on the lands. Mortgages: stripes sweep over the square or away from it, and the bank's
// stamp lands or lifts. Houses and towers drop in and bounce, or lift off. The cash crosses the table.
const LAND = [{ transform: 'scale(2.6) rotate(-18deg)', opacity: 0 }, { transform: 'scale(1) rotate(-8deg)', opacity: 1, offset: .35 }, { transform: 'scale(1) rotate(-8deg)', opacity: 1, offset: .75 }, { transform: 'scale(1) rotate(-8deg)', opacity: 0 }];
const LIFT = [{ transform: 'scale(1) rotate(-8deg)', opacity: 1 }, { transform: 'scale(1.15) rotate(0)', opacity: 1, offset: .3 }, { transform: 'scale(2.2) rotate(14deg)', opacity: 0 }];
const DROP = [{ transform: 'translateY(-130%) scale(1.3)', opacity: 0 }, { transform: 'translateY(0) scale(1.25, .8)', opacity: 1, offset: .35 }, { transform: 'translateY(-22%) scale(.95, 1.1)', opacity: 1, offset: .5 }, { transform: 'translateY(0) scale(1.1, .92)', opacity: 1, offset: .65 }, { transform: 'none', opacity: 1, offset: .8 }, { transform: 'scale(.4)', opacity: 0 }];
const RAISE = [{ transform: 'none', opacity: 1 }, { transform: 'scale(1.2, .8)', opacity: 1, offset: .25 }, { transform: 'translateY(-60%) scale(.95, 1.15)', opacity: 1, offset: .6 }, { transform: 'translateY(-150%) scale(.7)', opacity: 0 }];
function playLands(T, g) {
  const was = T.lands, now = T.lands = new Map(Object.entries(g.lands).map(([at, l]) => [Number(at), l]));
  if (!was) return;
  const sums = new Map(), quick = still();
  for (const [at, l] of now) {
    const old = was.get(at), sq = board(g)[at], square = T.squares[at], P = T.people[l.owner];
    if (!old || old.owner !== l.owner || (old.mortgaged === l.mortgaged && old.houses === l.houses)) continue;
    const loan = old.mortgaged !== l.mortgaged, more = l.houses - old.houses, n = loan ? (l.mortgaged ? loanOf(sq) : -clearCost(sq)) : more > 0 ? -more * sq.build : -more * sq.build / 2;
    sums.set(P, (sums.get(P) ?? 0) + n);
    if (quick) continue;
    const wait = more > 0 ? FLY_MS * .85 : 0; // a house drops in once its cash has arrived
    const show = (node, frames, ms) => { square.append(node); node.animate(frames, { duration: ms, delay: wait, easing: 'cubic-bezier(.3, .7, .2, 1)', fill: 'both' }).finished.finally(() => node.remove()); };
    if (loan) show(el('span.shade', { ariaHidden: 'true' }), l.mortgaged ? [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }] : [{ clipPath: 'inset(0)' }, { clipPath: 'inset(0 0 0 100%)' }], 600);
    show(el('span.stamp', { ariaHidden: 'true' }, mark(loan ? 'fund' : Math.max(l.houses, old.houses) === 5 ? 'tower' : 'house')), loan ? (l.mortgaged ? LAND : LIFT) : more > 0 ? DROP : RAISE, 900);
    if (more > 0) square.houses.lastChild?.animate([{ transform: 'scale(0)' }, { transform: 'scale(0)', offset: .6 }, { transform: 'scale(1.7)', offset: .8 }, { transform: 'none' }], { duration: 1000, delay: wait, fill: 'backwards' });
    [...P.lands.querySelectorAll('.mini')].find(m => m.about.at === at)?.animate([{ transform: 'rotateY(90deg) scale(1.3)' }, { transform: 'none' }], { duration: 450, easing: 'ease-out' });
    fly(el('span.bill', {}, money(Math.abs(n))), ...(n > 0 ? [middle(square), middle(P.cash)] : [middle(P.cash), middle(square)]));
  }
  for (const [P, n] of sums) bump(P, n);
}
// Tokens never cover houses. On wide screens they stand in the strip between the houses and the name, three
// in a row, and any more inside the board. On phones the squares have no names, so they have the whole square.
function tokenAt(at, k, n) {
  const { x, y, side } = spot(at), corner = at % 10 === 0, small = narrow.matches;
  const wide = corner || !small || n > 4 ? 3 : 2, row = Math.floor(k / wide), rows = Math.ceil(n / wide), inRow = Math.min(wide, n - row * wide);
  const gap = corner ? 3.4 : small ? 3.2 / (wide - 1) : inRow > 2 ? 2.2 : 3.6, along = (k % wide - (inRow - 1) / 2) * gap;
  // On a corner they stand above its name.
  if (corner) return { left: `${x + along}%`, top: `${y + row * 3.4 - (small ? (rows - 1) * 1.7 : 3.7)}%` };
  const inward = small ? (row - (rows - 1) / 2) * 4 - 1.4 : cornerSize() / 2 + (row ? 2.1 : -3.95);
  const [dx, dy] = { b: [along, -inward], t: [along, inward], l: [inward, along], r: [-inward, along] }[side];
  return { left: `${x + dx}%`, top: `${y + dy}%` };
}
narrow.addEventListener('change', () => { if (table && state.game) { fitNames(table); drawTokens(table, state.game); } });
function drawTokens(T, g, fresh) {
  const here = new Map();
  g.seats.forEach((s, i) => { if (!s.out) here.set(s.at, [...(here.get(s.at) ?? []), i]); });
  g.seats.forEach((s, i) => {
    const e = T.tokens[i], group = here.get(s.at) ?? [];
    e.hidden = !!s.out;
    e.classList.toggle('turn', g.turn === i && g.phase !== 'over');
    if (s.out) return;
    const end = tokenAt(s.at, group.indexOf(i), group.length);
    Object.assign(e.style, end);
    if (!fresh || g.phase !== 'moving' || g.now.who !== i || still()) return;
    const { from, n, t: kind } = g.now, hops = kind === 'arrest' ? [from, s.at] : Array.from({ length: Math.abs(n) + 1 }, (_, k) => (from + Math.sign(n) * k + 40) % 40);
    const steps = hops.map(at => tokenAt(at, 0, 1));
    steps[steps.length - 1] = end;
    e.animate(steps, { duration: walkMs(g.now) - 150, easing: kind === 'arrest' ? 'ease-in-out' : 'linear' });
  });
}
function drawDice(T, g, can) {
  const roll = g.phase === 'rolling', fresh = roll && T.rolled !== g.rolls;
  const shown = can || (g.dice && ['rolling', 'moving'].includes(g.phase));
  T.throw.hidden = !shown;
  T.throw.classList.toggle('pick', can);
  T.throw.disabled = !can;
  if (!g.dice) { T.dice.forEach((d, i) => setDie(d, [5, 2][i])); return; }
  if (fresh) {
    T.rolled = g.rolls;
    clearInterval(T.spin);
    const end = Date.now() + ROLL_MS - 200;
    const turn = () => {
      const over = Date.now() >= end || still();
      state.game?.dice?.forEach((n, i) => setDie(T.dice[i], over ? n : 1 + Math.floor(Math.random() * 6)));
      T.throw.classList.toggle('tumble', !over);
      if (over) clearInterval(T.spin);
    };
    T.spin = setInterval(turn, 80);
    turn();
  } else if (!roll) {
    clearInterval(T.spin);
    T.throw.classList.remove('tumble');
    g.dice.forEach((n, i) => setDie(T.dice[i], n));
  }
}

// ---- The middle of the board: what is happening and what to do ------------------------
// A border that drains until time is up.
function ring(node, left, ms) {
  const r = el('span.countdown', { ariaHidden: 'true' });
  r.innerHTML = '<svg><rect pathLength="1"/></svg>';
  r.style.setProperty('--ms', ms + 'ms');
  r.style.setProperty('--gone', left - ms + 'ms');
  node.append(r);
  return node;
}
function drawMid(T, g, myTurn) {
  const { missing } = T, me = T.mine, s = g.seats[g.turn], name = nameOf(s.id), who = myTurn ? t('yourTurn') : t('turnOf', { name }), sq = board(g)[s.at];
  const button = (label, onclick, cls = '', pic) => el('button.btn' + cls, { type: 'button', onclick }, pic ? mark(pic) : '', label);
  const say = (head, small = '') => { T.said = [head, small]; };
  const line = (from, to, n) => el('.payline', {}, from === null ? '' : face(g.seats[from].id), el('b', {}, money(n)), to === null ? '' : [mark('arrow'), face(g.seats[to].id)]);
  let show = [];
  T.mid.className = 'mid p-' + g.phase;
  if (missing.length) { say(t('waiting', { names: missing.map(nameOf).join(t('sep')) })); return T.prompt.replaceChildren(); }
  switch (g.phase) {
    case 'roll':
      if (s.jail) say(who, myTurn ? t('jailRoll') : t('inJail', { n: s.jail })); else say(g.doubles ? t('again') : who, myTurn ? t('tapRoll') : g.doubles ? name : '');
      if (myTurn && s.jail) show = [el('.row', {}, button(t('bail', { n: money(BAIL) }), () => act({ t: 'bail' })), s.passes.length ? button(t('usePass'), () => act({ t: 'pass' }), '', 'key') : '')];
      if (show.length) show[0].firstChild.disabled = s.cash < BAIL;
      break;
    case 'rolling': say(who, t('rolling')); break;
    case 'moving': say(g.now.t === 'arrest' ? t('toJail', { name }) : t('rolled', { n: total(g) }), g.now.t === 'arrest' ? '' : t('moving', { place: placeName(sq.k) })); break;
    case 'offer': {
      const poor = s.cash < sq.price, c = landCard(sq);
      c.classList.toggle('pick', myTurn && !poor);
      c.type = 'button';
      if (myTurn && !poor) { c.onclick = () => act({ t: 'buy' }); c.querySelector('.cost').textContent = t('buy', { n: money(sq.price) }); }
      else { c.onclick = () => look(s.at, c); c.about = { at: s.at, by: () => c, tapOnly: true }; }
      say(who, !myTurn ? t('theyOffer') : poor ? t('offerPoor', { n: money(sq.price - s.cash) }) : t('offer'));
      show = [c, myTurn ? button(t(g.sale === 'none' ? 'noBuy' : 'toAuction'), () => act({ t: 'leave' })) : ''];
      break;
    }
    case 'auction': {
      const { at, bid, by, outs } = g.auction, land = board(g)[at], mine = by === me, out = outs.includes(me) || g.seats[me].out, c = landCard(land), can = canBid(g, me);
      c.type = 'button';
      c.about = { at, by: () => c, tapOnly: true };
      c.onclick = () => look(at, c);
      say(t('auction'), by === null ? t('noBids') : mine ? t('leading') : t('topBid', { name: seatName(by) }));
      const box = el('.lot', {}, c, el('.high', {}, by === null ? el('b', {}, money(0)) : [face(g.seats[by].id), el('b', {}, money(bid))]));
      if (g.clock) ring(box, g.clock.left, g.clock.ms);
      const steps = can ? [10, 30, 50].filter(n => bid + n <= g.seats[me].cash) : [];
      if (can && !steps.length) steps.push(g.seats[me].cash - bid);
      show = [box, el('.bids', {}, can ? [...steps.map(n => button([el('b', {}, `+${n}`), el('small', {}, money(bid + n))], () => act({ t: 'bid', at, n: bid + n }), '.bid')), button(t('fold'), () => act({ t: 'fold', at }))] : el('small.muted', {}, mine ? '' : out ? t('folded') : t('cantBid')))];
      break;
    }
    case 'card': {
      const { deck, key } = g.now, { to } = CARDS[deck][key];
      say(who, '');
      show = [ring(el(`.drawn.c-${deck}`, {}, el('.deedhead', {}, mark(deck), el('b', {}, placeName(deck))), el('p', {}, t('cards')[deck][key].replace('{place}', to == null ? '' : placeName(board(g)[to].k)))), CARD_MS, CARD_MS)];
      break;
    }
    case 'pay': case 'traded': {
      const { t: kind, moves } = g.now, [from, to, n] = moves?.[0] ?? [null, null, 0];
      if (g.phase === 'traded' || kind === 'out') { say(''); break; } // drawNews shows it
      const many = moves.length > 1;
      say(kind === 'buy' ? t('bought', { name: seatName(from), place: placeName(board(g)[g.now.at].k) }) : kind === 'go' ? t('lap', { name: seatName(to) })
        : many ? t(moves[0][1] === moves[1][1] ? 'split' : 'splits', { name: seatName(moves[0][1] === moves[1][1] ? to : from) }) : from === null ? t('gets', { name: seatName(to) }) : t('paid', { from: seatName(from), to: seatName(to) }));
      show = [many ? line(moves[0][1] === moves[1][1] ? null : from, moves[0][1] === moves[1][1] ? to : null, moves.reduce((a, m) => a + m[2], 0)) : line(from, to, n)];
      break;
    }
    case 'debt': {
      const { from, to, n } = g.debts[0], mine = from === me;
      say(mine ? t('owe', { to: seatName(to) }) : t('theyOwe', { name: seatName(from), to: seatName(to) }), mine ? t('oweText') : t('theyRaise'));
      show = [line(from, to, n), mine ? button(t('giveUp'), giveUp, '.danger') : ''];
      break;
    }
    case 'trade': {
      const { from, to, give, get } = g.trade, mine = to === me;
      say(t('offerTo', { from: seatName(from), to: seatName(to) }), mine ? '' : t('waitAnswer', { name: seatName(to) }));
      const box = el('.offerbox', {}, tradeSide(from, give), tradeSide(to, get));
      if (g.clock) ring(box, g.clock.left, g.clock.ms);
      show = [box, mine ? el('.row.answers', {}, button(t('accept'), () => act({ t: 'accept' }), '.pass', 'check'), g.trade.replies < MAX_OFFERS ? button(t('change'), () => openDraft({ to: from, give: get, get: give }), '.counter', 'swap') : '', button(t('decline'), () => act({ t: 'decline' }), '.danger', 'cross'))
        : from === me ? button(t('takeBack'), () => act({ t: 'decline' })) : ''];
      break;
    }
    case 'end':
      say(who, t(myTurn ? 'endText2' : 'theyEnd'));
      if (myTurn) show = [button(t('endTurn'), () => act({ t: 'end' }), '.pass')];
      break;
    case 'over': say(t('wins', { name: seatName(g.winner) })); show = [button(t('result'), () => { T.hide = false; T.result.hidden = false; })];
  }
  T.prompt.replaceChildren(...show.filter(Boolean));
}
function giveUp() {
  dialog(el('h2', {}, t('giveUpSure')), el('p', {}, t('giveUpText')), close => el('.row', {},
    el('button.btn.primary.first', { onclick: close }, t('keepPlaying')), el('button.btn.danger', { onclick: () => { close(); act({ t: 'quit' }); } }, t('giveUp'))))
    .querySelector('.first').focus({ preventScroll: true });
}

// The host can end the wait. It cannot be closed: it goes away when everyone is back.
function askHost(T, missing) {
  clearTimeout(T.asking);
  if (!missing.length || state.you !== state.host) {
    T.ask?.remove();
    T.ask = null;
    return;
  }
  const show = () => {
    if (table !== T) return;
    T.ask?.remove();
    T.ask = el('.ask', { role: 'alertdialog', ariaLabel: t('waitTitle') }, el('h2', {}, t('waitTitle')),
      el('.missing', {}, missing.map(id => el('.waitfor', {}, face(id), el('span.pname', {}, nameOf(id))))), el('p.muted', {}, t('waitText')),
      el('button.btn.danger', { onclick: () => net.send({ t: 'lobby' }) }, t('backToRoom')));
    T.view.append(T.ask);
  };
  if (T.ask) show();
  else T.asking = setTimeout(show, 1500); // a quick reload should not flash it
}

function drawTable() {
  const g = state.game;
  if (table?.no !== g.no) table = buildTable(g);
  const T = table, first = T.step === null, moved = T.step !== state.step, over = g.phase === 'over', me = T.mine;
  T.step = state.step;
  T.missing = over ? [] : g.seats.filter(s => !s.out && !state.players.find(p => p.id === s.id)?.online).map(s => s.id);
  const active = actor(g), mine = !T.missing.length && active === me, myTurn = mine && g.turn === me;
  const managing = mine && ['roll', 'offer', 'end', 'debt'].includes(g.phase);
  T.debug.replaceChildren(debugTools() ?? '');
  drawActs(T, g, managing);

  T.squares.forEach((e, at) => {
    const l = g.lands[at];
    colored(e, l?.owner);
    e.classList.toggle('owned', !!l);
    e.classList.toggle('loan', !!l?.mortgaged);
    e.classList.toggle('pick', (managing || !!T.draft) && (T.mode ? canPick[T.mode](g, me, at) : g.phase === 'debt' && (canSell(g, me, at) || canMortgage(g, me, at))));
    e.classList.toggle('chosen', !!T.draft && [...T.draft.give.lands, ...T.draft.get.lands].includes(at));
    e.classList.toggle('here', !over && (g.phase === 'auction' ? g.auction.at === at : g.seats[g.turn].at === at && g.phase !== 'moving'));
    const n = l?.houses ?? 0;
    if (e.houses.n !== n) { e.houses.n = n; e.houses.replaceChildren(...(n === 5 ? [el('i.tower')] : Array.from({ length: n }, () => el('i')))); }
    e.ariaLabel = placeName(board(g)[at].k) + (l ? `, ${seatName(l.owner)}` : '') + (n ? `, ${t('houses')[n]}` : '');
  });
  T.people.forEach(P => {
    const s = g.seats[P.i];
    paintAvatar(P.avatar, nameOf(P.id), pictureOf(P.id), seedOf(P.id));
    paintAvatar(T.tokens[P.i], nameOf(P.id), pictureOf(P.id), seedOf(P.id));
    P.name.textContent = nameOf(P.id);
    // A purple box around whoever has to act: the player whose turn it is, or the one asked.
    P.root.classList.toggle('turn', !over && (active ?? g.turn) === P.i);
    P.root.classList.toggle('away', T.missing.includes(P.id));
    P.root.classList.toggle('isout', !!s.out);
    P.root.classList.toggle('folded', g.phase === 'auction' && g.auction.outs.includes(P.i));
    P.tags.replaceChildren(...[s.out ? el('small.muted', {}, t('isOut')) : '', s.jail ? el('span', { title: t('jailed') }, mark('jail')) : '', s.passes.length ? el('span', { title: t('jailPass') }, mark('key')) : ''].filter(Boolean));
    P.root.classList.toggle('pick', !!T.draft && !T.draft.reply && T.draft.to !== P.i && partners(g).includes(P.i));
    P.root.classList.toggle('chosen', T.draft?.to === P.i);
    const list = landsOf(g, P.i), sig = list.map(at => `${at}${g.lands[at].houses}${g.lands[at].mortgaged}`).join();
    if (P.sig !== sig || !P.lands.firstChild) {
      P.sig = sig;
      P.lands.ariaLabel = t('landsOf', { name: nameOf(P.id) });
      P.lands.replaceChildren(...holdings(P.i));
    }
  });
  if (first) {
    fit(T);
    // Where even that is too long, start at the board, which stands last on narrow screens.
    if (narrow.matches) { const page = root.classList.contains('barroom') ? T.view : root; page.scrollTop = page.scrollHeight; }
    // Letters that load late, or a mark beside a name, can change the height.
    T.sizes = new ResizeObserver(() => requestAnimationFrame(() => { if (table === T) fit(T); }));
    T.sizes.observe(T.people[0].root.parentNode);
  }
  const flowing = moved && !first && ['pay', 'traded'].includes(g.phase) && g.now.moves;
  if (flowing) {
    pay(T, g);
    const busy = new Set(g.now.moves.flat());
    T.people.forEach(P => { if (!busy.has(P.i)) setCash(P, g.seats[P.i].cash); });
  } else if (moved || first) T.people.forEach(P => setCash(P, g.seats[P.i].cash));
  drawTokens(T, g, moved && !first);
  drawDice(T, g, myTurn && g.phase === 'roll');
  if (moved || first || T.wasMissing !== T.missing.length) drawMid(T, g, myTurn);
  drawDraft(T, g);
  drawStatus(T, g);
  playLands(T, g);
  T.wasMissing = T.missing.length;
  drawInfo();
  drawNews(T, g);
  autoRoll(T, g, myTurn);
  askHost(T, T.missing);
  drawResult(T, g, over);
}

// The dice roll by themselves soon after a turn begins. Not in jail, where there is a choice to make, and the
// time only runs while the player isn't busy with something else.
const AUTO_MS = 800;
function autoRoll(T, g, myTurn) {
  clearInterval(T.auto);
  if (!myTurn || g.phase !== 'roll' || g.seats[g.turn].jail) return;
  let since = Date.now();
  T.auto = setInterval(() => {
    if (T.mode || T.draft || T.look || holding || pressed || document.querySelector('dialog[open], .swipetip, .menu')) since = Date.now();
    else if (Date.now() - since >= AUTO_MS) { clearInterval(T.auto); act({ t: 'roll' }); }
  }, 50);
}

// News for everyone, in a window that leaves by itself: a bankruptcy, a trade, or an offer that came to nothing.
const noDealText = ({ from, to, why }) => t({ no: 'noDeal', back: 'tookBack', late: 'lateDeal' }[why], { from: seatName(from), to: seatName(to) });
function drawNews(T, g) {
  const out = g.phase === 'pay' && g.now.t === 'out', step = !T.missing.length && (out || g.phase === 'traded') ? state.step : null;
  if (T.newsStep === step) return;
  T.newsStep = step;
  T.news?.remove();
  T.news = null;
  if (step === null) return;
  const { now } = g, close = ms => T.after(ms, () => T.news?.classList.add('gone'));
  if (out) {
    T.news = el('.news.broke', { role: 'status' }, el('.ruin', {}, face(g.seats[now.who].id), el('b.verdict', {}, t('isOut')), Array.from({ length: 9 }, (_, i) => {
      const bill = el('i.loose', { ariaHidden: 'true' }, '$');
      bill.style.cssText = `left: ${6 + i * 11}%; --turn: ${(i % 2 ? 1 : -1) * (40 + i * 17 % 60)}deg; animation-delay: ${i * 7 % 9 * 60}ms`;
      return bill;
    })), el('h2', {}, tinted(t('out', { name: seatName(now.who) }))), el('p.muted', {}, tinted(t('theyOwe', { name: seatName(now.who), to: seatName(now.to) })), ` (${money(now.n)})`));
    close(OUT_MS);
  } else if (now.t === 'noDeal') {
    T.news = el('.news', { role: 'status' }, el('.faces', {}, face(g.seats[now.from].id), mark('cross'), face(g.seats[now.to].id)), el('h2', {}, tinted(noDealText(now))));
  } else {
    const cards = [], half = (i, to, x) => el('.half', {}, el('.wperson', {}, face(g.seats[i].id), el('span.pname', {}, nameOf(g.seats[i].id))),
      x.cash ? el('b.sum', {}, money(x.cash)) : '', x.passes ? el('span.chip', {}, mark('key'), `${t('jailPass')} \u00d7${x.passes}`) : '',
      el('.hand' + (x.lands.length > 4 ? '.many' : ''), {}, x.lands.map(at => { const c = tradeCard(board(g)[at]); cards.push([c, to]); return c; })));
    T.news = el('.news.deal', { role: 'status' }, el('h2', {}, tinted(t('traded', { from: seatName(now.from), to: seatName(now.to) }))),
      el('.halves', {}, half(now.from, now.to, now.give), mark('swap'), half(now.to, now.from, now.get)));
    if (!still()) T.after(1000, () => cards.forEach(([c, to], k) => deliver(c, T.people[to].root, Math.min(k * 90, 500))));
    close(2100);
  }
  if (!narrow.matches) T.news.style.left = middle(T.board)[0] + 'px'; // beside the players, not over them
  T.view.append(T.news);
}
const tradeCard = sq => el(`.tcard.c-${sq.set}`, {}, el('span.band', {}, COLORS[sq.set] ? '' : mark(['station', 'sight'].includes(sq.t) ? sq.t : sq.k)), el('span.title', {}, placeName(sq.k)));
// A card leaves the window and shrinks into the box of its new owner.
function deliver(card, box, delay) {
  const r = card.getBoundingClientRect(), [x, y] = middle(box), dx = x - r.left - r.width / 2, dy = y - r.top - r.height / 2, copy = card.cloneNode(true);
  copy.classList.add('flying');
  copy.style.cssText = `left: ${r.left}px; top: ${r.top}px; width: ${r.width}px; height: ${r.height}px`;
  document.body.append(copy);
  card.style.visibility = 'hidden';
  copy.animate([{ transform: 'none' }, { transform: `translate(${dx * .15}px, ${dy * .15 - 26}px) scale(1.12)`, offset: .3 }, { transform: `translate(${dx}px, ${dy}px) scale(.35)`, opacity: 1, offset: .9 }, { transform: `translate(${dx}px, ${dy}px) scale(.2)`, opacity: 0 }],
    { duration: 750, delay, easing: 'cubic-bezier(.45, .1, .3, 1)', fill: 'both' }).finished.finally(() => {
    copy.remove();
    box.animate([{ transform: 'none' }, { transform: 'scale(1.04)' }, { transform: 'none' }], 260);
  });
}

function drawResult(T, g, over) {
  const seen = !!T.result; // only the first showing is animated
  T.result?.remove();
  T.result = null;
  if (!over) return;
  const host = state.you === state.host, enough = state.players.filter(p => p.online).length >= MIN_PLAYERS, w = g.seats[g.winner];
  const person = s => el('.wperson', {}, face(s.id), el('span.pname', {}, nameOf(s.id)));
  T.result = el('.veil' + (seen ? '.seen' : ''), { hidden: !!T.hide }, el('.result', { role: 'dialog', ariaLabel: t('result') },
    el('.won', {}, person(w), el('.estate', {}, el('b', {}, money(w.cash)), el('.lands', {}, holdings(g.winner)))),
    el('div', {}, el('h2', {}, w.id === state.you ? t('youWin') : t('wins', { name: nameOf(w.id) })), el('p.muted', {}, t('winText'))),
    el('.losers', {}, g.seats.filter(s => s !== w).sort((a, b) => b.out - a.out).map(person)),
    host ? el('.row', {}, el('button.btn.primary', { disabled: !enough, onclick: () => net.send({ t: 'start' }) }, t('playAgain')), el('button.btn', { onclick: () => net.send({ t: 'lobby' }) }, t('backToRoom')),
        state.debug && el('button.btn.withicon', { onclick: () => net.send({ t: 'log' }) }, icon(BUG), t('getLog')))
      : el('p.muted', {}, t('waitAgain')),
    el('.row', {}, el('button.link', { onclick: () => { T.hide = true; T.result.hidden = true; } }, t('seeBoard')), !host && el('button.link', { onclick: leave }, t('leave')))));
  T.view.append(T.result);
}

function render() {
  if (state.game?.seats.some(s => s.id === state.you)) return drawTable();
  if (dragging) return; // drawn once the slider is let go
  const at = document.activeElement?.matches?.('.range') && document.activeElement.ariaLabel;
  lobby();
  if (at) [...document.querySelectorAll('.range')].find(x => x.ariaLabel === at)?.focus({ preventScroll: true }); // arrow keys keep working
}

// Reloading mid-game drops you straight back into your seat.
keyReady.then(() => {
  if (store.get('name' + mySlot)) Object.assign(me, { name: cleanName(store.get('name' + mySlot)), avatar: store.get('avatar' + mySlot) });
  if (!me.name) saveMe({ ...me, name: randomName() }); // kept until they change it
  const link = codeFromLink();
  if (link && store.get('room' + mySlot) === link) enter(link, false);
  else home();
});
addEventListener('hashchange', () => { const c = codeFromLink(); if (c && c !== code) { net?.close(); net = state = null; home(); } });
