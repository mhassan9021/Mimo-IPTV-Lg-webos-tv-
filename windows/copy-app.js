/* Copies the web app next to the desktop shell before packaging.
   Runs as the package's postinstall so a plain `npm install` in windows/ is
   enough to produce a complete app folder.

   0.9.180: the app draws most pages from the typeset print data and only a few
   from the page scans, so the desktop package ships the scans it actually
   draws, the same set the webOS package carries, instead of all 604. The check
   that used to be a count of 604 scans is now the real question: for every page
   the app can open, is what that page draws present in the package. */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const dest = path.join(__dirname, 'app');
/* 0.9.231: the hosted entry is a loader that asks for version.json; a desktop
   package has no host to ask, so the package carries the app document as
   index.html, exactly as the ipk and the wgt do. */
const items = ['app.html', 'appinfo.json', 'manifest.webmanifest', 'js', 'css', 'fonts', 'assets', 'quran'];

fs.mkdirSync(dest, { recursive: true });
/* the raw page scans and the qcf page map are build inputs, not runtime files:
   the webOS package leaves them out too, so the desktop package matches it. */
const notRuntime = ['quran/data/raw', 'quran/data/qcf-pages.json'];
const keepOnlyRuntime = (src) => {
  const rel = path.relative(root, src).split(path.sep).join('/');
  return !notRuntime.some((p) => rel === p || rel.startsWith(p + '/'));
};

for (const name of items) {
  const from = path.join(root, name);
  if (!fs.existsSync(from)) {
    console.log('skip (missing):', name);
    continue;
  }
  const to = path.join(dest, name === 'app.html' ? 'index.html' : name);
  fs.cpSync(from, to, { recursive: true, filter: keepOnlyRuntime });
  console.log('copied:', name);
}

/* the desktop workflow copies the whole quran folder into app/ before this runs,
   so the two build-only paths have to be removed here as well as skipped above,
   otherwise the copy made by that earlier step is what ends up in the package. */
for (const rel of notRuntime) {
  const target = path.join(dest, rel);
  if (fs.existsSync(target)) {
    fs.rmSync(target, { recursive: true, force: true });
    console.log('removed:', rel);
  }
}

const PAGES = 604;
const pagesDir = path.join(dest, 'quran', 'pages');
const printDir = path.join(dest, 'quran', 'data', 'print');
const scanFile = (p) => path.join(pagesDir, p + '.jpg');

/* pages 1 and 2 are the printed frontispiece and are always the scan; every
   other page is the scan only when its print record says so. */
const keep = new Set([1, 2]);
const haveRecord = new Set();
const problems = [];

for (const fn of fs.readdirSync(printDir)) {
  if (!fn.endsWith('.js')) continue;
  const src = fs.readFileSync(path.join(printDir, fn), 'utf8');
  let rec;
  try {
    rec = JSON.parse(src.slice(src.indexOf('{"p"'), src.lastIndexOf('}') + 1));
  } catch (e) {
    problems.push('print record ' + fn + ' does not parse: ' + e.message);
    continue;
  }
  if (typeof rec.p !== 'number') {
    problems.push('print record ' + fn + ' has no page number');
    continue;
  }
  haveRecord.add(rec.p);
  if (rec.scan) keep.add(rec.p);
}

/* every page must be drawable: either its scan is kept, or its print record is
   there to typeset it from. Anything else is caught here, not on his machine. */
for (let p = 1; p <= PAGES; p++) {
  const needsScan = keep.has(p);
  if (needsScan && !fs.existsSync(scanFile(p))) {
    problems.push('page ' + p + ' is drawn from its scan but quran/pages/' + p + '.jpg is missing');
  }
  if (!needsScan && !haveRecord.has(p)) {
    problems.push('page ' + p + ' has neither a scan to draw nor a print record to typeset it from');
  }
}

if (problems.length) {
  console.error('ERROR: the page set is incomplete:');
  for (const m of problems.slice(0, 10)) console.error('  ' + m);
  if (problems.length > 10) console.error('  ... and ' + (problems.length - 10) + ' more');
  process.exit(1);
}

let removed = 0;
for (const f of fs.readdirSync(pagesDir)) {
  if (!f.endsWith('.jpg')) continue;
  if (keep.has(parseInt(f, 10))) continue;
  fs.unlinkSync(path.join(pagesDir, f));
  removed++;
}
const left = fs.readdirSync(pagesDir).filter((f) => f.endsWith('.jpg')).length;
console.log('page scans kept:', left, 'of ' + PAGES + ', removed', removed + ', typeset pages', haveRecord.size - keep.size);
if (left !== keep.size) {
  console.error('ERROR: expected ' + keep.size + ' page scans, found ' + left);
  process.exit(1);
}
