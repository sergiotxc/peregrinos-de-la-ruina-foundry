import { compilePack } from "@foundryvtt/foundryvtt-cli";
import fs from "fs"; import path from "path";
const [src, dest] = process.argv.slice(2);
for (const pack of fs.readdirSync(src)) {
  const out = path.join(dest, pack);
  fs.rmSync(out, { recursive: true, force: true });
  await compilePack(path.join(src, pack), out, { log: false, recursive: false });
  console.log("compilado", pack);
}
