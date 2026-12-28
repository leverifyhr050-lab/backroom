/* Copies ../web into www for the native shell, and points it at the API.
   BR_API_URL is the server's public address, e.g. https://api.backroom.example
   Without it the app opens as the prototype on sample data. */
const fs = require('node:fs'), path = require('node:path');
const src = path.join(__dirname, '..', '..', 'web'), out = path.join(__dirname, '..', 'www');
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(src, out, { recursive: true, filter: f => !/[\\/]test[\\/]?/.test(path.relative(src, f)) });
const api = String(process.env.BR_API_URL || '').replace(/\/$/, '');
if (api && !/^https:\/\//.test(api) && !/^http:\/\/(localhost|10\.0\.2\.2)/.test(api)) { console.error('BR_API_URL must be https:// (or http://10.0.2.2 for the Android emulator).'); process.exit(1) }
fs.writeFileSync(path.join(out, 'config.js'), `/* Written by mobile/scripts/copy-web.js */\nwindow.BR_API = ${JSON.stringify(api)};\n`);
console.log('www ready' + (api ? ', API at ' + api : ', no BR_API_URL: the app opens as the prototype'));
