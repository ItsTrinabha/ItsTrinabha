// Draws the inside of the castle. Change the words in siege/rooms.json and push; the pictures redraw.
// Keep lines under about 30 characters so they fit the room.
import { readFileSync, writeFileSync } from 'node:fs';

const file = (p) => new URL(`../${p}`, import.meta.url);
const font = JSON.parse(readFileSync(file('siege/font.json'), 'utf8'));
const U = 5, RW = 78, RH = 78, GAP = 2; // room size in pixels of the drawing

const THEMES = {
  night: { stone: '#3d4769', light: '#56618a', dark: '#2a3252', title: '#f6bd52', ink: '#f6ecd2', floor: '#4d3a35', floorDark: '#3a2b2b',
    wall: { armoury: '#283056', library: '#43283f', workshop: '#422d26', hall: '#4b2037', treasury: '#1c4140', maps: '#1d3158' } },
  day: { stone: '#9c9aa6', light: '#b9b7bf', dark: '#7b798a', title: '#8c1c3c', ink: '#2b2340', floor: '#b58a63', floorDark: '#966d4b',
    wall: { armoury: '#d3d8e8', library: '#ecd6dc', workshop: '#f0dcc2', hall: '#f3cfd4', treasury: '#c9e5dc', maps: '#cfe1f2' } },
};
const INK = { // letters used in the sprites below
  k: '#1c1a2b', w: '#f6ecd2', g: '#f6bd52', G: '#c98a35', r: '#e8456a', R: '#a32749', b: '#4f93d8', B: '#2f5f9e', t: '#3fae9a', T: '#257565',
  p: '#8d6fd1', s: '#aeb6d0', S: '#727c9e', o: '#e8663a', n: '#8f6240', N: '#5f3f2a', l: '#c79a6b', y: '#fff0b8',
};
const SPRITES = {
  sword: ['..s..', '..s..', '.sSs.', '.sSs.', '.sSs.', '.sSs.', '.sSs.', '.sSs.', '.sSs.', '.sSs.', 'ggggg', '..n..', '..n..', '..G..'],
  axe: ['..n....', 'ssn.ss.', 'sSnSSs.', 'sSnSSs.', 'ssn.ss.', '..n....', '..n....', '..n....', '..n....', '..n....', '..n....', '..n....', '..n....', '..n....'],
  shieldR: ['sssssssssss', 'srrrrwrrrrs', 'srrrrwrrrrs', 'srrrrwrrrrs', 'swwwwwwwwws', 'sRRRRwRRRRs', 'sRRRRwRRRRs', '.sRRRwRRRs.', '..sRRwRRs..', '...sswss...', '....sss....'],
  shieldB: ['ggggggggggg', 'gbbbbbbbbbg', 'gbbgbbbgbbg', 'gbbbgbgbbbg', 'gBBBBgBBBBg', 'gBBBgBgBBBg', 'gBBgBBBgBBg', '.gBBBBBBBg.', '..gBBBBBg..', '...ggBgg...', '....ggg....'],
  knight: ['.....r.....', '....rrr....', '...sssss...', '..sssssss..', '..skkkkks..', '..sSsSsSs..', '...sssss...', '.sssssssss.', 'sssSsssSsss', 'ss.sssss.ss', 'sS.sSsSs.Ss', 'ss.sssss.ss', 'kk.ggggg.kk', '...sssss...', '...ss.ss...', '...ss.ss...', '...sS.Ss...', '...ss.ss...', '..kkk.kkk..'],
  shelf: ['NNNNNNNNNNNNNNNNNNNNNNNN', 'NnnnnnnnnnnnnnnnnnnnnnnN', 'NrrbbgttpprrwwbbbggttrrN', 'NrrbbgttpprrwwbbbggttrrN', 'NrwbbgtwpprrwwbwbggtwrrN', 'NrrbbgttpprrwwbbbggttrrN', 'NNNNNNNNNNNNNNNNNNNNNNNN', 'NttgrrrbbwwppttggrrbbppN', 'NttgrrrbbwwppttggrrbbppN', 'NtwgrwrbbwwpwttggrwbbppN', 'NttgrrrbbwwppttggrrbbppN', 'NNNNNNNNNNNNNNNNNNNNNNNN', 'NbbbwwttrrggppbbttrrwggN', 'NbbbwwttrrggppbbttrrwggN', 'NbwbwwtwrrggpwbbttrwwggN', 'NbbbwwttrrggppbbttrrwggN', 'NNNNNNNNNNNNNNNNNNNNNNNN', 'NppggrrttbbwwrrrggppbttN', 'NppggrrttbbwwrrrggppbttN', 'NpwggrrttbbwwrwrggpwbttN', 'NppggrrttbbwwrrrggppbttN', 'NNNNNNNNNNNNNNNNNNNNNNNN'],
  cat: ['k.k........', 'kkk........', 'gkg......k.', 'kkkkkkk...k', '.kkkkkkkk.k', '.kkkkkkkkk.', '.kk.kk.kk..'],
  globe: ['...bbbb....', '..bttbbbg..', '.bttttbbbg.', '.bbttbbttg.', '.bbbbbtttg.', '..bbbbttg..', '...bbbbg...', '.....g.....', '....nnn....', '...nnnnn...'],
  table: ['nnnnnnnnnnnnnnnnnnnnnn', 'NNNNNNNNNNNNNNNNNNNNNN', '.NN................NN.', '.NN................NN.', '.NN................NN.', '.NN................NN.', '.NN................NN.'],
  laptop: ['SSSSSSSSSS', 'SkkkkkkkkS', 'SktttkkkkS', 'SkkggggkkS', 'SkkkrrkkkS', 'SktttttkkS', 'SkkkkkkkkS', 'SSSSSSSSSS', 'ssssssssssss'],
  board: ['TTTTTTTTTT', 'TgTkkkTgTT', 'TTTkskTTTT', 'TgTkkkTrTT', 'TTTTTTTTTT', '.g.g.g.g.g'],
  anvil: ['SSSSSSSSSSS', 'ssssssssssSS', '..SSSSSSS...', '....SSS.....', '....SSS.....', '..SSSSSSS...', '..SSSSSSS...'],
  forge: ['.....SSSSSS.....', '.....SssssS.....', '.....SssssS.....', '.....SssssS.....', '....SSssssSS....', '...SSsssssSSS...', '..SSSSSSSSSSSS..', '.SSsSSsSSsSSsSS.', '.SSkkkkkkkkkkSS.', '.SskkkkkkkkkksS.', '.SSkkkkkkkkkkSS.', '.SskkkkkkkkkksS.', '.SSkkkkkkkkkkSS.', '.SskkkkkkkkkksS.', '.SSNNNNNNNNNNSS.', 'SSSSSSSSSSSSSSSS'],
  flame: ['...y....', '..gg.g..', '.oggyg..', '.ogyygo.', 'oogyyggo'],
  banner: ['NNNNNNNNN', 'rrrrrrrrr', 'rrrrgrrrr', 'rrrgggrrr', 'rrgggggrr', 'rrrgggrrr', 'rrrrgrrrr', 'rrrrrrrrr', 'RRRRRRRRR', 'RRRR.RRRR', 'RRR...RRR', 'RR.....RR'],
  bannerT: ['NNNNNNNNN', 'ttttttttt', 'ttwtttwtt', 'ttwwtwwtt', 'ttwtwtwtt', 'ttwtttwtt', 'ttwtttwtt', 'ttttttttt', 'TTTTTTTTT', 'TTTT.TTTT', 'TTT...TTT', 'TT.....TT'],
  throne: ['g.........g', 'gg.......gg', 'gGggggggGg.', 'gGrrrrrrrGg', 'gGrrrrrrrGg', 'gGrrrgrrrGg', 'gGrrrrrrrGg', 'gGrrrrrrrGg', 'gGrrrrrrrGg', 'gGRRRRRRRGg', 'gggggggggggg', 'gGrrrrrrrrGg', 'gGggggggggGg', 'gG........Gg', 'gG........Gg'],
  feast: ['....y..........y....', '....g....gg....g....', '.rr.w..ttttt...w.gg.', 'wwwwwwwwwwwwwwwwwwwwww', 'nnnnnnnnnnnnnnnnnnnnnn', '.NN................NN.', '.NN................NN.', '.NN................NN.', '.NN................NN.'],
  cup: ['.ggggggggg.', 'ggyggggggGg', 'g.yggggGg.g', 'gggyggGgggg', '..ggggGg...', '...gggG....', '....gG.....', '....gG.....', '...gggG....', '..NNNNNN...', '..NNNNNN...'],
  chest: ['..ggygggyggg..', '.gyggrggggbgg.', 'nnnnnnnnnnnnnn', 'nNNNNNggNNNNNn', 'nnnnnnggnnnnnn', 'nNNNNNNNNNNNNn', 'nnnnnnnnnnnnnn'],
  coins: ['......gg......', '....gyggg.....', '..ggggGgggg...', '.gygggggyggGg.', 'ggggGgggggyggg'],
  dragon: ['...............rr............', '..............rrrr......r....', '.....r.......rrrrrr....rrr...', '....rr......rrRrrRrr..rrRrr..', '..tttttt....rRrrRrrRrrRrrRr..', '.ttkttttt...r..rr..rttr..r...', 'tttttttttt..ttttttttttt......', 'wtwttttttttttttttttttttt...r.', '.ttttttTtttttttttttttttttt.rr', '...TTTTTTTwwwwwwwwwwTTTTttttr', '....TT.TTT.......TTT.TTT.tt..'],
  map: ['NNNNNNNNNNNNNNNNNNNNNNNNNN', 'NwwwwwwwwwwwwwwwwwwwwwwwwN', 'NwwttttwwwwwwwwwwwwtttwwwN', 'NwttttttwwwbbwwwwwttttttwN', 'NwwttttwwwbbbbwwwwwttttwwN', 'NwwwrwwwwwwbbwwwwwwwttwwwN', 'NwwwwrwrwwwwwwwwwwwwwwwwwN', 'NwwwwwwwwrwrwwwttttwwrwrwN', 'NwwbbwwwwwwwwrtttttttwrwwN', 'NwbbbbwwwwwwwwtrttrtwrwrwN', 'NwwbbwwwwwwwwwwwwwwwwwwwwN', 'NNNNNNNNNNNNNNNNNNNNNNNNNN'],
  scope: ['..........gg', '........ggGG', '......nnGG..', '....nnnn....', '..ggnn......', 'ggGG........', 'GG.NNN......', '...N.N......', '..N.N.N.....', '..N.N.N.....', '.N..N..N....', '.N..N..N....', 'N...N...N...'],
  candle: ['.y.', '.g.', '.w.', '.w.', 'GGG'],
  scroll: ['lwwwwwwwwl', 'lwkkkkkkwl', 'lwwwwwwwwl', 'lwkkkkwwwl', 'lwwwwwrrwl', 'lwwwwwrrwl'],
};
const rect = (x, y, w, h, c) => `<rect x="${x * U}" y="${y * U}" width="${w * U}" height="${h * U}" fill="${c}"/>`;

// A sprite becomes horizontal runs of same-coloured pixels, which keeps the file small.
function sprite(name, x, y, cls) {
  let out = '';
  SPRITES[name].forEach((row, j) => {
    for (let i = 0; i < row.length; ) {
      let k = i; while (row[k] === row[i]) k++;
      if (row[i] !== '.') out += rect(x + i, y + j, k - i, 1, INK[row[i]]);
      i = k;
    }
  });
  return cls ? `<g class="${cls}">${out}</g>` : out;
}
const on = (name, x, cls) => sprite(name, x, 73 - SPRITES[name].length, cls); // standing on the floor

const CONTENTS = {
  armoury: () => on('knight', 4) + sprite('shieldR', 20, 48) + sprite('shieldB', 35, 48) + sprite('sword', 51, 47) + sprite('axe', 59, 47) + sprite('sword', 68, 47)
    + rect(19, 64, 55, 2, INK.N) + rect(22, 66, 2, 7, INK.N) + rect(69, 66, 2, 7, INK.N) + sprite('scroll', 41, 67),
  library: () => on('shelf', 3) + on('shelf', 28) + on('table', 54) + sprite('globe', 63, 56) + sprite('candle', 56, 61) + sprite('cat', 31, 44, 'breathe'),
  workshop: () => on('forge', 3) + sprite('flame', 7, 66, 'flick') + on('anvil', 23) + on('table', 45) + sprite('laptop', 45, 57) + sprite('board', 57, 60) + sprite('axe', 39, 47) + sprite('sword', 71, 47),
  hall: () => sprite('banner', 4, 45) + sprite('bannerT', 64, 45) + on('throne', 33) + on('feast', 4) + on('feast', 52),
  treasury: () => on('coins', 2) + on('dragon', 11, 'breathe') + on('chest', 43) + sprite('cup', 46, 55) + on('coins', 59) + sprite('cup', 62, 57) + sprite('shieldB', 20, 47),
  maps: () => sprite('map', 4, 47) + on('table', 7) + sprite('scroll', 9, 60) + sprite('candle', 24, 61) + on('scope', 60)
    + rect(39, 45, 16, 20, INK.N) + rect(40, 46, 14, 18, '#10183a') + rect(43, 49, 1, 1, INK.y) + rect(50, 52, 1, 1, INK.y) + rect(46, 60, 1, 1, INK.y)
    + `<g class="tw">${rect(47, 54, 1, 3, INK.y)}${rect(46, 55, 3, 1, INK.y)}${rect(52, 47, 1, 1, INK.y)}</g>` + rect(46.5, 46, 1, 18, INK.N),
};

function words(str, x, y, size, fill) {
  let pen = 0, d = '';
  for (const ch of str) {
    const g = font[ch];
    if (!g) throw new Error(`siege/rooms.json uses a character the font lacks: ${ch}`);
    if (g[1]) d += `<path transform="translate(${pen.toFixed(1)} 0)" d="${g[1]}"/>`;
    pen += g[0];
  }
  if ((pen * size) / 100 > (RW - 8) * U) throw new Error(`Too long for the room, please shorten: "${str}"`);
  return `<g transform="translate(${x} ${y}) scale(${size / 100})" fill="${fill}">${d}</g>`;
}

const CSS = `@media (prefers-reduced-motion:no-preference){.flick{animation:up .5s steps(1) infinite}.breathe{animation:up 2.4s steps(1) infinite}.tw{animation:tw 3s steps(1) infinite}}
@keyframes up{50%{transform:translateY(-${U / 2}px)}}@keyframes tw{60%{opacity:.2}80%{opacity:1}}`;

export function inside(theme, columns, rooms) {
  const t = THEMES[theme], rows = Math.ceil(rooms.length / columns);
  const W = columns * (RW + GAP) + GAP, H = rows * (RH + GAP) + GAP;
  let out = rect(0, 0, W, H, t.stone);
  rooms.forEach(({ room, title, lines }, i) => {
    const x = GAP + (i % columns) * (RW + GAP), y = GAP + Math.floor(i / columns) * (RH + GAP);
    let art = rect(0, 0, RW, RH, t.wall[room]) + rect(0, 73, RW, 5, t.floor) + rect(0, 73, RW, 1, t.floorDark);
    for (let k = 9; k < RW; k += 13) art += rect(k, 74, 1, 4, t.floorDark);
    art += rect(0, RH, RW, 1, t.light);
    const text = words(title, 4 * U, 10 * U, 50, t.title) + lines.map((l, n) => words(l, 4 * U, (17.5 + n * 6.4) * U, 28, t.ink)).join('');
    out += `<g transform="translate(${x * U} ${y * U})"><g shape-rendering="crispEdges">${art}${CONTENTS[room]()}</g>${text}</g>`;
  });
  const desc = rooms.map((r) => `${r.title}: ${r.lines.join('; ')}.`).join(' ');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W * U} ${H * U}" role="img" aria-labelledby="t d"><title id="t">Inside the castle</title><desc id="d">${desc.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</desc><style>${CSS}</style>${out}</svg>\n`;
}

export function renderRooms() {
  const rooms = JSON.parse(readFileSync(file('siege/rooms.json'), 'utf8'));
  for (const theme of Object.keys(THEMES)) {
    writeFileSync(file(`rooms-${theme}.svg`), inside(theme, 3, rooms));
    writeFileSync(file(`rooms-${theme}-phone.svg`), inside(theme, 2, rooms));
  }
}
if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) renderRooms();
