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

// ---------- the icon: wave gradient + orange fish + bubble ----------
function drawIcon(size) {
  const c = makeCanvas(size);
  const u = size / 512; // design at 512, scale everything

  // circular ocean background
  fillCircle(c, size / 2, size / 2, size / 2, [11, 79, 108]);          // deep top
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (Math.hypot(x - size / 2, y - size / 2) > size / 2) continue;
      const t = y / size;
      let r, g, b;
      if (t < .55) { // sky-to-water band
        const k = t / .55;
        r = 14 + (75 - 14) * k; g = 93 + (194 - 93) * k; b = 127 + (232 - 127) * k;
      } else {      // deep water
        const k = (t - .55) / .45;
        r = 3 + (11 - 3) * k; g = 37 + (79 - 37) * k; b = 63 + (108 - 63) * k;
      }
      put(c, x, y, r, g, b, 255);
    }
  }

  // bubbles
  const bubble = (bx, by, rad) => {
    for (let y = -rad; y <= rad; y++) for (let x = -rad; x <= rad; x++) {
      const d = Math.hypot(x, y);
      if (d <= rad && d > rad * .55) put(c, bx + x, by + y, 255, 255, 255, 90);
    }
  };
  bubble(140 * u, 150 * u, 16 * u);
  bubble(390 * u, 120 * u, 11 * u);
  bubble(360 * u, 380 * u, 14 * u);

  // fish body (orange ellipse)
  const cx = 256 * u, cy = 268 * u, RX = 150 * u, RY = 105 * u;
  for (let y = -RY; y <= RY; y++) for (let x = -RX; x <= RX; x++) {
    if ((x * x) / (RX * RX) + (y * y) / (RY * RY) <= 1) put(c, cx + x, cy + y, 255, 140, 66, 255);
  }
  // tail
  for (let y = -70 * u; y <= 70 * u; y++) for (let x = 0; x <= 75 * u; x++) {
    if (x / (75 * u) > Math.abs(y) / (70 * u)) continue;
    put(c, cx - RX - 8 * u + x, cy + y, 255, 140, 66, 255);
  }
  // fin
  for (let y = 0; y < 45 * u; y++) for (let x = 0; x < 40 * u; x++) {
    if (x + y > 48 * u) continue;
    put(c, cx - 20 * u + x, cy - RY + 14 * u + y - x * .3, 230, 105, 40, 255);
  }
  // eye
  fillCircle(c, cx + 62 * u, cy - 22 * u, 26 * u, [255, 255, 255]);
  fillCircle(c, cx + 70 * u, cy - 22 * u, 13 * u, [34, 34, 34]);
  // smile
  for (let t = 0; t < 1; t += .01) {
    const sx = cx + 34 * u + Math.cos(Math.PI * (1 + t)) * 0 + t * 44 * u;
    const sy = cy + 30 * u + Math.sin(t * Math.PI) * 14 * u;
    fillCircle(c, sx, sy, 3.2 * u, [122, 62, 20]);
  }
  // stripe
  for (let y = -RY; y <= RY; y++) for (let x = -RX; x <= RX; x++) {
    const xx = x + 20 * u;
    if ((xx * xx) / ((RX * .8) * (RX * .8)) + (y * y) / (RY * RY) <= 1 && Math.abs(xx) < 14 * u) {
      put(c, cx + x, cy + y, 255, 190, 120, 255);
    }
  }

  // wave crest across the lower third
  for (let x = 0; x < size; x++) {
    const crestY = 356 * u + Math.sin(x / (34 * u)) * 10 * u;
    for (let y = crestY; y < Math.min(size, crestY + 26 * u); y++) {
      if (Math.hypot(x - size / 2, y - size / 2) > size / 2) continue;
      put(c, x, y, 190, 240, 255, 150);
    }
  }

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
    const t = y / h;
    let r, g, b;
    if (t < .55) { const k = t / .55; r = 14 + (75 - 14) * k; g = 93 + (194 - 93) * k; b = 127 + (232 - 127) * k; }
    else { const k = (t - .55) / .45; r = 3 + (11 - 3) * k; g = 37 + (79 - 37) * k; b = 63 + (108 - 63) * k; }
    for (let x = 0; x < w; x++) putWH(c, x, y, r, g, b, 255);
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
