/* Copies the web app next to the desktop shell before packaging.
   Runs as the package's postinstall so a plain `npm install` in windows/ is
   enough to produce a complete app folder.

   0.9.196: the mushaf is no longer bundled. The Quran pages and the typeset
   print data were 289 MB of the 355 MB Windows build, and the app already reads
   both from the quran-data tag over the network, which is how the TV, the phone
   and the hosted copy work. One file stays on disk: quran/cover.png, because
   the Quran landing page draws it from the package (js/quran.js:413) and there
   is no remote fallback for it. Everything else under quran/ is left out.

   What that means for a build: if the quran-data tag or the network is not
   reachable, the mushaf says so on the page with the URL and the HTTP status
   instead of drawing a blank, and the rest of the app is unaffected. */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const dest = path.join(__dirname, 'app');
const items = ['index.html', 'appinfo.json', 'manifest.webmanifest', 'js', 'css', 'fonts', 'assets'];
const keepOnly = ['quran/cover.png'];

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

/* anything an earlier build left in app/quran goes, so a stale 289 MB folder
   can never ride along in a package again */
const quranDest = path.join(dest, 'quran');
if (fs.existsSync(quranDest)) fs.rmSync(quranDest, { recursive: true, force: true });

for (const rel of keepOnly) {
  const from = path.join(root, rel);
  if (!fs.existsSync(from)) {
    console.error('ERROR: ' + rel + ' is missing; the Quran cover would be blank');
    process.exit(1);
  }
  const to = path.join(dest, rel);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
  console.log('copied:', rel, fs.statSync(to).size + ' bytes');
}

/* the check that matters now: the app must be complete, and the mushaf must
   NOT be in the package */
const need = ['index.html', 'js/app.js', 'js/quran.js', 'js/quran-print.js', 'css/app.css', 'quran/cover.png'];
const missing = need.filter((r) => !fs.existsSync(path.join(dest, r)));
if (missing.length) {
  console.error('ERROR: the app folder is incomplete: ' + missing.join(', '));
  process.exit(1);
}
const bundled = [];
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else bundled.push(path.relative(dest, p).split(path.sep).join('/'));
  }
})(quranDest);
const heavy = bundled.filter((r) => r !== 'quran/cover.png');
if (heavy.length) {
  console.error('ERROR: the mushaf is still in the package: ' + heavy.slice(0, 5).join(', '));
  process.exit(1);
}
console.log('quran bundled:', bundled.join(', ') || '(nothing)');
