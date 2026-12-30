/**
 * Extrait les 9 fichiers natifs fusionnés dans public/assets/aistudio/l-flamingo-v11.js
 * vers un dossier prêt pour Cargo / Gradle / GitHub Actions.
 *
 * Usage : node scripts/extract-native-host.mjs [dossier-sortie]
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const sourcePath = path.resolve('public/assets/aistudio/l-flamingo-v11.js');
const outDir = path.resolve(process.argv[2] || 'native-build');

if (!fs.existsSync(sourcePath)) {
  console.error(`Fichier introuvable : ${sourcePath}`);
  process.exit(1);
}

const code = fs.readFileSync(sourcePath, 'utf8');
const sandbox = {
  console,
  Math,
  Date,
  Map,
  Set,
  WeakMap,
  WeakSet,
  Array,
  Object,
  String,
  Number,
  Boolean,
  RegExp,
  Error,
  TypeError,
  RangeError,
  Symbol,
  Promise,
  Proxy,
  Reflect,
  JSON,
  Uint8Array,
  Int32Array,
  Float32Array,
  Uint32Array,
  DataView,
  ArrayBuffer,
  TextEncoder,
  TextDecoder,
  URL,
  URLSearchParams,
  queueMicrotask,
  setTimeout,
  clearTimeout,
  setInterval,
  clearInterval,
  performance: { now: () => Date.now() },
  btoa: (s) => Buffer.from(s, 'binary').toString('base64'),
  atob: (s) => Buffer.from(s, 'base64').toString('binary'),
  BroadcastChannel: class {
    constructor(name) {
      this.name = name;
    }
    postMessage() {}
    close() {}
  },
};
sandbox.globalThis = sandbox;
sandbox.window = sandbox;
sandbox.self = sandbox;

vm.createContext(sandbox);
vm.runInContext(code, sandbox);

const engine = sandbox.LFlamingo;
if (!engine || typeof engine.extraireBundleHoteNatif !== 'function') {
  console.error('extraireBundleHoteNatif() introuvable dans l-flamingo-v11.js');
  process.exit(1);
}

const bundle = engine.extraireBundleHoteNatif();
fs.mkdirSync(outDir, { recursive: true });

let count = 0;
for (const [relPath, meta] of Object.entries(bundle.files)) {
  // Sécurité : bloque toute sortie hors de outDir
  const target = path.resolve(outDir, relPath);
  if (!target.startsWith(outDir + path.sep)) {
    throw new Error(`Chemin invalide dans le bundle : ${relPath}`);
  }
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, meta.content, 'utf8');
  console.log(`  [+] ${relPath} (${meta.bytes} o, étape ${meta.step})`);
  count++;
}

// Copie également le moteur JS principal à côté du binaire / bootstrap-host.js
fs.copyFileSync(sourcePath, path.join(outDir, 'l-flamingo-v11.js'));
console.log(`  [+] l-flamingo-v11.js (${fs.statSync(sourcePath).size} o)`);
console.log(`OK : ${count} fichiers natifs + l-flamingo-v11.js extraits dans ${outDir}`);
