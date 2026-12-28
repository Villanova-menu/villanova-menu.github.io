// Makes the QR code in qr/ and reads it back the way phones see it.
import { mkdir } from "node:fs/promises";
import jsQR from "jsqr";
import QRCode from "qrcode";
import sharp, { type Sharp } from "sharp";

const url = "https://villanova-menu.github.io/";
const svgFile = "qr/villanova-menu-qr.svg";
const pngFile = "qr/villanova-menu-qr.png";
const quietZone = 4;

/** The highest error correction leaves room for the logo in the middle. */
function drawQrCode(text: string, logoPng: Buffer): string {
  const { modules } = QRCode.create(text, { errorCorrectionLevel: "H" });
  const size = modules.size + quietZone * 2;

  let gap = Math.round(modules.size * 0.24);
  if ((modules.size - gap) % 2) gap++;
  const gapStart = (modules.size - gap) / 2;
  const inGap = (at: number) => at >= gapStart && at < gapStart + gap;

  let path = "";
  for (let y = 0; y < modules.size; y++)
    for (let x = 0; x < modules.size; x++)
      if (modules.get(y, x) && !(inGap(x) && inGap(y)))
        path += `M${x + quietZone} ${y + quietZone}h1v1h-1z`;

  const at = gapStart + quietZone + 0.5;
  const side = gap - 1;
  const box = `x="${at}" y="${at}" width="${side}" height="${side}"`;
  const logo = `data:image/png;base64,${logoPng.toString("base64")}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="1200" height="1200"><rect width="${size}" height="${size}" fill="#fff"/><path d="${path}" fill="#2c5272" shape-rendering="crispEdges"/><clipPath id="c"><rect ${box} rx="${side / 5}"/></clipPath><image href="${logo}" ${box} clip-path="url(#c)"/></svg>`;
}

async function readQrCode(image: Sharp): Promise<string | undefined> {
  const { data, info } = await image.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return jsQR(new Uint8ClampedArray(data), info.width, info.height)?.data;
}

const logoMark = await sharp("images/logo.png")
  .extract({ left: 163, top: 163, width: 620, height: 620 })
  .resize(400)
  .png()
  .toBuffer();
const svg = drawQrCode(url, logoMark);

await mkdir("qr", { recursive: true });
await Bun.write(svgFile, svg);
await sharp(Buffer.from(svg), { density: 300 }).resize(2000).png().toFile(pngFile);

const conditions: Record<string, (image: Sharp) => Sharp> = {
  full: (image) => image,
  "small, blurred": (image) => image.resize(180).blur(1),
  tilted: (image) => image.resize(500).rotate(17, { background: "#fff" }),
  dim: (image) => image.resize(400).linear(0.45, 20),
};

for (const [name, change] of Object.entries(conditions)) {
  const read = await readQrCode(change(sharp(pngFile)));
  console.log(name, read === url ? "ok" : `FAILED ${read ?? "to read"}`);
  if (read !== url) process.exitCode = 1;
}
