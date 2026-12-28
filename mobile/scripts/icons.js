/* Draws Backroom's icon into the Android and iOS projects. Run after `cap add`. Needs Playwright. */
const { chromium } = require('playwright'), fs = require('node:fs'), path = require('node:path');
const W = path.join(__dirname, '..', '..', 'web', 'icons'), R = path.join(__dirname, '..', 'android', 'app', 'src', 'main', 'res');
const svg = f => 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(W, f)).toString('base64');
const ROUND = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="#d94f28"/><path d="M33 90V50a17 17 0 0 1 34 0v40z" fill="#faf6f0"/><circle cx="55" cy="64" r="5" fill="#d94f28"/></svg>`;
const FG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108"><path d="M43 80V52a11 11 0 0 1 22 0v28z" fill="#faf6f0"/><circle cx="57.5" cy="64" r="3.4" fill="#d94f28"/></svg>`;
const SQ = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#d94f28"/><path d="M36 86V52a14 14 0 0 1 28 0v34z" fill="#faf6f0"/><circle cx="54" cy="66" r="4.2" fill="#d94f28"/></svg>`;
const D = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  const draw = async (src, n, out) => { await p.setViewportSize({ width: n, height: n }); await p.setContent(`<body style="margin:0;background:transparent"><img src="${src}" width="${n}" height="${n}"></body>`); await p.screenshot({ path: out, omitBackground: true }) };
  for (const [d, k] of Object.entries(D)) {
    const dir = path.join(R, 'mipmap-' + d);
    await draw(svg('icon.svg'), 48 * k, path.join(dir, 'ic_launcher.png'));
    await draw('data:image/svg+xml;base64,' + Buffer.from(ROUND).toString('base64'), 48 * k, path.join(dir, 'ic_launcher_round.png'));
    await draw('data:image/svg+xml;base64,' + Buffer.from(FG).toString('base64'), 108 * k, path.join(dir, 'ic_launcher_foreground.png'));
  }
  fs.writeFileSync(path.join(R, 'values', 'ic_launcher_background.xml'), '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#D94F28</color>\n</resources>\n');
  await draw('data:image/svg+xml;base64,' + Buffer.from(SQ).toString('base64'), 1024, path.join(__dirname, '..', 'ios', 'App', 'App', 'Assets.xcassets', 'AppIcon.appiconset', 'AppIcon-512@2x.png'));
  await b.close(); console.log('icons drawn');
})();
