// Draws the castle (castle-night.svg, castle-day.svg) and the siege record in README.md.
// Input: siege/log.json (attacks from issues) and siege/wall.json (contribution calendar).
import { readFileSync, writeFileSync } from 'node:fs';

const ROOT = new URL('../', import.meta.url);
const file = (p) => new URL(p, ROOT);
const readJson = (p) => JSON.parse(readFileSync(file(p), 'utf8'));

const U = 5; // one "pixel" of the drawing, in SVG units
const W = 240, H = 120;

const THEMES = {
  night: {
    sky: ['#141a35', '#1b2447', '#263259'], disc: '#f3e6c0', discShade: '#d9c79a', speck: '#aeb9dc',
    name: '#f6ecd2', stone: '#3d4769', stoneDark: '#2a3252', stoneLight: '#56618a', mortar: '#1c2340',
    bricks: ['#333d60', '#66506a', '#9c6459', '#d08a45', '#f6bd52'],
    hole: '#0c1024', iron: '#8c97b8', water: '#1d5263', wave: '#3f8794', bank: '#22423c', bankLight: '#2f5a4c',
    wood: '#7a5238', woodDark: '#543626', label: '#f6ecd2', waterLabel: '#a5dcdc',
    beam: '#f6bd52', beamOpacity: 0.16, shaft: '#e2c79a', fletch: '#e8456a', paper: '#f6ecd2', paperShade: '#cdbf9f',
  },
  day: {
    sky: ['#a9d3e3', '#bfdfe8', '#d6ebea'], disc: '#fff6d6', discShade: '#ffe9a6', speck: '#f7fcfb',
    name: '#2b2340', stone: '#9c9aa6', stoneDark: '#7b798a', stoneLight: '#b9b7bf', mortar: '#8b8998',
    bricks: ['#b9b8bf', '#d6a78f', '#c97c60', '#ad4d3b', '#862722'],
    hole: '#2b2340', iron: '#55536a', water: '#4a9fb0', wave: '#8fd0d6', bank: '#5f9a5a', bankLight: '#7cb56c',
    wood: '#8f6240', woodDark: '#664228', label: '#2b2340', waterLabel: '#0d3a46',
    beam: '#fff6d6', beamOpacity: 0.45, shaft: '#5b3d25', fletch: '#c01f45', paper: '#fffaf0', paperShade: '#d8ccb4',
  },
};
const FLAG_COLOURS = ['#e8456a', '#f0a63a', '#3fae9a', '#8d6fd1', '#4f93d8'];

// Small repeatable pseudo-random generator, so an arrow keeps its place between runs.
const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const r = (x, y, w, h, fill) => `<rect x="${x * U}" y="${y * U}" width="${w * U}" height="${h * U}" fill="${fill}"/>`;
const text = (g, x, y, fill) => `<path transform="translate(${x} ${y})" d="${g.d}" fill="${fill}"/>`;

const WALL_Y = 74;       // top row of bricks
const GATE_X = 106;      // gatehouse: columns 106 to 133
const WEEKS = 46;        // bricks that fit beside the gatehouse and the watchtower
const brickX = (week) => (week < 26 ? 2 + week * 4 : week < 43 ? 135 + (week - 26) * 4 : 228 + (week - 43) * 4);

function wall(t, calendar) {
  const out = [r(0, WALL_Y - 1, W, 30, t.mortar)];
  const recent = (calendar ?? []).slice(-WEEKS);
  for (let week = 0; week < WEEKS; week++)
    for (let day = 0; day < 7; day++) {
      const level = recent[week]?.[day] ?? 0;
      out.push(r(brickX(week), WALL_Y + day * 4, 3, 3, t.bricks[level]));
    }
  for (let x = 0; x < W; x += 8) out.push(r(x, WALL_Y - 5, 5, 4, t.stone), r(x, WALL_Y - 5, 5, 1, t.stoneLight));
  out.push(r(0, WALL_Y - 2, W, 1, t.stoneLight));
  return out.join('');
}

function gatehouse(t, letters) {
  const x = GATE_X, out = [r(x, 56, 28, 48, t.stone), r(x, 56, 1, 48, t.stoneLight), r(x + 27, 56, 1, 48, t.stoneDark)];
  for (let i = 0; i < 4; i++) out.push(r(x - 1 + i * 8, 51, 6, 5, t.stone), r(x - 1 + i * 8, 51, 6, 1, t.stoneLight));
  out.push(r(x - 1, 55, 30, 2, t.stoneDark));
  for (const [bx, by] of [[3, 70], [21, 72], [2, 82], [23, 85], [3, 95], [22, 97]]) out.push(r(x + bx, by, 3, 1, t.stoneDark));
  out.push(r(115, 78, 10, 1, t.hole), r(114, 79, 12, 1, t.hole), r(113, 80, 14, 24, t.hole));
  const bars = [];
  for (let i = 0; i < 5; i++) bars.push(r(113.5 + i * 3, 76, 1, 27, t.iron), r(113.75 + i * 3, 103, 0.5, 1, t.iron));
  for (let i = 0; i < 6; i++) bars.push(r(113, 79 + i * 4, 14, 1, t.iron));
  out.push(`<g clip-path="url(#arch)"><g class="gate">${bars.join('')}</g></g>`);
  out.push(text(letters.Portcullis, 120 * U - letters.Portcullis.w / 2, 67 * U, t.label));
  return out.join('');
}

function tower(t, letters) {
  const x = 204, out = [];
  out.push(r(x, 36, 22, 68, t.stone), r(x, 36, 1, 68, t.stoneLight), r(x + 21, 36, 1, 68, t.stoneDark));
  out.push(r(x - 2, 34, 26, 4, t.stoneDark), r(x - 2, 34, 26, 1, t.stoneLight));
  for (const px of [1, 19]) out.push(r(x + px, 22, 2, 12, t.stoneDark));
  out.push(r(x - 1, 20, 24, 2, t.woodDark), r(x + 2, 18, 18, 2, t.wood), r(x + 6, 16, 10, 2, t.wood), r(x + 10, 13, 2, 3, t.woodDark));
  out.push(r(x + 7, 32, 8, 2, t.woodDark));
  out.push(`<g class="fire">${r(x + 8, 28, 6, 4, '#e8663a')}${r(x + 9, 26, 4, 5, '#f6bd52')}${r(x + 10, 25, 2, 3, '#fff0b8')}</g>`);
  for (const [bx, by] of [[3, 58], [15, 62], [4, 70], [14, 78], [3, 88], [15, 95]]) out.push(r(x + bx, by, 4, 1, t.stoneDark));
  out.push(text(letters.Vigil, 215 * U - letters.Vigil.w / 2, 50 * U, t.label));
  return out.join('');
}

function arrows(t, held) {
  return held.slice(-60).map(({ issue }) => {
    const rand = rng(issue * 7919), side = rand() < 0.56;
    const x = Math.floor(side ? 8 + rand() * 88 : 140 + rand() * 54), y = WALL_Y + 4 + Math.floor(rand() * 20);
    const s = [];
    for (let i = 0; i < 6; i++) s.push(r(x - i, y - Math.floor(i / 2), 1, 1, t.shaft));
    s.push(r(x - 7, y - 4, 2, 1, t.fletch), r(x - 7, y - 2, 2, 1, t.fletch), r(x - 6, y - 3, 1, 1, t.fletch));
    return s.join('');
  }).join('');
}

function flags(t, breaches) {
  return breaches.slice(-10).map(({ user }, i) => {
    const x = 10 + i * 9 + (i > 9 ? 40 : 0);
    const c = FLAG_COLOURS[[...user].reduce((a, ch) => a + ch.charCodeAt(0), 0) % FLAG_COLOURS.length];
    return r(x, WALL_Y - 19, 1, 15, t.woodDark) + `<g class="flag">${r(x + 1, WALL_Y - 19, 6, 2, c)}${r(x + 1, WALL_Y - 17, 4, 1, c)}${r(x + 1, WALL_Y - 16, 6, 2, c)}</g>`;
  }).join('');
}

const messenger = (t, seal, cls) => `<g class="${cls}"><g class="legA">${r(1, 5, 1, 2, t.woodDark)}</g><g class="legB">${r(6, 5, 1, 2, t.woodDark)}</g>${r(0, 0, 8, 5, t.paper)}${r(0, 4, 8, 1, t.paperShade)}${r(1, 1, 1, 1, t.paperShade)}${r(2, 2, 1, 1, t.paperShade)}${r(6, 1, 1, 1, t.paperShade)}${r(5, 2, 1, 1, t.paperShade)}${r(3, 2, 2, 2, seal)}</g>`;

const px = (n) => `${n * U}px`;
const at = (x, y) => `transform:translate(${px(x)},${px(y)})`;
const CSS = `
.gate{transform:translateY(0)}
.ok{${at(40, 109)}}.bad{${at(100, 109)}}
.beam{transform-origin:${215 * U}px ${27 * U}px}
@media (prefers-reduced-motion:no-preference){
.gate{animation:gate 14s infinite}
.ok{animation:ok 14s linear infinite}.bad{animation:bad 14s linear infinite}
.legA{animation:step .36s steps(1) infinite}.legB{animation:step .36s steps(1) -.18s infinite}
.wave{animation:wave 4s steps(8) infinite}
.fire{animation:fire .5s steps(1) infinite}
.flag{animation:fire 1.1s steps(1) infinite}
.beam{animation:beam 11s ease-in-out infinite alternate}
.tw{animation:tw 5s steps(1) infinite}.tw2{animation:tw 7s steps(1) -3s infinite}
}
@keyframes gate{0%,40%{transform:translateY(${px(-21)});animation-timing-function:cubic-bezier(.7,0,1,.6)}64%{transform:translateY(${px(-21)});animation-timing-function:cubic-bezier(.7,0,1,.6)}67%,90%{transform:translateY(0)}100%{transform:translateY(${px(-21)})}}
@keyframes ok{0%{${at(-10, 109)};opacity:1}30%{${at(116, 109)};opacity:1}37%{${at(116, 97)};opacity:1}39%,100%{${at(116, 95)};opacity:0}}
@keyframes bad{0%,36%{${at(-10, 109)};opacity:1}66%{${at(116, 109)};opacity:1}69%{${at(116, 104)};opacity:1}72%{${at(124, 97)};opacity:1}76%{${at(133, 103)};opacity:1}79%{${at(135, 108)};opacity:0}100%{${at(135, 108)};opacity:0}}
@keyframes step{0%{transform:translateY(0)}50%{transform:translateY(-${U}px)}}
@keyframes wave{to{transform:translateX(${px(16)})}}
@keyframes fire{0%{transform:translateY(0)}50%{transform:translateY(${U}px)}}
@keyframes beam{from{transform:rotate(-7deg)}to{transform:rotate(9deg)}}
@keyframes tw{0%{opacity:1}60%{opacity:.25}80%{opacity:1}}`;

export function castle(theme, { log, calendar }) {
  const t = THEMES[theme], letters = readJson('siege/lettering.json');
  const held = log.filter((a) => a.result === 'held'), breaches = log.filter((a) => a.result === 'breach');
  const sky = [r(0, 0, W, 34, t.sky[0]), r(0, 34, W, 20, t.sky[1]), r(0, 54, W, 24, t.sky[2])];
  const rand = rng(11);
  if (theme === 'night')
    for (let i = 0; i < 46; i++) sky.push(`<g class="${i % 3 ? (i % 3 === 1 ? 'tw' : '') : 'tw2'}">${r(Math.floor(rand() * 200), Math.floor(rand() * 64), 1, 1, t.speck)}</g>`);
  else
    for (const [x, y] of [[8, 52], [64, 48], [150, 46], [178, 8]]) sky.push(r(x + 4, y, 12, 2, t.speck), r(x, y + 2, 22, 3, t.speck));
  sky.push(r(180, 49, 10, 12, t.disc), r(179, 50, 12, 10, t.disc), r(178, 52, 14, 6, t.disc), r(182, 53, 2, 2, t.discShade), r(186, 56, 3, 2, t.discShade));

  const water = [r(0, 102, W, 12, t.water)];
  const waves = [];
  for (let x = -16; x < W; x += 16) waves.push(r(x, 104, 5, 1, t.wave), r(x + 9, 107, 4, 1, t.wave), r(x + 3, 111, 6, 1, t.wave));
  water.push(`<g class="wave">${waves.join('')}</g>`);
  const bridge = [r(112, 103, 16, 12, t.wood)];
  for (let y = 104; y < 115; y += 3) bridge.push(r(112, y, 16, 1, t.woodDark));
  const bank = [r(0, 114, W, 6, t.bank)];
  for (let x = 1; x < W; x += 7) bank.push(r(x, 114, 3, 1, t.bankLight));

  const summary = `${held.length} ${held.length === 1 ? 'attack' : 'attacks'} stopped, ${breaches.length} confirmed ${breaches.length === 1 ? 'breach' : 'breaches'}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W * U} ${H * U}" role="img" aria-labelledby="t d"><title id="t">Trinabha Dixit</title><desc id="d">A pixel castle. Its moat is moatkit, its gate is Portcullis and its watchtower is Vigil. ${summary}.</desc><style>${CSS}</style><clipPath id="arch"><path d="M${113 * U} ${104 * U}V${80 * U}h${U}v-${U}h${U}v-${U}h${10 * U}v${U}h${U}v${U}h${U}V${104 * U}Z"/></clipPath><g shape-rendering="crispEdges">${sky.join('')}</g><path class="beam" d="M${215 * U} ${27 * U}L${-20 * U} ${6 * U}V${46 * U}Z" fill="${t.beam}" opacity="${t.beamOpacity}"/>${text(letters.name, 8 * U, 35 * U, t.name)}<g shape-rendering="crispEdges">${flags(t, breaches)}${wall(t, calendar)}${tower(t, letters)}${gatehouse(t, letters)}${arrows(t, held)}${water.join('')}${bridge.join('')}</g>${text(letters.moatkit, 16 * U, 110.4 * U, t.waterLabel)}<g shape-rendering="crispEdges">${bank.join('')}${messenger(t, '#3fae9a', 'ok')}${messenger(t, '#e8456a', 'bad')}</g></svg>\n`;
}

const RESULT = { held: 'Stopped', review: 'Got past, under review', breach: '**Breach**', harmless: 'Harmless message' };

export function record(log, repo) {
  const n = (k) => log.filter((a) => a.result === k).length;
  if (!log.length) return 'Nobody has attacked yet. The first arrow in the wall could be yours.';
  const link = (a) => `[${a.user}](https://github.com/${a.user})`;
  const breaches = log.filter((a) => a.result === 'breach');
  const rows = log.slice(-5).reverse().map((a) => `| ${link(a)} | ${RESULT[a.result]} | ${a.signals} | [#${a.issue}](https://github.com/${repo}/issues/${a.issue}) |`);
  return [
    `**${n('held')}** stopped, **${n('review')}** under review, **${n('breach')}** confirmed ${n('breach') === 1 ? 'breach' : 'breaches'}.`,
    ...(breaches.length ? ['', `Flags on the wall: ${[...new Set(breaches.map(link))].join(', ')}`] : []),
    '', '| Attacker | Result | Signals found | Attack |', '|---|---|---|---|', ...rows,
  ].join('\n');
}

export function render() {
  const log = readJson('siege/log.json'), calendar = readJson('siege/wall.json').weeks;
  for (const theme of Object.keys(THEMES)) writeFileSync(file(`castle-${theme}.svg`), castle(theme, { log, calendar }));
  const readme = readFileSync(file('README.md'), 'utf8');
  const [start, end] = ['<!-- siege:start -->', '<!-- siege:end -->'];
  const a = readme.indexOf(start), b = readme.indexOf(end);
  if (a < 0 || b < a) throw new Error('README.md is missing the siege:start and siege:end markers');
  const repo = process.env.GITHUB_REPOSITORY || 'ItsTrinabha/ItsTrinabha';
  writeFileSync(file('README.md'), `${readme.slice(0, a + start.length)}\n${record(log, repo)}\n${readme.slice(b)}`);
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) render();
