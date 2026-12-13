#!/usr/bin/env node
/* Generates the Play Store feature graphic (1024x500) with zero image-library
   dependencies — writes PNG directly via zlib. Style-matches make-icons.js. */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// ---------- tiny PNG writer (same as make-icons.js) ----------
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
    raw[y * (w * 4 + 1)] = 0;
    rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  }
  fs.writeFileSync(file, Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}

// ---------- non-square canvas (1024x500) ----------
const FW = 1024, FH = 500;
const frame = Buffer.alloc(FW * FH * 4);
function put(x, y, r, g, b, a) {
  x |= 0; y |= 0;
  if (x < 0 || y < 0 || x >= FW || y >= FH) return;
  const i = (y * FW + x) * 4;
  const na = a / 255, oa = frame[i + 3] / 255;
  const outA = na + oa * (1 - na);
  if (outA <= 0) return;
  frame[i] = (r * na + frame[i] * oa * (1 - na)) / outA;
  frame[i + 1] = (g * na + frame[i + 1] * oa * (1 - na)) / outA;
  frame[i + 2] = (b * na + frame[i + 2] * oa * (1 - na)) / outA;
  frame[i + 3] = outA * 255;
}
function fillCircle(cx, cy, rad, col) {
  for (let y = Math.floor(cy - rad); y <= cy + rad; y++)
    for (let x = Math.floor(cx - rad); x <= cx + rad; x++) {
      if (Math.hypot(x - cx, y - cy) <= rad) put(x, y, col[0], col[1], col[2], col[3] !== undefined ? col[3] : 255);
    }
}
// 5x7 pixel font for the big title (crisp at store scale)
const GLYPHS = {
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000']
};
function drawText(str, tx, ty, scale, col) {
  let pen = tx;
  for (const ch of str) {
    const g = GLYPHS[ch] || GLYPHS[' '];
    for (let gy = 0; gy < 7; gy++) for (let gx = 0; gx < 5; gx++) {
      if (g[gy][gx] === '1') {
        for (let py = 0; py < scale; py++) for (let px = 0; px < scale; px++)
          put(pen + gx * scale + px, ty + gy * scale + py, col[0], col[1], col[2], col[3] !== undefined ? col[3] : 255);
      }
    }
    pen += 6 * scale;
  }
}
function mix(a, b, k) {
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}
const VELVET = [58, 20, 102], VELVET_DEEP = [21, 7, 48], GOLD = [232, 194, 106], GOLD_LIGHT = [255, 240, 198];
const AMETHYST = [[246, 236, 255], [166, 107, 232], [74, 31, 143]];
// a pointed crystal shard, lit from the left, built row by row
function shard(cx, tipY, baseY, halfW) {
  const shoulder = tipY + halfW * 1.7;
  for (let y = Math.floor(tipY); y <= baseY; y++) {
    const half = y < shoulder ? halfW * (y - tipY) / (halfW * 1.7) : halfW;
    const t = (y - tipY) / (baseY - tipY);
    const col = t < .45 ? mix(AMETHYST[0], AMETHYST[1], t / .45) : mix(AMETHYST[1], AMETHYST[2], (t - .45) / .55);
    for (let x = Math.floor(cx - half); x <= cx + half; x++) {
      let cc = col;
      const edge = (x - (cx - half)) / Math.max(half * 2, 1);
      if (edge < .16) cc = mix(col, [255, 255, 255], .45);
      else if (edge > .86) cc = mix(col, [30, 8, 60], .28);
      put(x, y, cc[0], cc[1], cc[2], 255);
    }
  }
  for (let y = Math.floor(tipY); y <= baseY; y++) {
    const half = y < shoulder ? halfW * (y - tipY) / (halfW * 1.7) : halfW;
    put(cx - half + 1, y, 255, 255, 255, 110);
  }
}
function sparkle(cx, cy, r, a) {
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    const d = Math.hypot(x, y) / r;
    const star = Math.pow(Math.abs(x) / r, .55) + Math.pow(Math.abs(y) / r, .55);
    if (d <= 1 && star <= 1) put(cx + x, cy + y, 255, 255, 255, a * (1 - d * .5));
  }
}

// ---------- compose the scene ----------
// velvet backdrop, lighter at the top left like the game board
for (let y = 0; y < FH; y++) {
  const k = y / FH;
  const col = mix(VELVET, VELVET_DEEP, k * .9);
  for (let x = 0; x < FW; x++) put(x, y, col[0], col[1], col[2], 255);
}
// warm glow behind the crystals
for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
  const d = Math.hypot(x - 290, y - 250);
  if (d > 320) continue;
  const a = 46 * (1 - d / 320);
  if (a > 1) put(x, y, 166, 107, 232, a);
}
// gold hairline frame, like the board surround
for (let y = 26; y < FH - 26; y++) for (let x = 26; x < FW - 26; x++) {
  const nearL = x < 30, nearR = x > FW - 31, nearT = y < 30, nearB = y > FH - 31;
  if (nearL || nearR || nearT || nearB) put(x, y, GOLD[0], GOLD[1], GOLD[2], 120);
}
// crystal cluster on the left
shard(150, 236, 424, 34);
shard(330, 218, 424, 34);
shard(240, 128, 424, 62);
sparkle(120, 150, 16, 210);
sparkle(390, 130, 12, 190);
sparkle(150, 330, 9, 160);
sparkle(360, 350, 8, 150);
// title: SPLASH MATCH (5x7 font, scale 9); shadow first, then fill
drawText('SPLASH', 548, 170, 9, [3, 10, 30, 120]);
drawText('MATCH', 548, 250, 9, [3, 10, 30, 120]);
drawText('SPLASH', 544, 164, 9, [255, 255, 255]);
drawText('MATCH', 544, 244, 9, GOLD_LIGHT);
drawText('PLAY NOW', 548, 372, 5, [226, 200, 255]);
// gold rule under the title, then a small caption strip
for (let x = 548; x < 940; x++) {
  const a = 200 * (1 - Math.abs(x - 744) / 200);
  for (let y = 340; y < 344; y++) put(x, y, GOLD[0], GOLD[1], GOLD[2], a);
}

// safe-zone guides note: keep title inside the middle 60% per Play guidance
const out = path.join(__dirname, '..', 'store-assets', 'feature-graphic-1024x500.png');
writePNG(out, FW, FH, frame);
console.log('✓ store-assets/feature-graphic-1024x500.png (1024x500)');
