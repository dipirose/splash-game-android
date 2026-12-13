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
function drawFish(cx, cy, RX, RY, flip) {
  const s = flip ? -1 : 1;
  for (let y = -RY; y <= RY; y++) for (let x = -RX; x <= RX; x++) {
    if ((x * x) / (RX * RX) + (y * y) / (RY * RY) <= 1) put(cx + s * x, cy + y, 255, 140, 66, 255);
  }
  for (let y = -RY * .7; y <= RY * .7; y++) for (let x = 0; x <= RX * .5; x++) {
    if (x / (RX * .5) > Math.abs(y) / (RY * .7)) continue;
    put(cx - s * (RX + 8) - s * -x, cy + y, 255, 140, 66, 255);
  }
  fillCircle(cx + s * RX * .42, cy - RY * .2, RY * .24, [255, 255, 255]);
  fillCircle(cx + s * RX * .47, cy - RY * .2, RY * .12, [34, 34, 34]);
  for (let y = -RY; y <= RY; y++) for (let x = -RX; x <= RX; x++) {
    const xx = x + RX * .15;
    if ((xx * xx) / ((RX * .8) ** 2) + (y * y) / (RY * RY) <= 1 && Math.abs(xx) < RX * .1)
      put(cx + s * x, cy + y, 255, 190, 120, 255);
  }
}
function drawCrab(cx, cy, R) {
  fillCircle(cx, cy, R, [239, 71, 111]);
  fillCircle(cx - R * .8, cy - R * .55, R * .34, [239, 71, 111]);
  fillCircle(cx + R * .8, cy - R * .55, R * .34, [239, 71, 111]);
  fillCircle(cx - R * .3, cy - R * .2, R * .14, [255, 255, 255]);
  fillCircle(cx + R * .3, cy - R * .2, R * .14, [255, 255, 255]);
  fillCircle(cx - R * .28, cy - R * .2, R * .06, [34, 34, 34]);
  fillCircle(cx + R * .32, cy - R * .2, R * .06, [34, 34, 34]);
  for (let i = -2; i <= 2; i++) {
    for (let t = 0; t < R * .8; t++) {
      put(cx + i * R * .35 + Math.sin(t * .12) * 4, cy + R * .6 + t * .5, 239, 71, 111, 255);
    }
  }
}
function drawStar(cx, cy, R, col) {
  for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
    const d = Math.hypot(x, y);
    if (d > R) continue;
    const a = Math.atan2(y, x);
    const spikes = Math.abs(Math.cos(2.5 * (a + Math.PI / 2)));
    if (d < R * (.45 + .55 * spikes)) put(cx + x, cy + y, col[0], col[1], col[2], 255);
  }
}

// ---------- compose the scene ----------
// ocean gradient
for (let y = 0; y < FH; y++) {
  const t = y / FH;
  let r, g, b;
  if (t < .5) { const k = t / .5; r = 14 + (6 - 14) * k; g = 93 + (55 - 93) * k; b = 127 + (92 - 127) * k; }
  else { const k = (t - .5) / .5; r = 6 + (3 - 6) * k; g = 55 + (37 - 55) * k; b = 92 + (63 - 92) * k; }
  for (let x = 0; x < FW; x++) put(x, y, r, g, b, 255);
}
// light rays
for (let i = 0; i < 4; i++) {
  const bx = 140 + i * 250;
  for (let t = 0; t < 1; t += .002) {
    const x = bx + t * 70, y = t * FH;
    for (let w = -14; w <= 14; w++) put(x + w * (1 + t), y, 207, 239, 255, 26);
  }
}
// bubbles
for (const [bx, by, br] of [[110, 120, 12], [210, 70, 8], [830, 90, 14], [920, 180, 9], [700, 60, 7], [520, 430, 10], [90, 380, 9]]) {
  for (let y = -br; y <= br; y++) for (let x = -br; x <= br; x++) {
    const d = Math.hypot(x, y);
    if (d <= br && d > br * .55) put(bx + x, by + y, 255, 255, 255, 95);
  }
}
// seaweed floor
for (let i = 0; i < 14; i++) {
  const bx = 40 + i * 76;
  for (let t = 0; t < 1; t += .01) {
    const sway = Math.sin(t * 5 + i) * 16;
    for (let w = -5; w <= 5; w++) put(bx + sway + w, FH - t * 90, 29, 122, 95, 150);
  }
}
// wave crest strip at the bottom
for (let x = 0; x < FW; x++) {
  const crestY = 462 + Math.sin(x / 26) * 7;
  for (let y = crestY; y < FH; y++) put(x, y, 190, 240, 255, 70);
}
// cast: big fish (mascot), crab buddy, star power-up, tiny school
drawFish(200, 250, 120, 84, false);
drawFish(490, 130, 46, 32, true);
drawCrab(850, 330, 62);
drawStar(690, 320, 52, [255, 209, 102]);
drawStar(770, 240, 30, [255, 209, 102]);
for (const [sx, sy, ss] of [[380, 400, .5], [420, 385, .4], [455, 402, .45], [492, 388, .38]]) {
  for (let y = -14 * ss; y <= 14 * ss; y++) for (let x = -20 * ss; x <= 20 * ss; x++) {
    if ((x * x) / ((20 * ss) ** 2) + (y * y) / ((14 * ss) ** 2) <= 1) put(sx + x, sy + y, 255, 255, 255, 120);
  }
}
// title: SPLASH MATCH (5x7 font, scale 9 → glyphs ~63px tall); shadow first, then fill
drawText('SPLASH', 564, 96, 9, [3, 30, 50, 110]);
drawText('MATCH', 564, 176, 9, [3, 30, 50, 110]);
drawText('SPLASH', 560, 90, 9, [255, 255, 255]);
drawText('MATCH', 560, 170, 9, [75, 225, 236]);
drawText('DIVE IN!', 566, 252, 5, [255, 217, 61]);

// safe-zone guides note: keep title inside the middle 60% per Play guidance
const out = path.join(__dirname, '..', 'store-assets', 'feature-graphic-1024x500.png');
writePNG(out, FW, FH, frame);
console.log('✓ store-assets/feature-graphic-1024x500.png (1024x500)');
