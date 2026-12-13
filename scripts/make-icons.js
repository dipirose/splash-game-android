#!/usr/bin/env node
/* Generates Splash Match launcher icons (all Android densities) with zero
   image-library dependencies — writes PNG files directly via zlib. */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// ---------- tiny PNG writer (RGBA, no compression tricks) ----------
function crc32(buf) {
  let table = crc32.table;
  if (!table) {
    table = crc32.table = [];
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table[n] = c >>> 0;
    }
  }
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) crc = table[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function writePNG(file, w, h, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 6; // 8-bit RGBA
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0; // filter: none
    rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  }
  fs.writeFileSync(file, Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}

// ---------- helpers ----------
function makeCanvas(size) {
  return { size, px: Buffer.alloc(size * size * 4) };
}
function put(c, x, y, r, g, b, a) {
  x |= 0; y |= 0;
  if (x < 0 || y < 0 || x >= c.size || y >= c.size) return;
  const i = (y * c.size + x) * 4;
  const na = a / 255, oa = c.px[i + 3] / 255;
  const outA = na + oa * (1 - na);
  if (outA <= 0) return;
  c.px[i] = (r * na + c.px[i] * oa * (1 - na)) / outA;
  c.px[i + 1] = (g * na + c.px[i + 1] * oa * (1 - na)) / outA;
  c.px[i + 2] = (b * na + c.px[i + 2] * oa * (1 - na)) / outA;
  c.px[i + 3] = outA * 255;
}
function fillCircle(c, cx, cy, rad, col) {
  for (let y = Math.floor(cy - rad); y <= cy + rad; y++)
    for (let x = Math.floor(cx - rad); x <= cx + rad; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d <= rad) put(c, x, y, col[0], col[1], col[2], col[3] !== undefined ? col[3] : 255);
    }
}
function fillRoundRect(c, x0, y0, w, h, r, col) {
  for (let y = y0; y < y0 + h; y++)
    for (let x = x0; x < x0 + w; x++) {
      const dx = Math.max(x0 + r - x, x - (x0 + w - 1 - r), 0);
      const dy = Math.max(y0 + r - y, y - (y0 + h - 1 - r), 0);
      if (Math.hypot(dx, dy) <= r) put(c, x, y, col[0], col[1], col[2], col[3] !== undefined ? col[3] : 255);
    }
}

// ---------- the icon: velvet disc, gold hairline, amethyst crystal cluster ----------
// Palette matches LOOKS.velvet (the game's default look).
const VELVET = [58, 20, 102], VELVET_DEEP = [21, 7, 48];
const GOLD = [232, 194, 106], GOLD_LIGHT = [255, 240, 198];
const AMETHYST = [[246, 236, 255], [166, 107, 232], [74, 31, 143]];

function mix(a, b, k) {
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}
// a pointed crystal shard, lit from the left, built row by row
function shard(c, cx, tipY, baseY, halfW, u) {
  const shoulder = tipY + halfW * 1.7;
  for (let y = Math.floor(tipY); y <= baseY; y++) {
    const half = y < shoulder ? halfW * (y - tipY) / (halfW * 1.7) : halfW;
    const t = (y - tipY) / (baseY - tipY);
    const col = t < .45 ? mix(AMETHYST[0], AMETHYST[1], t / .45) : mix(AMETHYST[1], AMETHYST[2], (t - .45) / .55);
    for (let x = Math.floor(cx - half); x <= cx + half; x++) {
      let cc = col;
      const edge = (x - (cx - half)) / Math.max(half * 2, 1);
      if (edge < .16) cc = mix(col, [255, 255, 255], .45);          // lit facet
      else if (edge > .86) cc = mix(col, [30, 8, 60], .28);          // shaded facet
      put(c, x, y, cc[0], cc[1], cc[2], 255);
    }
  }
  // bright rim down the lit edge
  for (let y = Math.floor(tipY); y <= baseY; y++) {
    const half = y < shoulder ? halfW * (y - tipY) / (halfW * 1.7) : halfW;
    put(c, cx - half + 1, y, 255, 255, 255, 110);
  }
  return cx;
}
// four-point sparkle
function sparkle(c, cx, cy, r, a) {
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    const d = Math.hypot(x, y) / r;
    const star = Math.pow(Math.abs(x) / r, .55) + Math.pow(Math.abs(y) / r, .55);
    if (d <= 1 && star <= 1) put(c, cx + x, cy + y, 255, 255, 255, a * (1 - d * .5));
  }
}

function drawIcon(size) {
  const c = makeCanvas(size);
  const u = size / 512;                       // design at 512, scale everything
  const mid = size / 2, rad = size / 2;

  // velvet disc: brighter at the top left, deepest at the foot
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const d = Math.hypot(x - mid, y - mid);
    if (d > rad) continue;
    const k = Math.min(1, Math.max(0, (y / size) * .75 + (d / rad) * .45 - .1));
    const col = mix(VELVET, VELVET_DEEP, k);
    put(c, x, y, col[0], col[1], col[2], 255);
  }
  // soft glow behind the crystals
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const d = Math.hypot(x - mid, y - mid * .98);
    if (d > rad * .72) continue;
    const a = 40 * (1 - d / (rad * .72));
    if (a > 1) put(c, x, y, 166, 107, 232, a);
  }

  // crystal cluster: two side shards, one tall centre shard
  const s = 512 * u;
  shard(c, mid - 96 * u, 196 * u, 392 * u, 44 * u);
  shard(c, mid + 96 * u, 176 * u, 392 * u, 44 * u);
  shard(c, mid, 96 * u, 396 * u, 72 * u);

  // gold hairline ring, like the board frame in the game
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const d = Math.hypot(x - mid, y - mid);
    if (d <= rad - 10 * u && d > rad - 15 * u) {
      const k = .55 + .45 * Math.sin((x + y) / s * 9);
      const col = mix(GOLD, GOLD_LIGHT, k * .35);
      put(c, x, y, col[0], col[1], col[2], 190);
    }
  }

  // sparkles in the empty corners
  sparkle(c, mid - 140 * u, 150 * u, 15 * u, 220);
  sparkle(c, mid + 148 * u, 262 * u, 11 * u, 200);
  sparkle(c, mid - 122 * u, 330 * u, 8 * u, 170);
  sparkle(c, mid + 26 * u, 76 * u, 7 * u, 160);

  return c;
}

// ---------- Android launcher icon sizes ----------
const DENSITIES = {
  'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192
};
const resRoot = path.join(__dirname, '..', 'android', 'app', 'src', 'main', 'res');
for (const [dpi, px] of Object.entries(DENSITIES)) {
  const dir = path.join(resRoot, 'mipmap-' + dpi);
  fs.mkdirSync(dir, { recursive: true });
  const icon = drawIcon(px);
  writePNG(path.join(dir, 'ic_launcher.png'), px, px, icon.px);
  writePNG(path.join(dir, 'ic_launcher_round.png'), px, px, icon.px);
  console.log('✓ mipmap-' + dpi, px + 'px');
}
// Play Store icon (512, separate artifact)
const storeDir = path.join(__dirname, '..', 'store-assets');
fs.mkdirSync(storeDir, { recursive: true });
const big = drawIcon(512);
writePNG(path.join(storeDir, 'play-icon-512.png'), 512, 512, big.px);
console.log('✓ store-assets/play-icon-512.png');

// ---------- splash screens (icon centered on ocean gradient) ----------
function makeCanvasWH(w, h) { return { w, h, px: Buffer.alloc(w * h * 4) }; }
function putWH(c, x, y, r, g, b, a) {
  x |= 0; y |= 0;
  if (x < 0 || y < 0 || x >= c.w || y >= c.h) return;
  const i = (y * c.w + x) * 4;
  const na = a / 255, oa = c.px[i + 3] / 255;
  const outA = na + oa * (1 - na);
  if (outA <= 0) return;
  c.px[i] = (r * na + c.px[i] * oa * (1 - na)) / outA;
  c.px[i + 1] = (g * na + c.px[i + 1] * oa * (1 - na)) / outA;
  c.px[i + 2] = (b * na + c.px[i + 2] * oa * (1 - na)) / outA;
  c.px[i + 3] = outA * 255;
}
function drawSplash(w, h) {
  const c = makeCanvasWH(w, h);
  for (let y = 0; y < h; y++) {
    const k = y / h;
    const col = mix(VELVET, VELVET_DEEP, k * .95);
    for (let x = 0; x < w; x++) putWH(c, x, y, col[0], col[1], col[2], 255);
  }
  const iconSize = Math.floor(Math.min(w, h) * .34);
  const icon = drawIcon(iconSize);
  const ox = Math.floor((w - iconSize) / 2), oy = Math.floor((h - iconSize) / 2.4);
  for (let y = 0; y < iconSize; y++) for (let x = 0; x < iconSize; x++) {
    const i = (y * iconSize + x) * 4;
    if (icon.px[i + 3] > 0) putWH(c, ox + x, oy + y, icon.px[i], icon.px[i + 1], icon.px[i + 2], icon.px[i + 3]);
  }
  return c;
}
const SPLASHES = { 'drawable-port-mdpi': [480, 800], 'drawable-port-hdpi': [800, 1280], 'drawable-port-xhdpi': [960, 1600], 'drawable-port-xxhdpi': [1600, 2560] };
for (const [dir, [w, h]] of Object.entries(SPLASHES)) {
  const d = path.join(resRoot, dir);
  fs.mkdirSync(d, { recursive: true });
  const s = drawSplash(w, h);
  writePNG(path.join(d, 'splash.png'), w, h, s.px);
  console.log('✓ ' + dir + '/splash.png ' + w + 'x' + h);
}
