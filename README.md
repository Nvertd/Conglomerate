# Conglomerate

An online city trading board game for 2 to 6 friends or bots, made by Nvertd with Claude. Buy lands in
eight cities, build houses and towers, trade, and be the last player who is not bankrupt.

Play: https://nvertd.github.io/Conglomerate/

The host sets the starting balance, the cash for passing Go, what happens to unowned land (buy or
auction, auction only, no auction) and the board. **Cities only** has no chance or tax squares: their
eight squares become extra lands, so that every city is one unbroken row.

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
| `docs/strings.js` | All text, with the names of cities and lands |
| `docs/traits.js` | What makes a bot good or bad, and the five levels |
| `worker/bot.js` | How the bots choose their moves |
| `worker/index.js` | Cloudflare wrapper around `room.js` |
| `tools/simulate.js` | Bots against bots, to check the balance of the boards and the levels |

    npm install
    npm run dev      # play locally, one tab per player
    npm test
    npm run stamp    # after every change in docs/, sets the build tag

**Debug mode** (a switch when creating a room) records moves, connections and errors without names. The
host can save the log to `logs/` on the `debug-logs` branch.
