/**
 * Comprobaciones de integridad del repositorio. Uso: node tools/validate.mjs
 * - system.json y lang/*.json son JSON válido y los archivos que declaran existen.
 * - Todo compendio declarado tiene su carpeta de datos fuente en packs-src/.
 * - Toda ruta «systems/<id>/…» citada en el código, las plantillas, los estilos y los datos apunta a un archivo real.
 */
import fs from "node:fs";
import path from "node:path";

const errors = [];
const exists = p => fs.existsSync(p);
const read = p => fs.readFileSync(p, "utf8");
const fail = msg => errors.push(msg);

const manifest = JSON.parse(read("system.json"));
for (const key of ["id", "title", "version", "compatibility", "esmodules", "packs"]) {
  if (!manifest[key]) fail(`system.json: falta «${key}»`);
}
for (const f of [...manifest.esmodules, ...(manifest.styles ?? []), ...manifest.languages.map(l => l.path), manifest.license]) {
  if (!exists(f)) fail(`system.json declara «${f}», que no existe`);
}
for (const f of fs.readdirSync("lang")) JSON.parse(read(path.join("lang", f)));

for (const pack of manifest.packs) {
  const dir = path.join("packs-src", pack.name);
  if (!exists(dir) || !fs.readdirSync(dir).some(f => f.endsWith(".json"))) fail(`El compendio «${pack.name}» no tiene datos en ${dir}`);
}

const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
  const p = path.join(dir, e.name);
  if (["node_modules", "packs", ".git"].includes(e.name)) return [];
  return e.isDirectory() ? walk(p) : [p];
});
const refRe = new RegExp(`systems/${manifest.id}/([\\w./-]+\\.(?:mjs|hbs|png|webp|json|css|svg|ogg|woff2|html))`, "g");
for (const file of walk(".").filter(f => /\.(mjs|hbs|css|json|html|py)$/.test(f))) {
  for (const [, ref] of read(file).matchAll(refRe)) {
    if (!exists(ref)) fail(`${file}: cita «${ref}», que no existe`);
  }
}

if (errors.length) {
  console.error(errors.map(e => `✗ ${e}`).join("\n"));
  process.exit(1);
}
console.log("OK: manifiesto, rutas y compendios coherentes.");
