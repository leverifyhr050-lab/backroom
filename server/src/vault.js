'use strict';
/* Access keys a platform hands over after the person presses Approve on the
   platform's own screen. They are sealed with AES-256-GCM before they touch the
   database, and opened only in memory, only to make a call. The secret that
   seals them lives in BR_TOKEN_KEY in .env, never in the database, so a copied
   database alone opens nothing.

   BR_TOKEN_KEY is 32 random bytes, written as 64 hex characters. Make one with:
     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   Losing it means every connection has to be made again. Changing it does too. */
const crypto = require('crypto');

function key() {
  const raw = String(process.env.BR_TOKEN_KEY || '').trim();
  return /^[0-9a-fA-F]{64}$/.test(raw) ? Buffer.from(raw, 'hex') : null;
}

/** Can keys be sealed? Read each time, so a changed .env needs no code change. */
function ready() {
  if (key()) return { ok: true };
  return { ok: false, message: process.env.BR_TOKEN_KEY
    ? 'BR_TOKEN_KEY in .env is not 64 hex characters, so nothing can be saved safely. Make a new one with the command in .env.example, then restart the server.'
    : 'BR_TOKEN_KEY is not set in .env, so an access key could not be saved safely. Add it with the command in .env.example, then restart the server.' };
}

/** Seal any JSON value. The store row is bound in, so a sealed
    key copied onto another channel's row will not open. */
function seal(value, bound) {
  const k = key();
  if (!k) throw new Error('BR_TOKEN_KEY is not set');
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', k, iv);
  c.setAAD(Buffer.from(String(bound)));
  const body = Buffer.concat([c.update(JSON.stringify(value), 'utf8'), c.final()]);
  return ['v1', iv.toString('base64url'), c.getAuthTag().toString('base64url'), body.toString('base64url')].join('.');
}

/** Open a sealed value, or null if it was sealed with another key or changed. */
function open(text, bound) {
  const k = key();
  const [v, iv, tag, body] = String(text || '').split('.');
  if (!k || v !== 'v1' || !body) return null;
  try {
    const d = crypto.createDecipheriv('aes-256-gcm', k, Buffer.from(iv, 'base64url'));
    d.setAAD(Buffer.from(String(bound)));
    d.setAuthTag(Buffer.from(tag, 'base64url'));
    return JSON.parse(Buffer.concat([d.update(Buffer.from(body, 'base64url')), d.final()]).toString('utf8'));
  } catch { return null; }
}

module.exports = { ready, seal, open };
