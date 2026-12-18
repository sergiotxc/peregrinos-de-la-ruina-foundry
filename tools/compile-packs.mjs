/**
 * Compila los compendios: packs-src/<compendio>/*.json  ->  packs/<compendio> (LevelDB).
 * Uso: npm run build:packs   (requiere `npm install`; cierra Foundry antes de compilar en local)
 */
import fs from "node:fs";
import path from "node:path";
import { compilePack } from "@foundryvtt/foundryvtt-cli";

const src = "packs-src", dest = "packs";
for (const pack of fs.readdirSync(src)) {
  const out = path.join(dest, pack);
  fs.rmSync(out, { recursive: true, force: true });
  await compilePack(path.join(src, pack), out, { log: false, recursive: false });
  console.log("compilado", pack);
}
