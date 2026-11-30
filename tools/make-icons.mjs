// One-off dev script (not part of the app): renders PNG icons with zero dependencies.
// Usage: node tools/make-icons.mjs   → writes icons/*.png
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const BG = [0x12, 0x12, 0x12], PURPLE = [0xbb, 0x86, 0xfc], TEAL = [0x03, 0xda, 0xc6];

// Stopwatch: ring + top button + hand. `k` scales content (maskable keeps it inside the safe zone).
function shade(x, y, k) {
  const dx = (x - 0.5) / k, dy = (y - 0.54) / k;
  const r = Math.hypot(dx, dy);
  if (r > 0.3 && r < 0.38) return PURPLE;
  if (Math.abs(dx) < 0.05 && dy < -0.4 && dy > -0.48) return PURPLE;
  // hand from center to ~1 o'clock
  const ang = (-60 * Math.PI) / 180, hx = Math.cos(ang), hy = Math.sin(ang);
  const along = dx * hx + dy * hy, perp = Math.abs(-dx * hy + dy * hx);
  if (along > -0.03 && along < 0.24 && perp < 0.035) return TEAL;
  if (r < 0.06) return TEAL;
  return BG;
}

function png(size, k) {
  const SS = 4, raw = Buffer.alloc(size * (size * 3 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      const acc = [0, 0, 0];
      for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) {
        const c = shade((x + (sx + 0.5) / SS) / size, (y + (sy + 0.5) / SS) / size, k);
        acc[0] += c[0]; acc[1] += c[1]; acc[2] += c[2];
      }
      const o = y * (size * 3 + 1) + 1 + x * 3;
      for (let i = 0; i < 3; i++) raw[o + i] = Math.round(acc[i] / (SS * SS));
    }
  }
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 2; // 8-bit RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0)),
  ]);
}

function crc32(buf) {
  let c = ~0;
  for (const b of buf) { c ^= b; for (let i = 0; i < 8; i++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); }
  return ~c >>> 0;
}

writeFileSync(new URL('../icons/icon-192.png', import.meta.url), png(192, 1));
writeFileSync(new URL('../icons/icon-512.png', import.meta.url), png(512, 1));
writeFileSync(new URL('../icons/icon-maskable-512.png', import.meta.url), png(512, 0.75));
console.log('icons written');
