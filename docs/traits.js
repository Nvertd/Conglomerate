// What makes a bot good or bad, each on a scale from 0 to 10. A difficulty level is a preset of these.
//   sight    how much it sees in a full city, its own or a rival's; without it a land is only worth its price
//   guard    how much cash it sits on for fear of the next squares, instead of putting it to work
//   taste    rough math: a fixed idea, new each game, that some cities are better than they are
//   haggle   how far it goes for a land it wants; timid bidders let bargains go
//   deals    how often it looks for a trade
//   habit    how strongly its personality shows (see STYLES in worker/bot.js)
const RANGE = { sight: [0, 1.2], guard: [0, 1.2], taste: [0, .5], haggle: [.6, 1.3], deals: [0, 1], habit: [0, .5] };
export const TRAITS = Object.keys(RANGE), TOP = 10;
const preset = (...n) => Object.fromEntries(TRAITS.map((k, i) => [k, n[i]]));
export const LEVELS = { 1: preset(1, 9, 9, 1, 1, 10), 2: preset(3, 7, 6, 3, 2, 8), 3: preset(5, 5, 4, 5, 5, 6), 4: preset(8, 3, 2, 7, 8, 3), 5: preset(10, 1, 0, 9, 10, 0) };
// The level that these traits belong to, or null when they were adjusted by hand.
export const levelOf = traits => Number(Object.keys(LEVELS).find(l => TRAITS.every(k => LEVELS[l][k] === traits[k]))) || null;
// The numbers a bot plays with.
export const strengths = traits => Object.fromEntries(TRAITS.map(k => [k, RANGE[k][0] + (RANGE[k][1] - RANGE[k][0]) * traits[k] / TOP]));
