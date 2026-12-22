// Значок приложения без внешних зависимостей: PNG и ICO из кода.
import { mkdirSync, writeFileSync } from "node:fs";
import { deflateSync, crc32 } from "node:zlib";

const S = 256;
const raw = Buffer.alloc((S * 4 + 1) * S);
const segment = (px, py, ax, ay, bx, by) => {
  const t = Math.max(0, Math.min(1, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
  return Math.hypot(px - ax - t * (bx - ax), py - ay - t * (by - ay));
};
for (let y = 0; y < S; y++) {
  for (let x = 0; x < S; x++) {
    const r = 56;
    const inside = Math.hypot(x - Math.max(8 + r, Math.min(247 - r, x)), y - Math.max(8 + r, Math.min(247 - r, y))) <= r;
    const tick = Math.min(segment(x, y, 68, 134, 112, 176), segment(x, y, 112, 176, 192, 88)) <= 15;
    const color = !inside ? [0, 0, 0, 0] : tick ? [255, 255, 255, 255] : [59, 110, 246, 255];
    raw.set(color, y * (S * 4 + 1) + 1 + x * 4);
  }
}
const chunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body) >>> 0, body.length + 4);
  return out;
};
const header = Buffer.alloc(13);
header.writeUInt32BE(S, 0);
header.writeUInt32BE(S, 4);
header.set([8, 6, 0, 0, 0], 8);
const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", header), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);

const ico = Buffer.alloc(22);
ico.writeUInt16LE(1, 2);
ico.writeUInt16LE(1, 4);
ico.writeUInt16LE(1, 10);
ico.writeUInt16LE(32, 12);
ico.writeUInt32LE(png.length, 14);
ico.writeUInt32LE(22, 18);

mkdirSync("src-tauri/icons", { recursive: true });
writeFileSync("src-tauri/icons/icon.png", png);
writeFileSync("src-tauri/icons/icon.ico", Buffer.concat([ico, png]));
