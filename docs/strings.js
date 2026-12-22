// All text lives here, one block per language. To add a language, copy the `en`
// block, translate the values (the names of cities and lands too), and list it in LANGUAGES and
// matchLanguage below. The language button appears by itself once there is more than one.
export const STRINGS = {
  en: {
    sep: ', ', money: '${n}', title: 'Conglomerate', tagline: 'Buy the world, one city at a time.', madeBy: 'Economy inspired by Monopoly, from Lizzie Magie\u2019s The Landlord\u2019s Game.\nmade by {maker} with {claude}',
    toLight: 'Switch to light mode', toDark: 'Switch to dark mode', language: 'Language',
    yourName: 'Your name', namePlaceholder: 'Name', nameRule: 'English letters and numbers, up to {n}', randomName: 'Random name', changePicture: 'Change picture', removePicture: 'Remove picture',
    createRoom: 'Create a room', roomCode: 'Room code', join: 'Join', joinRoom: 'Join room {code}', backTo: 'Back to room {code}',
    howTo: 'How to play', rulesShort: 'Rules', settings: 'Settings', save: 'Save', cancel: 'Cancel', close: 'Close', profile: 'Your profile', editProfile: 'Edit your profile',
    copyLink: 'Copy invite link', clickCopy: 'Click to copy link', copyCode: 'Copy room code', codeCopied: 'Room code copied', copied: 'Link copied', qrLabel: 'QR code that opens the invite link for room {code}',
    debug: 'Debug mode', debugWhat: 'What debug mode does', debugOn: 'Debug', getLog: 'Debug log',
    debugInfo: 'Records moves, connections, errors and each player\u2019s browser, without names. Nothing is sent until the host saves the log to GitHub, where it is public.',
    logIntro: 'Everything recorded in this room so far. It will be public once saved.', logSave: 'Save to GitHub', logDownload: 'Download', logUpload: 'Open GitHub upload',
    logLong: 'This log is too long to hand over directly. Download it, then drop the file on the GitHub upload page.',
    endGame: 'End game', endSure: 'End this game for everyone?', endText: 'Everyone goes back to the room, and this game is lost.', keepPlaying: 'Keep playing',
    notice_ended: '{name} ended the game', notice_back: '{name} brought everyone back to the room',
    allGames: 'All games', leave: 'Leave', stay: 'Stay', leaveSure: 'Leave this room?', leaveText: 'You can come back from the home page for 10 minutes.', leaveLast: 'Nobody else is here, so you will need the room code to come back.',
    connecting: 'Connecting to the room\u2026', reconnecting: 'Connection lost. Reconnecting\u2026', stepServer: 'Reach the game server', stepJoin: 'Join the room',
    attempt: 'Attempt {n}', slow: 'This is taking longer than usual.', whyServer: 'Your browser can\u2019t reach the game server. Check your connection, or try another network.', whyRoom: 'The server answered, but the room didn\u2019t. Try reloading the page.',
    details: 'Connection details', connInfo: 'Connection info', connIntro: 'What this browser saw while connecting. If someone is stuck, send this and their report.',
    copyReport: 'Copy report', sendReport: 'Send to GitHub', reportCopied: 'Report copied', reportNote: 'No names or network addresses are included. Sending needs a GitHub account, and the report will be public.',
    err_removed: 'The host removed you from the room.', err_bad: 'Could not join. Reload and try again.', err_picture: 'That file could not be read as a picture. Try a JPG or PNG.', err_code: 'Room codes have 5 letters or numbers.',
    err_missing: 'There is no open room with that code. Check it with your host.', err_playing: 'That room is in the middle of a game. Ask the host to return to the room, then join.', err_full: 'That room already has 6 players.',

    goesFirst: 'Who goes first', random: 'Random', host: 'Host', offline: 'Offline', openSeat: 'Open seat', addBot: 'Add a bot', bot: 'Bot', botLevel: 'Bot difficulty', levelOf: '{n} of 5', custom: 'Custom', advanced: 'Advanced',
    traits: { sight: 'City sense', guard: 'Caution', taste: 'Rough math', haggle: 'Bidding', deals: 'Trading', habit: 'Personality' },
    traitHints: { sight: 'Sees what a whole city is worth', guard: 'Sits on its cash', taste: 'Misjudges some cities', haggle: 'Bids high for what it wants', deals: 'Looks for trades', habit: 'Plays in its own style' }, removePlayer: 'Remove {name}',
    start: 'Start game', needPlayers: 'Invite a friend or add a bot to start.', waitHost: 'Waiting for {name} to start the game.',
    mode: 'Board', modes: { classic: 'Classic', cities: 'Cities only' }, modeHints: { classic: 'With chance, city fund and tax squares.', cities: 'No chance or tax. Eight extra lands take their place.' },
    sale: 'Unowned land', sales: { choose: 'Buy or auction', auction: 'Auction only', none: 'No auction' }, saleHints: { choose: 'Turn it down and everyone can bid.', auction: 'Every landing starts an auction.', none: 'Turn it down and it stays free.' },
    startCash: 'Starting balance', salary: 'Cash per lap', less: 'Less', more: 'More',

    yourTurn: 'Your turn', turnOf: '{name}\u2019s turn', tapRoll: 'Tap the dice to roll', again: 'Doubles! Roll again', rolling: 'Rolling\u2026', rolled: 'Rolled {n}', roll: 'Roll the dice',
    inJail: 'In jail, try {n} of 3', jailRoll: 'Roll doubles to get out', bail: 'Pay {n}', usePass: 'Use pass', jailPass: 'Jail pass', jailed: 'In jail',
    toJail: '{name} goes to jail', moving: 'Heading to {place}',
    offer: 'Tap the card to buy it', offerPoor: 'Raise {n} more to buy it', theyOffer: 'Deciding whether to buy', buy: 'Buy for {n}', toAuction: 'Auction', noBuy: 'Pass',
    auction: 'Auction', noBids: 'No bids yet', topBid: '{name} leads', bid: 'Bid {n}', fold: 'Out', folded: 'You are out', leading: 'You lead', cantBid: 'Not enough cash to bid',
    bought: '{name} bought {place}', paid: '{from} pays {to}', bank: 'the bank', gets: '{name} receives', lap: '{name} passed Go', split: '{name} collects', splits: '{name} pays everyone',
    owe: 'You owe {to}', theyOwe: '{name} owes {to}', oweText: 'Tap your lands to sell or mortgage, or trade.', theyRaise: 'Raising cash', giveUp: 'Go bankrupt', giveUpSure: 'Go bankrupt?', giveUpText: 'You lose everything and are out of this game.', out: '{name} is bankrupt', isOut: 'Bankrupt',
    endText2: 'You can build on yellow lands', endTurn: 'End turn', theyEnd: 'Building',
    trade: 'Trade', tradeWith: 'Trade with {name}', youGive: 'You give', youGet: 'You get', gives: '{name} gives', send: 'Send offer', bothSides: 'Each side has to give something.', nothing: 'Nothing to trade', accept: 'Accept', decline: 'Decline', change: 'Change', takeBack: 'Take back', offerTo: '{from} offers {to} a trade', waitAnswer: 'Waiting for {name}', traded: '{from} and {to} traded', cash: 'Cash',
    waiting: 'Waiting for {names} to rejoin', waitTitle: 'Waiting for players to rejoin', waitText: 'Play resumes when everyone is back.',
    youWin: 'You win', wins: '{name} wins', winText: 'Everyone else is bankrupt', playAgain: 'Play again', backToRoom: 'Back to room', seeBoard: 'See the board', result: 'Result', waitAgain: 'Waiting for the host to start again.', worth: 'Worth {n}',

    lands: 'Lands', landsOf: 'Lands of {name}', noLands: 'No lands yet', owner: 'Owner', nobody: 'Nobody', price: 'Price', rent: 'Rent', fullCity: 'Whole city', houses: ['', '1 house', '2 houses', '3 houses', '4 houses', 'Tower'], houseCost: 'House or tower', mortgage: 'Mortgage', mortgaged: 'Mortgaged',
    build: 'Build', sell: 'Sell', sellAll: 'Sell all', clear: 'Pay off', nAirports: ['', '1 airport', '2 airports', '3 airports', '4 airports'], nUtilities: ['', '1 utility', '2 utilities'], timesDice: '{n}\u00d7 dice',
    cities: { delhi: 'New Delhi', saopaulo: 'S\u00e3o Paulo', moscow: 'Moscow', madrid: 'Madrid', taipei: 'Taipei', la: 'Los Angeles', tokyo: 'Tokyo', london: 'London', airport: 'Airports', utility: 'Utilities' },
    places: {
      chandni: 'Chandni Chowk', hauz: 'Hauz Khas', connaught: 'Connaught Place', khan: 'Khan Market',
      liberdade: 'Liberdade', pinheiros: 'Pinheiros', madalena: 'Vila Madalena', paulista: 'Avenida Paulista',
      arbat: 'Arbat Street', gorky: 'Gorky Park', tverskaya: 'Tverskaya',
      malasana: 'Malasa\u00f1a', latina: 'La Latina', granvia: 'Gran V\u00eda', salamanca: 'Salamanca',
      ximending: 'Ximending', dihua: 'Dihua Street', daan: 'Da\u2019an', xinyi: 'Xinyi',
      venice: 'Venice Beach', hollywood: 'Hollywood', beverly: 'Beverly Hills',
      asakusa: 'Asakusa', shibuya: 'Shibuya', akihabara: 'Akihabara', ginza: 'Ginza',
      notting: 'Notting Hill', covent: 'Covent Garden', chelsea: 'Chelsea', knightsbridge: 'Knightsbridge',
      north: 'North Airport', east: 'East Airport', south: 'South Airport', west: 'West Airport', power: 'Power Grid', water: 'Water Supply',
      go: 'Go', jail: 'Jail', parking: 'Free Parking', arrest: 'Go to Jail', chance: 'Chance', fund: 'City Fund', incomeTax: 'Income Tax', luxuryTax: 'Luxury Tax',
    },
    about: { go: 'Collect {n} every time you pass.', jail: 'Just visiting, unless you were sent here.', parking: 'Nothing happens here.', arrest: 'Straight to jail, without passing Go.', chance: 'Draw a chance card.', fund: 'Draw a city fund card.', tax: 'Pay {n} to the bank.' },
    cards: {
      chance: {
        top: 'A client wants to meet at {place}. Go there.', go: 'Head office calls. Go straight to Go.', taipei: 'Night market tonight. Go to {place}.', moscow: 'You left your coat at {place}. Go and get it.', fly: 'Your flight leaves from {place}. Go there.',
        plane1: 'Catch the next flight. Go to the nearest airport and pay double rent if it has an owner.', plane2: 'Your connection is boarding. Go to the nearest airport and pay double rent if it has an owner.', util: 'The lights are out. Go to the nearest utility and pay its owner 10 times your roll.',
        dividend: 'Your shares pay out. Collect $50.', pass: 'A good lawyer owes you one. Keep this card to leave jail for free.', back: 'You forgot your phone. Go back 3 squares.', arrest: 'Creative accounting. Go to jail.',
        repairs: 'Storm damage. Pay $25 for each house and $100 for each tower.', speeding: 'Caught on a speed camera. Pay $15.', chair: 'You lost a bet at the company dinner. Pay each player $50.', loan: 'An old investment comes good. Collect $150.',
      },
      fund: {
        go: 'The city clears the road for you. Go straight to Go.', error: 'The city overcharged you for years. Collect $200.', doctor: 'Dentist bill. Pay $50.', stock: 'You sell some old furniture. Collect $50.', pass: 'The mayor likes you. Keep this card to leave jail for free.', arrest: 'Parking fines, all 312 of them. Go to jail.',
        holiday: 'Your holiday savings are ready. Collect $100.', refund: 'Tax refund. Collect $20.', birthday: 'It is your birthday. Every player gives you $10.', insurance: 'An insurance claim goes through. Collect $100.', hospital: 'Broken arm. Pay $100.',
        school: 'Night classes. Pay $50.', advice: 'You give a talk at city hall. Collect $25.', streets: 'New pavement. Pay $40 for each house and $115 for each tower.', contest: 'Second place in a karaoke contest. Collect $10.', inherit: 'A distant aunt remembered you. Collect $100.',
      },
    },
    rules: [
      ['Goal', 'Be the last player who is not bankrupt.'],
      ['Your turn', 'Tap the dice and move. Doubles give another roll, but the third in a row sends you to jail. You collect cash every time you pass Go.'],
      ['Land', 'Buy a free land when you stop on it, or bid for it in an auction. The host chooses which. Stop on someone else\u2019s land and you pay rent.'],
      ['Cities', 'Each color is a city. Own all of it to double the empty rent and to build houses, evenly across its lands. After four houses comes a tower.'],
      ['Airports and utilities', 'Airports charge more for each one you own. A utility charges 4 times the dice, or 10 times with both.'],
      ['Build and mortgage', 'Before you roll, tap your lands to build, sell or mortgage them. Mortgaged land earns no rent, and paying it off costs 10% more.'],
      ['Trade', 'On your turn, tap the arrows beside a player to swap land and cash.'],
      ['Jail', 'Roll doubles, pay $50 or use a pass. After three tries you pay and move on.'],
      ['Debt', 'If you can\u2019t pay, sell, mortgage or trade. If that isn\u2019t enough you are bankrupt, and whoever you owe gets it all.'],
    ],
  },
};
export const LANGUAGES = { en: 'English' };
const KEY = 'conglomerate:lang';
// Which of our languages suits a browser language such as en-GB.
export const matchLanguage = tag => (/^en\b/i.test(tag) ? 'en' : null);
let current = 'en';
export const language = () => current;
export function setLanguage(tag, keep = true) {
  if (!Object.hasOwn(STRINGS, tag)) return;
  current = tag;
  if (globalThis.document) document.documentElement.lang = tag;
  if (keep) try { localStorage.setItem(KEY, tag); } catch {}
}
let saved;
try { saved = globalThis.localStorage?.getItem(KEY); } catch {}
// The player's own choice first, then the device's languages in order.
setLanguage(Object.hasOwn(STRINGS, saved ?? '') ? saved : (globalThis.navigator?.languages ?? []).map(matchLanguage).find(Boolean) ?? 'en', false);

export const t = (key, vars = {}) => {
  const s = STRINGS[current][key] ?? STRINGS.en[key] ?? key;
  return typeof s === 'string' ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
};
// Every amount of money on the page is written here.
export const money = n => t('money', { n: n.toLocaleString('en-US') });
