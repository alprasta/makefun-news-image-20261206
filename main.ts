// main.ts — "The World in One Picture": Sunday 6 December 2026.
// Plain JavaScript for Node 22. Stdlib only, no network, fully deterministic:
// two runs write byte-identical PNGs to /output/entry.png.
// The program draws a newspaper front page summarising the day's world news
// entirely with its own vector drawing and its own 5x7 bitmap font.

import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const W = 1024;
const H = 1024;

// ---------------------------------------------------------------- palette
const PAPER = [246, 241, 229];
const INK = [26, 26, 26];
const RED = [179, 32, 44];
const NAVY = [31, 58, 95];
const GOLD = [201, 162, 39];
const WHITE = [255, 255, 255];
const TILE = [255, 253, 247];
const GREY = [110, 108, 100];
const ORANGE = [224, 122, 26];
const GREEN = [74, 110, 68];
const SKY = [140, 180, 210];

// ---------------------------------------------------------------- 5x7 font
// Every glyph is 7 rows of 5 cells; '#' is ink, '.' is blank. Authored here
// from scratch for this entry: capitals, digits and common punctuation.
const FONT = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.####', '#....', '#....', '#....', '#....', '#....', '.####'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.####', '#....', '#....', '#.###', '#...#', '#...#', '.###.'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['.###.', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  J: ['..###', '...#.', '...#.', '...#.', '...#.', '#..#.', '.##..'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  N: ['#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '##.##', '#...#'],
  X: ['#...#', '.#.#.', '..#..', '..#..', '..#..', '.#.#.', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
  '0': ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'],
  '1': ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  '2': ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
  '3': ['####.', '....#', '....#', '.###.', '....#', '....#', '####.'],
  '4': ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
  '5': ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  '6': ['.###.', '#....', '#....', '####.', '#...#', '#...#', '.###.'],
  '7': ['#####', '....#', '...#.', '...#.', '..#..', '..#..', '..#..'],
  '8': ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
  '9': ['.###.', '#...#', '#...#', '.####', '....#', '....#', '.###.'],
  ' ': ['.....', '.....', '.....', '.....', '.....', '.....', '.....'],
  '.': ['.....', '.....', '.....', '.....', '.....', '.##..', '.##..'],
  ',': ['.....', '.....', '.....', '.....', '.##..', '.##..', '.#...'],
  ':': ['.....', '.##..', '.##..', '.....', '.##..', '.##..', '.....'],
  ';': ['.....', '.##..', '.##..', '.....', '.##..', '.##..', '.#...'],
  '!': ['..#..', '..#..', '..#..', '..#..', '..#..', '.....', '..#..'],
  '?': ['.###.', '#...#', '....#', '...#.', '..#..', '.....', '..#..'],
  "'": ['..#..', '..#..', '.#...', '.....', '.....', '.....', '.....'],
  '"': ['.#.#.', '.#.#.', '.....', '.....', '.....', '.....', '.....'],
  '-': ['.....', '.....', '.....', '#####', '.....', '.....', '.....'],
  '(': ['...#.', '..#..', '.#...', '.#...', '.#...', '..#..', '...#.'],
  ')': ['.#...', '..#..', '...#.', '...#.', '...#.', '..#..', '.#...'],
  '/': ['....#', '...#.', '...#.', '..#..', '.#...', '#....', '#....'],
  '%': ['#...#', '#..#.', '...#.', '..#..', '.#...', '#..#.', '#...#'],
  '$': ['..#..', '.####', '#.#.#', '.###.', '..#.#', '####.', '..#..'],
  '&': ['.##..', '#..#.', '#.#..', '.#...', '#.#.#', '#..#.', '.##.#'],
  '+': ['.....', '..#..', '..#..', '#####', '..#..', '..#..', '.....'],
  '=': ['.....', '.....', '#####', '.....', '#####', '.....', '.....'],
  '*': ['.....', '.#.#.', '..#..', '#####', '..#..', '.#.#.', '.....'],
  '#': ['.#.#.', '.#.#.', '#####', '.#.#.', '#####', '.#.#.', '.#.#.'],
  '@': ['.###.', '#...#', '#.###', '#.#.#', '#.###', '#....', '.###.'],
  '\u2022': ['.....', '.....', '.##..', '.##..', '.##..', '.....', '.....'],
};

// ---------------------------------------------------------------- canvas
class Canvas {
  constructor(w, h, bg) {
    this.w = w;
    this.h = h;
    this.px = new Uint8Array(w * h * 3);
    for (let i = 0; i < w * h; i++) {
      this.px[i * 3] = bg[0];
      this.px[i * 3 + 1] = bg[1];
      this.px[i * 3 + 2] = bg[2];
    }
  }
  set(x, y, c) {
    // Floor: icon geometry passes fractional coordinates, and a fractional
    // index into the pixel buffer would silently write nowhere.
    x = Math.floor(x);
    y = Math.floor(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 3;
    this.px[i] = c[0];
    this.px[i + 1] = c[1];
    this.px[i + 2] = c[2];
  }
  rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, c);
  }
  frame(x, y, w, h, c, t) {
    this.rect(x, y, w, t, c);
    this.rect(x, y + h - t, w, t, c);
    this.rect(x, y, t, h, c);
    this.rect(x + w - t, y, t, h, c);
  }
  hline(x0, x1, y, c, t) {
    for (let t0 = 0; t0 < t; t0++) for (let x = x0; x <= x1; x++) this.set(x, y + t0, c);
  }
  vline(x, y0, y1, c, t) {
    for (let t0 = 0; t0 < t; t0++) for (let y = y0; y <= y1; y++) this.set(x + t0, y, c);
  }
  line(x0, y0, x1, y1, c, t) {
    // Round first: callers pass fractional icon geometry, and Bresenham
    // only terminates on exact integer equality.
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    let x = x0;
    let y = y0;
    for (;;) {
      for (let a = 0; a < t; a++) for (let b = 0; b < t; b++) this.set(x + a, y + b, c);
      if (x === x1 && y === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }
  circle(cx, cy, r, c) {
    for (let y = -r; y <= r; y++) {
      for (let x = -r; x <= r; x++) {
        if (x * x + y * y <= r * r) this.set(cx + x, cy + y, c);
      }
    }
  }
  ring(cx, cy, r, c, t) {
    for (let y = -r; y <= r; y++) {
      for (let x = -r; x <= r; x++) {
        const d = Math.sqrt(x * x + y * y);
        if (d <= r && d > r - t) this.set(cx + x, cy + y, c);
      }
    }
  }
  // Filled triangle via edge walking.
  tri(x0, y0, x1, y1, x2, y2, c) {
    const minY = Math.min(y0, y1, y2);
    const maxY = Math.max(y0, y1, y2);
    for (let y = minY; y <= maxY; y++) {
      const xs = [];
      const edges = [[x0, y0, x1, y1], [x1, y1, x2, y2], [x2, y2, x0, y0]];
      for (const [ax, ay, bx, by] of edges) {
        if ((ay <= y && by > y) || (by <= y && ay > y)) {
          xs.push(ax + ((y - ay) * (bx - ax)) / (by - ay));
        }
      }
      if (xs.length >= 2) {
        const lo = Math.ceil(Math.min(...xs));
        const hi = Math.floor(Math.max(...xs));
        for (let x = lo; x <= hi; x++) this.set(x, y, c);
      }
    }
  }
  // Filled polygon (convex or concave) via scanline.
  poly(points, c) {
    let minY = Infinity;
    let maxY = -Infinity;
    for (const [, y] of points) { if (y < minY) minY = y; if (y > maxY) maxY = y; }
    for (let y = minY; y <= maxY; y++) {
      const xs = [];
      for (let i = 0; i < points.length; i++) {
        const [ax, ay] = points[i];
        const [bx, by] = points[(i + 1) % points.length];
        if ((ay <= y && by > y) || (by <= y && ay > y)) {
          xs.push(ax + ((y - ay) * (bx - ax)) / (by - ay));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) this.set(x, y, c);
      }
    }
  }
}

// ---------------------------------------------------------------- text
function textWidth(s, scale) {
  return s.length * 6 * scale - scale;
}
function drawChar(cv, ch, x, y, scale, color) {
  const g = FONT[ch] || FONT['?'];
  for (let r = 0; r < 7; r++) {
    for (let col = 0; col < 5; col++) {
      if (g[r][col] === '#') cv.rect(x + col * scale, y + r * scale, scale, scale, color);
    }
  }
}
function drawText(cv, s, x, y, scale, color) {
  let cx = x;
  for (const ch of s) {
    drawChar(cv, ch, cx, y, scale, color);
    cx += 6 * scale;
  }
  return cx;
}
function drawTextCentered(cv, s, cx, y, scale, color) {
  drawText(cv, s, cx - Math.floor(textWidth(s, scale) / 2), y, scale, color);
}
// Wrap a string into lines that fit maxWidth pixels at the given scale.
function wrapText(s, scale, maxWidth) {
  const words = s.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const trial = cur ? cur + ' ' + w : w;
    if (textWidth(trial, scale) <= maxWidth || !cur) {
      cur = trial;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}
function drawWrapped(cv, s, x, y, scale, color, maxWidth, lineGap) {
  const lines = wrapText(s, scale, maxWidth);
  const lh = 7 * scale + lineGap;
  lines.forEach((ln, i) => drawText(cv, ln, x, y + i * lh, scale, color));
  return y + lines.length * lh;
}

// ---------------------------------------------------------------- PNG encode
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}
function encodePNG(cv) {
  const raw = Buffer.alloc((cv.w * 3 + 1) * cv.h);
  for (let y = 0; y < cv.h; y++) {
    raw[y * (cv.w * 3 + 1)] = 0; // filter: none
    raw.set(cv.px.subarray(y * cv.w * 3, (y + 1) * cv.w * 3), y * (cv.w * 3 + 1) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(cv.w, 0);
  ihdr.writeUInt32BE(cv.h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type: truecolour
  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
  return png;
}

// ---------------------------------------------------------------- icons
// Each icon draws inside a square box (x, y, size). All shapes are simple
// vector forms so the picture reads at a glance, like a newspaper graphic.

// A flame: stacked circles narrowing to a tip, orange over red.
function iconFlame(cv, x, y, s) {
  cv.circle(x + s * 0.5, y + s * 0.62, s * 0.34, ORANGE);
  cv.circle(x + s * 0.5, y + s * 0.42, s * 0.26, ORANGE);
  cv.tri(x + s * 0.24, y + s * 0.62, x + s * 0.76, y + s * 0.62, x + s * 0.5, y + s * 0.08, ORANGE);
  cv.circle(x + s * 0.5, y + s * 0.66, s * 0.2, RED);
  cv.circle(x + s * 0.5, y + s * 0.5, s * 0.13, RED);
  cv.tri(x + s * 0.36, y + s * 0.66, x + s * 0.64, y + s * 0.66, x + s * 0.5, y + s * 0.3, RED);
  cv.circle(x + s * 0.5, y + s * 0.68, s * 0.09, GOLD);
}

// A mine: two mountain peaks with a crossed pickaxe and a small gold nugget.
function iconMine(cv, x, y, s) {
  cv.tri(x + s * 0.05, y + s * 0.9, x + s * 0.42, y + s * 0.3, x + s * 0.78, y + s * 0.9, GREY);
  cv.tri(x + s * 0.45, y + s * 0.9, x + s * 0.68, y + s * 0.48, x + s * 0.95, y + s * 0.9, [90, 88, 82]);
  cv.circle(x + s * 0.42, y + s * 0.3, s * 0.05, WHITE);
  cv.line(x + s * 0.18, y + s * 0.78, x + s * 0.82, y + s * 0.22, [120, 82, 40], 4);
  cv.line(x + s * 0.82, y + s * 0.78, x + s * 0.18, y + s * 0.22, [120, 82, 40], 4);
  cv.circle(x + s * 0.5, y + s * 0.82, s * 0.09, GOLD);
}

// A fighter jet in profile, nose right, with a dashed contrail.
function iconJet(cv, x, y, s) {
  cv.poly([
    [x + s * 0.08, y + s * 0.52], [x + s * 0.55, y + s * 0.42],
    [x + s * 0.92, y + s * 0.5], [x + s * 0.55, y + s * 0.58],
  ], NAVY);
  cv.tri(x + s * 0.42, y + s * 0.5, x + s * 0.6, y + s * 0.22, x + s * 0.66, y + s * 0.5, NAVY);
  cv.tri(x + s * 0.42, y + s * 0.5, x + s * 0.6, y + s * 0.78, x + s * 0.66, y + s * 0.5, NAVY);
  cv.tri(x + s * 0.55, y + s * 0.42, x + s * 0.62, y + s * 0.3, x + s * 0.68, y + s * 0.44, NAVY);
  cv.circle(x + s * 0.78, y + s * 0.48, s * 0.03, SKY);
  for (let i = 0; i < 3; i++) cv.rect(x + s * (0.02 + i * 0.05), y + s * 0.5, s * 0.03, 3, GREY);
  cv.line(x + s * 0.1, y + s * 0.86, x + s * 0.9, y + s * 0.86, SKY, 3);
}

// A falling market chart: axes, a red line stepping down, arrowhead, bars.
function iconChart(cv, x, y, s) {
  cv.line(x + s * 0.12, y + s * 0.12, x + s * 0.12, y + s * 0.88, INK, 3);
  cv.line(x + s * 0.12, y + s * 0.88, x + s * 0.9, y + s * 0.88, INK, 3);
  const pts = [
    [0.16, 0.28], [0.32, 0.34], [0.46, 0.3], [0.6, 0.52], [0.74, 0.62], [0.88, 0.8],
  ];
  for (let i = 0; i < pts.length - 1; i++) {
    cv.line(x + s * pts[i][0], y + s * pts[i][1], x + s * pts[i + 1][0], y + s * pts[i + 1][1], RED, 4);
  }
  cv.tri(x + s * 0.88, y + s * 0.8, x + s * 0.78, y + s * 0.74, x + s * 0.82, y + s * 0.86, RED);
  cv.rect(x + s * 0.2, y + s * 0.6, s * 0.07, s * 0.28, NAVY);
  cv.rect(x + s * 0.42, y + s * 0.48, s * 0.07, s * 0.4, NAVY);
  cv.rect(x + s * 0.64, y + s * 0.66, s * 0.07, s * 0.22, NAVY);
}

// A podium with a microphone for a press-secretary announcement.
function iconPodium(cv, x, y, s) {
  cv.rect(x + s * 0.3, y + s * 0.55, s * 0.4, s * 0.35, [120, 82, 40]);
  cv.rect(x + s * 0.3, y + s * 0.55, s * 0.4, s * 0.07, [90, 60, 28]);
  cv.circle(x + s * 0.5, y + s * 0.32, s * 0.13, INK);
  cv.line(x + s * 0.5, y + s * 0.45, x + s * 0.5, y + s * 0.55, INK, 3);
  cv.circle(x + s * 0.32, y + s * 0.26, s * 0.07, INK);
  cv.line(x + s * 0.36, y + s * 0.3, x + s * 0.48, y + s * 0.5, INK, 3);
  cv.circle(x + s * 0.68, y + s * 0.26, s * 0.07, INK);
  cv.line(x + s * 0.64, y + s * 0.3, x + s * 0.52, y + s * 0.5, INK, 3);
  drawText(cv, 'W', x + s * 0.42, y + s * 0.66, 2, WHITE);
}

// A soldier's helmet with a star, for the Ukraine war toll.
function iconHelmet(cv, x, y, s) {
  cv.circle(x + s * 0.5, y + s * 0.52, s * 0.36, GREEN);
  cv.rect(x + s * 0.14, y + s * 0.5, s * 0.72, s * 0.1, GREEN);
  cv.rect(x + s * 0.1, y + s * 0.52, s * 0.8, s * 0.06, [58, 88, 54]);
  cv.circle(x + s * 0.5, y + s * 0.4, s * 0.09, GOLD);
  cv.line(x + s * 0.5, y + s * 0.16, x + s * 0.5, y + s * 0.3, GREEN, 3);
}

// Scales of justice for the lead story: a beam, two pans, a pillar.
function iconScales(cv, x, y, s) {
  cv.rect(x + s * 0.48, y + s * 0.12, s * 0.04, s * 0.7, GOLD);
  cv.rect(x + s * 0.34, y + s * 0.82, s * 0.32, s * 0.06, GOLD);
  cv.line(x + s * 0.16, y + s * 0.2, x + s * 0.84, y + s * 0.2, GOLD, 4);
  cv.circle(x + s * 0.5, y + s * 0.2, s * 0.05, GOLD);
  cv.line(x + s * 0.16, y + s * 0.2, x + s * 0.1, y + s * 0.42, GOLD, 3);
  cv.line(x + s * 0.16, y + s * 0.2, x + s * 0.22, y + s * 0.42, GOLD, 3);
  cv.line(x + s * 0.84, y + s * 0.2, x + s * 0.78, y + s * 0.42, GOLD, 3);
  cv.line(x + s * 0.84, y + s * 0.2, x + s * 0.9, y + s * 0.42, GOLD, 3);
  cv.tri(x + s * 0.06, y + s * 0.42, x + s * 0.26, y + s * 0.42, x + s * 0.16, y + s * 0.56, GOLD);
  cv.tri(x + s * 0.74, y + s * 0.42, x + s * 0.94, y + s * 0.42, x + s * 0.84, y + s * 0.56, GOLD);
}

// ---------------------------------------------------------------- the page
function drawMasthead(cv) {
  const cx = W / 2;
  drawTextCentered(cv, 'THE DAY IN ONE IMAGE', cx, 30, 2, RED);
  drawTextCentered(cv, 'WORLD NEWS', cx, 58, 8, INK);
  cv.hline(28, 996, 122, RED, 4);
  cv.hline(28, 996, 130, INK, 2);
  drawText(cv, 'SUNDAY 6 DECEMBER 2026', 28, 142, 2, INK);
  const right = 'ONE DAY  \u2022  ONE IMAGE  \u2022  SEVEN STORIES';
  drawText(cv, right, W - 28 - textWidth(right, 2), 142, 2, INK);
  cv.hline(28, 996, 168, INK, 2);
}

function drawLead(cv) {
  const x0 = 28;
  const y0 = 182;
  const w = 968;
  const h = 268;
  cv.rect(x0, y0, w, h, TILE);
  cv.frame(x0, y0, w, h, INK, 3);
  // Left: text column.
  const tx = x0 + 24;
  const tw = 590;
  drawText(cv, 'UNITED STATES  \u2022  FORT HOOD, TEXAS', tx, y0 + 18, 2, RED);
  drawWrapped(cv, 'FIRING SQUAD EXECUTES FORT HOOD GUNMAN', tx, y0 + 48, 4, INK, tw, 8);
  drawWrapped(
    cv,
    'NIDAL HASAN, THE ARMY MAJOR WHO KILLED 13 PEOPLE IN THE 2009 FORT HOOD SHOOTING, WAS EXECUTED BY FIRING SQUAD ON SATURDAY - THE FIRST US MILITARY EXECUTION OF ITS KIND IN DECADES.',
    tx, y0 + 152, 2, INK, tw, 6,
  );
  // Right: scales of justice in a navy panel + EXECUTED stamp.
  const px = x0 + 660;
  const py = y0 + 18;
  cv.rect(px, py, 284, 150, NAVY);
  iconScales(cv, px + 92, py + 12, 100);
  drawTextCentered(cv, '13 LIVES TAKEN IN 2009', px + 142, py + 118, 2, WHITE);
  cv.rect(px, py + 164, 284, 66, RED);
  drawTextCentered(cv, 'EXECUTED', px + 142, py + 182, 4, WHITE);
}

// One grid tile: icon box on the left, kicker + headline + summary on right.
function drawTile(cv, x, y, w, h, story) {
  cv.rect(x, y, w, h, TILE);
  cv.frame(x, y, w, h, INK, 2);
  const ib = 104;
  cv.rect(x + 10, y + 10, ib, h - 20, story.bg);
  cv.frame(x + 10, y + 10, ib, h - 20, INK, 1);
  story.icon(cv, x + 10 + 12, y + 10 + 12, ib - 24);
  const tx = x + 10 + ib + 14;
  const tw = w - (10 + ib + 14) - 12;
  drawText(cv, story.kicker, tx, y + 12, 2, RED);
  drawWrapped(cv, story.headline, tx, y + 38, 3, INK, tw, 5);
  drawWrapped(cv, story.summary, tx, y + 38 + 2 * (7 * 3 + 5), 2, INK, tw, 5);
}

function drawGrid(cv) {
  const stories = [
    {
      kicker: 'CHINA', bg: [250, 232, 210],
      icon: iconFlame,
      headline: 'TUNNEL BLAZE KILLS 26',
      summary: 'A TRUCK FIRE IN A FUJIAN EXPRESSWAY TUNNEL KILLS 26.',
    },
    {
      kicker: 'PAKISTAN', bg: [232, 232, 228],
      icon: iconMine,
      headline: 'MINE ATTACK KILLS 8 HOSTAGES',
      summary: 'GUNMEN STORM THE REKO DIQ GOLD MINE CAMP.',
    },
    {
      kicker: 'THE GULF', bg: [214, 230, 240],
      icon: iconJet,
      headline: 'US JET DOWNED NEAR HORMUZ',
      summary: 'AN F-16 GOES DOWN IN THE STRAIT. PILOT RESCUED AT SEA.',
    },
    {
      kicker: 'MARKETS', bg: [250, 226, 226],
      icon: iconChart,
      headline: 'BITCOIN BELOW $41,000',
      summary: 'HALVED IN A MONTH AS AI ENCRYPTION FEARS SHAKE CRYPTO.',
    },
    {
      kicker: 'WASHINGTON', bg: [226, 232, 240],
      icon: iconPodium,
      headline: 'WALTZ NAMED PRESS SECRETARY',
      summary: 'TRUMP PICKS UN AMBASSADOR MIKE WALTZ FOR THE PODIUM.',
    },
    {
      kicker: 'UKRAINE', bg: [228, 238, 226],
      icon: iconHelmet,
      headline: 'MI6: 600,000 RUSSIANS KILLED',
      summary: "BRITAIN'S SPY CHIEF PUTS RUSSIA'S WAR DEAD PAST 600,000.",
    },
  ];
  const x0 = 28;
  const y0 = 466;
  const tw = 479;
  const th = 148;
  const gap = 10;
  stories.forEach((s, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    drawTile(cv, x0 + col * (tw + gap), y0 + row * (th + gap), tw, th, s);
  });
}

function drawFooter(cv) {
  const y = 936;
  cv.hline(28, 996, y, INK, 2);
  drawTextCentered(
    cv,
    'ALSO TODAY: BOLTON JAILED 6 MONTHS  \u2022  US LOST 6,000 JOBS IN NOVEMBER',
    W / 2, y + 12, 2, INK,
  );
  drawTextCentered(
    cv,
    'CHINA WATER-CANNONS PHILIPPINE SHIP  \u2022  DOHA FORUM: IRAN URGES TALKS',
    W / 2, y + 36, 2, INK,
  );
  drawTextCentered(cv, 'DRAWN ENTIRELY BY CODE  \u2022  NO PHOTOGRAPH  \u2022  6 DECEMBER 2026', W / 2, y + 64, 2, GREY);
}

// ---------------------------------------------------------------- main
function main() {
  const cv = new Canvas(W, H, PAPER);
  drawMasthead(cv);
  drawLead(cv);
  drawGrid(cv);
  drawFooter(cv);
  const png = encodePNG(cv);
  mkdirSync('/output', { recursive: true });
  writeFileSync('/output/entry.png', png);
  console.log('wrote /output/entry.png ' + png.length + ' bytes');
}

main();
