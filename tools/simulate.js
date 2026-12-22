// Plays bots against each other, to check the levels and the balance of the two boards.
//   node tools/simulate.js balance [games] [players]    node tools/simulate.js levels [games] [1-2]
import * as G from '../docs/game.js';
import { think, newMind, STYLES } from '../worker/bot.js';
import { LEVELS } from '../docs/traits.js';

const names = Object.keys(STYLES), pick = list => list[Math.floor(Math.random() * list.length)];
export function play(levels, options = {}, watch = () => {}, limit = 400) {
  const g = G.newGame(levels.map((_, i) => 'p' + i), { first: Math.floor(Math.random() * levels.length), ...options }), minds = levels.map(() => newMind(pick(names)));
  for (let steps = 0; g.phase !== 'over' && g.round < limit; steps++) {
    if (steps > 200000) throw new Error('stuck in ' + g.phase);
    watch(g);
    if (['rolling', 'moving', 'card', 'pay', 'traded'].includes(g.phase)) { G.advance(g); continue; }
    if (g.phase === 'auction') {
      const moves = levels.flatMap((l, i) => { const x = think(g, i, LEVELS[l], minds[i]); return x ? [[i, x]] : []; }).sort((a, b) => a[1].ms - b[1].ms);
      if (moves.length) { if (!G.act(g, moves[0][0], moves[0][1].move)) throw new Error('refused ' + JSON.stringify(moves[0])); } else G.advance(g);
      continue;
    }
    const i = G.actor(g), x = think(g, i, LEVELS[levels[i]], minds[i]);
    if (!x || !G.act(g, i, x.move)) throw new Error(`refused ${g.phase} ${JSON.stringify(x)}`);
  }
  return g;
}

if (process.argv[2] === 'balance') {
  const N = Number(process.argv[3] ?? 300), P = Number(process.argv[4] ?? 4);
  for (const mode of G.MODES) for (const sale of process.argv[5]?.split(',') ?? ['choose']) {
    const stat = Object.fromEntries(G.SETS.map(s => [s, { land: 0, rent: 0, full: 0, won: 0 }]));
    let rolls = 0, rounds = [], open = 0, trades = 0;
    for (let n = 0; n < N; n++) {
      const full = {};
      let last = -1, phase = '';
      const g = play(Array(P).fill(5), { mode, sale }, g => {
        for (const s of G.SETS) for (let i = 0; i < P; i++) if (G.ownsSet(g, i, s)) (full[s] ??= new Set()).add(i);
        if (g.phase === 'moving' && phase !== 'moving') { rolls++; const sq = G.board(g)[g.now.to]; if (sq.set) stat[sq.set].land++; }
        if (g.phase === 'pay' && g.now.t === 'rent' && phase !== 'pay') { const sq = G.board(g)[g.now.at]; stat[sq.set].rent += g.now.moves[0]?.[2] ?? 0; }
        if (g.phase === 'traded' && phase !== 'traded') trades++;
        phase = g.phase;
      });
      if (g.phase !== 'over') open++; else { rounds.push(g.round); for (const s in full) { stat[s].full += full[s].size; if (full[s].has(g.winner)) stat[s].won++; } }
    }
    rounds.sort((a, b) => a - b);
    console.log(`\n${mode} ${sale}: rounds median ${rounds[rounds.length >> 1]}, 90% ${rounds[Math.floor(rounds.length * .9)]}, unfinished ${open}/${N}, trades per game ${(trades / N).toFixed(1)}`);
    for (const s of G.SETS) if (G.members({ mode }, s).length) { const x = stat[s]; console.log(s.padEnd(9), `landings ${(100 * x.land / rolls).toFixed(1)}%`, `rent per game ${Math.round(x.rent / N)}`.padEnd(22), `owned in full ${(x.full / N).toFixed(2)}`, `wins then ${(100 * x.won / Math.max(1, x.full)).toFixed(0)}%`); }
  }
}
if (process.argv[2] === 'levels') {
  const N = Number(process.argv[3] ?? 300);
  for (const [a, b] of process.argv[4] ? [process.argv[4].split('-').map(Number)] : [[1, 2], [2, 3], [3, 4], [4, 5], [1, 5]]) {
    let won = 0, done = 0;
    for (let n = 0; n < N; n++) { const levels = n % 2 ? [a, b, a, b] : [b, a, b, a], g = play(levels, { mode: G.MODES[n % 4 >> 1] }); if (g.phase === 'over') { done++; won += levels[g.winner] === b; } }
    console.log(`level ${b} beats level ${a} in ${(100 * won / done).toFixed(0)}% of ${done} finished games`);
  }
}
