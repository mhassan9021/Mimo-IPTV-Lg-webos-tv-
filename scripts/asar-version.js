/* Prints the version baked into a packaged app, read from the app.asar itself.
   Usage: node scripts/asar-version.js <path-to-app.asar> [<path-to-quran.js>]
   The second argument is optional: it also reports whether the reciter table
   (EARECS) and the Quran back chain (mshafExit) are present, which is how a
   build is proven to carry the 0.9.196 work rather than a filename claim. */
const fs = require('fs');
const b = fs.readFileSync(process.argv[2]);
const headerSize = b.readUInt32LE(12);
const header = JSON.parse(b.slice(16, 16 + headerSize).toString());
const base = 16 + headerSize;
const found = {};
(function walk(node, prefix) {
  for (const key in node) {
    const value = node[key];
    const path = prefix + '/' + key;
    if (value && typeof value === 'object' && value.files) walk(value.files, path);
    else if (key === 'config.js' || key === 'quran.js') found[path] = value;
  }
})(header.files, '');
const out = {};
for (const path in found) {
  const entry = found[path];
  const start = base + Number(entry.offset);
  const text = b.slice(start, start + Math.min(400000, Number(entry.size || 0))).toString();
  if (path.endsWith('config.js')) out.version = (text.match(/version: *"([0-9.]+)"/) || [])[1];
  if (path.endsWith('quran.js')) {
    out.reciterTable = /var EARECS/.test(text);
    out.backChain = /mshafExit/.test(text);
  }
}
console.log(JSON.stringify(out));
