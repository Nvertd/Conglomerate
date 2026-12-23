// The English text, and the choice of language. The other languages are in lang/, one file each, and
// are loaded when needed. To add one, copy the `en` block to lang/, translate the values (the names of
// areas and lands too), and list it in LANGUAGES below and in stamp.js.
export const STRINGS = {
  en: {
    sep: ', ', money: '${n}', title: 'Conglomerate', tagline: 'Buy a whole city, one street at a time.', madeBy: 'Economy inspired by Monopoly, from Lizzie Magie\u2019s The Landlord\u2019s Game.\nmade by {maker} with {claude}',
    goFull: 'Full screen', exitFull: 'Exit full screen', swipeUp: 'Swipe up', swipeWhy: 'Hides the address bar',
    toLight: 'Switch to light mode', toDark: 'Switch to dark mode', language: 'Language',
    yourName: 'Your name', namePlaceholder: 'Name', nameRule: 'English letters and numbers, up to {n}', randomName: 'Random name', changePicture: 'Change picture', removePicture: 'Remove picture',
    createRoom: 'Create a room', roomCode: 'Room code', join: 'Join', joinRoom: 'Join room {code}', backTo: 'Back to room {code}',
    howTo: 'How to play', rulesShort: 'Rules', settings: 'Settings', save: 'Save', cancel: 'Cancel', close: 'Close', profile: 'Your profile', editProfile: 'Edit your profile',
    copyLink: 'Copy invite link', clickCopy: 'Click to copy link', copyCode: 'Copy room code', codeCopied: 'Room code copied', copied: 'Link copied', qrLabel: 'QR code that opens the invite link for room {code}',
    debug: 'Debug mode', debugWhat: 'What debug mode does', debugOn: 'Debug', getLog: 'Debug log',
    debugInfo: 'Records moves, connections, errors and each player\u2019s browser, without names. Nothing is sent until the host saves the log to GitHub, where it is public.',
    logIntro: 'Everything recorded in this room so far. It will be public once saved.', logAll: 'All', logLatest: 'Latest: {name}', logSave: 'Save to GitHub', logDownload: 'Download', logUpload: 'Open GitHub upload',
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
    traits: { sight: 'Area sense', guard: 'Caution', taste: 'Rough math', haggle: 'Bidding', deals: 'Trading', habit: 'Personality' },
    traitHints: { sight: 'Sees what a whole area is worth', guard: 'Sits on its cash', taste: 'Misjudges some areas', haggle: 'Bids high for what it wants', deals: 'Looks for trades', habit: 'Plays in its own style' }, removePlayer: 'Remove {name}',
    start: 'Start game', needPlayers: 'Invite a friend or add a bot to start.', waitHost: 'Waiting for {name} to start the game.',
    city: 'City', mode: 'Board', modes: { classic: 'Classic', full: 'Land only' }, modeHints: { classic: 'With chance, city fund and tax squares.', full: 'No chance or tax. More lands and landmarks take their place.' },
    sale: 'Unowned land', sales: { choose: 'Buy or auction', auction: 'Auction only', none: 'No auction' }, saleHints: { choose: 'Turn it down and everyone can bid.', auction: 'Every landing starts an auction.', none: 'Turn it down and it stays free.' },
    startCash: 'Starting balance', salary: 'Cash per lap', less: 'Less', more: 'More',

    yourTurn: 'Your turn', turnOf: '{name}\u2019s turn', tapRoll: 'Tap the dice to roll', again: 'Doubles! Roll again', rolling: 'Rolling\u2026', rolled: 'Rolled {n}', roll: 'Roll the dice',
    inJail: 'In jail, try {n} of 3', jailRoll: 'Roll doubles to get out', bail: 'Pay {n}', usePass: 'Use pass', jailPass: 'Jail pass', jailed: 'In jail',
    toJail: '{name} goes to jail', moving: 'Heading to {place}',
    offer: 'Tap the card to buy it', offerPoor: 'Raise {n} more to buy it', theyOffer: 'Deciding whether to buy', buy: 'Buy for {n}', toAuction: 'Auction', noBuy: 'Pass',
    auction: 'Auction', noBids: 'No bids yet', topBid: '{name} leads', bid: 'Bid {n}', fold: 'Out', folded: 'You are out', leading: 'You lead', cantBid: 'Not enough cash to bid',
    bought: '{name} bought {place}', paid: '{from} pays {to}', bank: 'the bank', gets: '{name} receives', lap: '{name} passed Go', split: '{name} collects', splits: '{name} pays everyone',
    owe: 'You owe {to}', theyOwe: '{name} owes {to}', oweText: 'Tap your lands to sell or mortgage, or trade.', theyRaise: 'Raising cash', giveUp: 'Go bankrupt', giveUpSure: 'Go bankrupt?', giveUpText: 'You lose everything and are out of this game.', out: '{name} is bankrupt', isOut: 'Bankrupt',
    endText2: 'Pass when you are done', endTurn: 'Pass', theyEnd: 'Finishing up',
    pickTrade: 'Tap lands, yours or theirs', pickPartner: 'Tap a player or their land', pickBuild: 'Tap a land to build. Hold it to see its card', pickSell: 'Tap a land to sell a house. Hold it to see its card', pickMortgage: 'Tap to mortgage or unmortgage. Hold to see the card',
    trade: 'Trade', youGive: 'You give', youGet: 'You get', send: 'Send offer', accept: 'Accept', decline: 'Decline', change: 'Counter', takeBack: 'Take back', offerTo: '{from} offers {to} a trade', waitAnswer: 'Waiting for {name}', traded: '{from} and {to} traded', noDeal: '{to} turned down {from}’s offer', tookBack: '{from} took the offer back', lateDeal: '{to} didn’t answer in time', cash: 'Cash', remove: 'Remove {what}',
    waiting: 'Waiting for {names} to rejoin', waitTitle: 'Waiting for players to rejoin', waitText: 'Play resumes when everyone is back.',
    youWin: 'You win', wins: '{name} wins', winText: 'Everyone else is bankrupt', playAgain: 'Play again', backToRoom: 'Back to room', seeBoard: 'See the board', result: 'Result', waitAgain: 'Waiting for the host to start again.', 

    landsOf: 'Lands of {name}', owned: 'owned', notOwned: 'not owned', owner: 'Owner', nobody: 'Nobody', price: 'Price', rent: 'Rent', fullCity: 'Whole area', houses: ['', '1 house', '2 houses', '3 houses', '4 houses', 'Tower'], houseCost: 'House or tower', mortgage: 'Mortgage', mortgaged: 'Mortgaged',
    build: 'Build', supplyLeft: 'Left in the bank: {houses} houses, {towers} towers', sell: 'Sell', buyHouse: 'Buy house', buyTower: 'Buy tower', sellHouse: 'Sell house', sellTower: 'Sell tower', sellAll: 'Sell all', clear: 'Unmortgage', needArea: 'Own all of {area} to build here.', nStations: ['', '1 station', '2 stations', '3 stations', '4 stations'], nUtilities: ['', '1 utility', '2 utilities', '3 utilities'], nSights: ['', '1 owned', '2 owned', '3 owned'], timesLands: '{n}\u00d7 lands', rentNow: 'Rent now', timesDice: '{n}\u00d7 dice',
    cities: { la: 'Los Angeles', taipei: 'Taipei', saopaulo: 'São Paulo', tokyo: 'Tokyo', london: 'London', moscow: 'Moscow', madrid: 'Madrid', delhi: 'New Delhi' }, utilities: 'Utilities',
    // Each city's areas by color, from the cheapest. A list starts with the area's own name, then its lands in the
    // order they stand on the board. The classic board skips some of them, see game.js.
    boards: {
      la: {
        brown: ['South LA', 'Watts Towers', 'Crenshaw', 'Leimert Park'],
        sky: ['The Valley', 'Reseda', 'Van Nuys', 'Sherman Oaks', 'Studio City'],
        pink: ['Eastside', 'Boyle Heights', 'Echo Park', 'Silver Lake'],
        orange: ['Downtown', 'Chinatown', 'Little Tokyo', 'Arts District', 'Grand Avenue'],
        red: ['Hollywood', 'Thai Town', 'Walk of Fame', 'Hollywood Bowl', 'Hollywood Sign'],
        yellow: ['Venice', 'Muscle Beach', 'Abbot Kinney', 'Venice Canals'],
        green: ['Westside', 'Sawtelle', 'Westwood', 'Brentwood'],
        blue: ['The Hills', 'Mulholland Drive', 'Bel Air'],
        station: ['Stations', 'Union Station', 'Metro Center', 'Hollywood and Vine', 'North Hollywood'],
        sight: ['Landmarks', 'Griffith Observatory', 'Getty Center', 'Santa Monica Pier'],
      },
      taipei: {
        brown: ['Wanhua', 'Huaxi Street', 'Longshan Temple', 'Ximending'],
        sky: ['Beitou', 'Guandu', 'Shipai', 'Xinbeitou', 'Thermal Valley'],
        pink: ['Shilin', 'Shilin Market', 'Palace Museum', 'Tianmu'],
        orange: ['Datong', 'Ningxia Market', 'Dihua Street', 'Confucius Temple', 'Dadaocheng'],
        red: ['Zhongshan', 'Linsen Road', 'Yuanshan', 'Grand Hotel', 'Dazhi'],
        yellow: ['Zhongzheng', 'Gongguan', 'Huashan', 'Liberty Square'],
        green: ['Da\u2019an', 'Shida', 'Yongkang Street', 'Dongqu'],
        blue: ['Xinyi', 'Elephant Mountain', 'Taipei 101'],
        station: ['Stations', 'Taipei Main Station', 'Wanhua Station', 'Songshan Station', 'Nangang Station'],
        sight: ['Landmarks', 'Taipei Zoo', 'Maokong Gondola', 'Taipei Dome'],
      },
      saopaulo: {
        brown: ['Zona Leste', 'Itaquera', 'Penha', 'Tatuapé'],
        sky: ['Centro', '25 de Março', 'República', 'Praça da Sé', 'Mercadão'],
        pink: ['Zona Norte', 'Tucuruvi', 'Santana', 'Cantareira'],
        orange: ['Vila Mariana', 'Saúde', 'Ana Rosa', 'Paraíso', 'Ibirapuera'],
        red: ['Pinheiros', 'Largo da Batata', 'Beco do Batman', 'Vila Madalena', 'Alto de Pinheiros'],
        yellow: ['Paulista', 'Rua Augusta', 'Trianon Park', 'MASP'],
        green: ['Itaim Bibi', 'Brooklin', 'Berrini', 'Faria Lima'],
        blue: ['Jardins', 'Oscar Freire', 'Jardim América'],
        station: ['Stations', 'Brás Station', 'Barra Funda', 'Luz Station', 'Júlio Prestes'],
        sight: ['Landmarks', 'Edifício Copan', 'Pinacoteca', 'Ipiranga Museum'],
      },
      tokyo: {
        brown: ['Katsushika', 'Kanamachi', 'Tateishi', 'Kameari'],
        sky: ['Taito', 'Yanaka', 'Ueno Park', 'Ameyoko', 'Asakusa'],
        pink: ['Sumida', 'Kinshicho', 'Ryogoku', 'Tokyo Skytree'],
        orange: ['Toshima', 'Otsuka', 'Zoshigaya', 'Sugamo', 'Ikebukuro'],
        red: ['Shinjuku', 'Shin-Okubo', 'Kagurazaka', 'Golden Gai', 'Kabukicho'],
        yellow: ['Shibuya', 'Ebisu', 'Harajuku', 'Shibuya Crossing'],
        green: ['Minato', 'Odaiba', 'Azabu-Juban', 'Aoyama'],
        blue: ['Chuo', 'Nihonbashi', 'Ginza'],
        station: ['Stations', 'Ueno Station', 'Shinagawa Station', 'Shinjuku Station', 'Tokyo Station'],
        sight: ['Landmarks', 'Tokyo Tower', 'Imperial Palace', 'Meiji Shrine'],
      },
      london: {
        brown: ['East End', 'Stepney', 'Mile End', 'Brick Lane'],
        sky: ['Camden', 'Kentish Town', 'Camden Market', 'Primrose Hill', 'Hampstead'],
        pink: ['Southwark', 'Bankside', 'Borough Market', 'The Shard'],
        orange: ['Islington', 'Highbury', 'Canonbury', 'Angel', 'Clerkenwell'],
        red: ['The City', 'Barbican', 'Fleet Street', 'Leadenhall Market', 'St Paul\u2019s'],
        yellow: ['West End', 'Soho', 'Leicester Square', 'Covent Garden'],
        green: ['Kensington', 'Earl\u2019s Court', 'Notting Hill', 'South Kensington'],
        blue: ['Mayfair', 'Savile Row', 'Grosvenor Square'],
        station: ['Stations', 'King\u2019s Cross', 'Paddington', 'Waterloo', 'Victoria'],
        sight: ['Landmarks', 'Tower Bridge', 'Big Ben', 'London Eye'],
      },
      moscow: {
        brown: ['Izmailovo', 'Flea Market', 'Royal Estate', 'Izmailovo Park'],
        sky: ['Ostankino', 'Botanical Garden', 'Space Museum', 'VDNKh', 'Ostankino Tower'],
        pink: ['Sparrow Hills', 'Mosfilm', 'State University', 'River Lookout'],
        orange: ['Zamoskvorechye', 'Paveletskaya', 'Ordynka', 'Pyatnitskaya', 'Tretyakov Gallery'],
        red: ['Khamovniki', 'Luzhniki', 'Devichye Pole', 'Zubovskaya', 'Ostozhenka'],
        yellow: ['Arbat', 'Sivtsev Vrazhek', 'New Arbat', 'Old Arbat'],
        green: ['Tverskoy', 'Petrovka', 'Neglinnaya', 'Bolshoi Theatre'],
        blue: ['Kitay-Gorod', 'GUM', 'Red Square'],
        station: ['Stations', 'Kazansky Station', 'Kiyevsky Station', 'Belorussky Station', 'Leningradsky Station'],
        sight: ['Landmarks', 'The Kremlin', 'Gorky Park', 'Moscow City'],
      },
      madrid: {
        brown: ['Vallecas', 'Entrevías', 'Palomeras', 'Portazgo'],
        sky: ['Carabanchel', 'Opañel', 'Puerta Bonita', 'San Isidro', 'Vista Alegre'],
        pink: ['Arganzuela', 'Delicias', 'Madrid Río', 'Matadero'],
        orange: ['Embajadores', 'El Rastro', 'Tirso de Molina', 'Lavapiés', 'Reina Sofía'],
        red: ['Malasaña', 'San Ildefonso', 'Conde Duque', 'Fuencarral', 'Dos de Mayo'],
        yellow: ['Chamberí', 'Ríos Rosas', 'Olavide', 'Almagro'],
        green: ['Centro', 'Plaza Mayor', 'Royal Palace', 'Puerta del Sol'],
        blue: ['Salamanca', 'Goya', 'Serrano'],
        station: ['Stations', 'Atocha', 'Nuevos Ministerios', 'Príncipe Pío', 'Chamartín'],
        sight: ['Landmarks', 'Retiro Park', 'Prado Museum', 'Temple of Debod'],
      },
      delhi: {
        brown: ['Old Delhi', 'Khari Baoli', 'Chawri Bazaar', 'Chandni Chowk'],
        sky: ['Karol Bagh', 'Dev Nagar', 'Pusa Road', 'Gaffar Market', 'Ajmal Khan Road'],
        pink: ['Nizamuddin', 'Nizamuddin Dargah', 'Sunder Nursery', 'Humayun\u2019s Tomb'],
        orange: ['Mehrauli', 'Zafar Mahal', 'Jahaz Mahal', 'Iron Pillar', 'Qutub Minar'],
        red: ['South Delhi', 'Saket', 'Lajpat Nagar', 'Hauz Khas', 'Greater Kailash'],
        yellow: ['Chanakyapuri', 'Rail Museum', 'Nehru Park', 'Shanti Path'],
        green: ['Connaught Place', 'Palika Bazaar', 'Barakhamba Road', 'Janpath'],
        blue: ['Lutyens\u2019 Delhi', 'Khan Market', 'India Gate'],
        station: ['Stations', 'Old Delhi Station', 'New Delhi Station', 'Hazrat Nizamuddin', 'Anand Vihar'],
        sight: ['Landmarks', 'Lotus Temple', 'Akshardham', 'Purana Qila'],
      },
    },
    places: {
      power: 'Power Grid', water: 'Water Supply', net: 'Internet',
      go: 'Go', jail: 'Jail', parking: 'Free Parking', arrest: 'Go to Jail', chance: 'Chance', fund: 'City Fund', incomeTax: 'Income Tax', luxuryTax: 'Luxury Tax',
    },
    about: { go: 'Collect {n} every time you pass.', jail: 'Just visiting, unless you were sent here.', parking: 'Nothing happens here.', arrest: 'Straight to jail, without passing Go.', chance: 'Draw a chance card.', fund: 'Draw a city fund card.', tax: 'Pay {n} to the bank.' },
    cards: {
      chance: {
        top: 'A client wants to meet at {place}. Go there.', go: 'Head office calls. Go straight to Go.', red: 'Night market tonight. Go to {place}.', pink: 'You left your coat at {place}. Go and get it.', fly: 'Your train leaves from {place}. Go there.',
        plane1: 'Catch the next train. Go to the nearest station and pay double rent if it has an owner.', plane2: 'Your connection is leaving. Go to the nearest station and pay double rent if it has an owner.', util: 'The lights are out. Go to the nearest utility and pay its owner 10 times your roll.',
        dividend: 'Your shares pay out. Collect $50.', pass: 'A good lawyer owes you one. Keep this card to leave jail for free.', back: 'You forgot your phone. Go back 3 squares.', arrest: 'Creative accounting. Go to jail.',
        repairs: 'Storm damage. Pay $25 for each house and $100 for each tower.', speeding: 'Caught on a speed camera. Pay $15.', chair: 'You lost a bet at the company dinner. Pay each player $50.', loan: 'An old investment comes good. Collect $150.',
      },
      fund: {
        go: 'The city clears the road for you. Go straight to Go.', error: 'The city overcharged you for years. Collect $200.', doctor: 'Dentist bill. Pay $50.', stock: 'You sell some old furniture. Collect $50.', pass: 'The mayor likes you. Keep this card to leave jail for free.', arrest: 'Parking fines, all 312 of them. Go to jail.',
        holiday: 'Your holiday savings are ready. Collect $100.', refund: 'Tax refund. Collect $20.', birthday: 'It is your birthday. Every player gives you $10.', insurance: 'An insurance claim goes through. Collect $100.', hospital: 'Broken arm. Pay $100.',
        school: 'Night classes. Pay $50.', advice: 'You give a talk at city hall. Collect $25.', streets: 'New pavement. Pay $40 for each house and $115 for each tower.', contest: 'Second place in a karaoke contest. Collect $10.', inherit: 'A distant aunt remembered you. Collect $100.',
      },
    },
    changeLog: 'Change log',
    changes: {
      '2026-12-23': ['Trades and bankruptcies play out for everyone', 'The dice roll by themselves', 'Small screens: hold a player to see their lands', 'More room on iPhones: swipe up to hide the address bar', 'Full screen button', 'Bots spend their money more wisely', 'Seven languages', 'Player icons no longer cover houses', 'Own price and rent for every street'],
      '2026-12-22': ['Land only board with landmarks', 'Build, sell and mortgage on the board', 'Trades by tapping lands', 'Eight city boards', 'First version'],
    },
    rules: [
      ['Goal', 'Be the last player who is not bankrupt.'],
      ['Your turn', 'Tap the dice, or they roll by themselves after a moment. Doubles give another roll, but the third in a row sends you to jail. You collect cash every time you pass Go. Your turn ends when you press Pass.'],
      ['Land', 'Buy a free land when you stop on it, or bid for it in an auction. The host chooses which. Stop on someone else\u2019s land and you pay rent.'],
      ['Areas', 'Each color is an area of the city. Own all of it to double the empty rent and to build houses, evenly across its lands. After four houses comes a tower.'],
      ['Stations and utilities', 'Stations charge more for each one you own. A utility charges 4 times the dice, 10 times if you own two, and 16 times with three.'],
      ['Landmarks', 'Only on the Land only board. A landmark charges $5 for every land its owner has, $10 with two landmarks and $15 with all three.'],
      ['Build and mortgage', 'On your turn, before or after you roll, press Build, Sell or Mortgage, then tap yellow lands. The card of a land has the same buttons. Houses sell for half. Mortgaged land earns no rent, and paying it off costs 10% more.'],
      ['Trade', 'On your turn, tap Trade, then the lands to swap, yours and theirs. Add cash if you like.'],
      ['Jail', 'Roll doubles, pay $50 or use a pass. After three tries you pay and move on.'],
      ['Debt', 'If you can\u2019t pay, sell, mortgage or trade. If that isn\u2019t enough you are bankrupt, and whoever you owe gets it all.'],
    ],
  },
};
// One official language for each of the eight cities.
export const LANGUAGES = { en: 'English', 'zh-Hant': '繁體中文', ja: '日本語', 'pt-BR': 'Português', ru: 'Русский', es: 'Español', hi: 'हिन्दी' };
const KEY = 'conglomerate:lang';
// Which of our languages suits a browser language such as en-GB.
export const matchLanguage = tag => Object.keys(LANGUAGES).find(l => l.split('-')[0] === tag.toLowerCase().split('-')[0]) ?? null;
export const loadLanguage = async tag => { STRINGS[tag] ??= (await import(`./lang/${tag}.js`)).default; };
let current = 'en';
export const language = () => current;
// Returns false, and changes nothing, when the language can't be loaded.
export async function setLanguage(tag, keep = true) {
  try { await loadLanguage(tag); } catch { return false; }
  current = tag;
  if (globalThis.document) document.documentElement.lang = tag;
  if (keep) try { localStorage.setItem(KEY, tag); } catch {}
  return true;
}
let saved;
try { saved = globalThis.localStorage?.getItem(KEY); } catch {}
// The player's own choice first, then the device's languages in order.
await setLanguage(Object.hasOwn(LANGUAGES, saved ?? '') ? saved : (globalThis.navigator?.languages ?? []).map(matchLanguage).find(Boolean) ?? 'en', false);

export const t = (key, vars = {}) => {
  const s = STRINGS[current][key] ?? STRINGS.en[key] ?? key;
  return typeof s === 'string' ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
};
// Every amount of money on the page is written here.
export const money = n => t('money', { n: n.toLocaleString('en-US') });
