/* Copies the web app next to the desktop shell before packaging.
   Runs as the package's postinstall so a plain `npm install` in windows/ is
   enough to produce a complete app folder, including the Quran pages. */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const dest = path.join(__dirname, 'app');
const items = ['index.html', 'appinfo.json', 'manifest.webmanifest', 'js', 'css', 'fonts', 'assets', 'quran'];

fs.mkdirSync(dest, { recursive: true });
for (const name of items) {
  const from = path.join(root, name);
  if (!fs.existsSync(from)) {
    console.log('skip (missing):', name);
    continue;
  }
  fs.cpSync(from, path.join(dest, name), { recursive: true });
  console.log('copied:', name);
}
const pages = path.join(dest, 'quran', 'pages');
const count = fs.existsSync(pages) ? fs.readdirSync(pages).filter((f) => f.endsWith('.jpg')).length : 0;
console.log('quran pages copied:', count);
if (count !== 604) {
  console.error('ERROR: expected 604 quran pages, found ' + count);
  process.exit(1);
}
