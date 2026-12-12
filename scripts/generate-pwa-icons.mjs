import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const root = process.cwd();
const assets = [
  ["assets/pwa/nexo-192.png.b64", "public/icons/nexo-192.png"],
  ["assets/pwa/nexo-512.png.b64", "public/icons/nexo-512.png"],
];

for (const [source, destination] of assets) {
  const encoded = readFileSync(resolve(root, source), "utf8").trim();
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) {
    throw new Error(`Arquivo de ícone inválido: ${source}`);
  }
  const bytes = Buffer.from(encoded, "base64");
  const expectedSize = source.includes("192") ? 192 : 512;
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  const isRgbaPng = bytes[24] === 8 && bytes[25] === 6;
  if (bytes.length < 100 || bytes.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a" || width !== expectedSize || height !== expectedSize || !isRgbaPng) {
    throw new Error(`O arquivo precisa ser um PNG RGBA ${expectedSize}x${expectedSize}: ${source}`);
  }
  const output = resolve(root, destination);
  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(output, bytes);
}
console.log("Ícones PNG do NEXO preparados.");
