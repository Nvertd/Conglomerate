# Conglomerate

An online city trading board game for 2 to 6 friends or bots, made by Nvertd with Claude. Pick one of
eight cities, buy its lands, build houses and towers, trade, and be the last player who is not bankrupt.

Play: https://nvertd.github.io/Conglomerate/

The host sets the starting balance, the cash for passing Go, what happens to unowned land (buy or
auction, auction only, no auction) and the board. **Land only** has no chance or tax squares: their
eight squares become four more lands, a third utility and three landmarks. The city changes the names, not the prices.

## Credit

The economy follows **Monopoly**, which grew out of **Lizzie Magie**'s *The Landlord's Game* (1904).
Conglomerate is an unofficial, independent game with its own name, places, cards, artwork, wording and
code. It is not affiliated with or endorsed by Hasbro.

## How it is built

The page in `docs/` is served by GitHub Pages as it is, with no build step. A Cloudflare Worker with one
Durable Object per room rolls the dice and checks every move.

| File | What it does |
|---|---|
| `docs/game.js` | Rules, both boards, prices, rents and cards |
| `docs/room.js` | The referee: players, turns, timing |
| `docs/net.js` | Connection to the server |
| `docs/app.js`, `docs/style.css`, `docs/icons.js` | Interface and drawings |
| `docs/tips.js` | Labels that show at once on hover, for anything with a title |
| `docs/debuglog.js` | Debug mode's log entries and the files made from them |
| `docs/addressbar.js` | Keeps the address bar small on iPhones while playing |
| `docs/strings.js` | English text and the choice of language |
| `docs/changes.js` | The change log behind the icon beside the build number: add what players would notice, with build `'new'` |
| `docs/lang/` | The other languages, one file each, loaded when needed |
| `docs/traits.js` | What makes a bot good or bad, and the five levels |
| `worker/bot.js` | How the bots choose their moves |
| `worker/index.js` | Cloudflare wrapper around `room.js` |
| `tools/simulate.js` | Bots against bots, to check the balance of the boards and the levels |

    npm install
    npm run dev      # play locally, one tab per player
    npm test
    npm run stamp    # after every change in docs/, sets the build tag, also of 'new' change log entries

**Debug mode** (a switch when creating a room) records moves, connections and errors without names.
The host opens **Debug log** in the room, at the table or on the win screen. A new entry begins after a game
ends or a player leaves the room. The host picks one or more and downloads them, or saves them to `logs/` on
the `debug-logs` branch.
