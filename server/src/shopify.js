'use strict';
/* Shopify is the first marketplace that proves a seller, because its OAuth takes an afternoon
   to get, not weeks. Read-only scope. The access key is sealed by vault.js, bound to its store
   row, and never returned by any route. Nothing here writes to the shop.

     BR_SHOPIFY_KEY      the app's client id
     BR_SHOPIFY_SECRET   its secret, in .env only
     BR_BASE_URL         where this server answers, e.g. https://app.backroom.example */
const crypto = require('node:crypto');
const SCOPE = 'read_products';

const config = () => { const key = String(process.env.BR_SHOPIFY_KEY || '').trim(), secret = String(process.env.BR_SHOPIFY_SECRET || ''); return key && secret ? { key, secret, base: String(process.env.BR_BASE_URL || 'http://localhost:3100').replace(/\/$/, '') } : null };
const shopOk = s => /^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(String(s || '').toLowerCase());

function startUrl(shop, state) {
  const c = config(); if (!c) return null;
  const u = new URL(`https://${shop}/admin/oauth/authorize`);
  u.searchParams.set('client_id', c.key); u.searchParams.set('scope', SCOPE); u.searchParams.set('redirect_uri', c.base + '/api/stores/shopify/callback'); u.searchParams.set('state', state);
  return u.toString();
}
/* Shopify signs the callback query with the secret: every parameter but hmac, sorted, joined with &. */
function verify(query) {
  const c = config(); if (!c || !query.hmac) return false;
  const msg = Object.keys(query).filter(k => k !== 'hmac' && k !== 'signature').sort().map(k => `${k}=${query[k]}`).join('&');
  const want = crypto.createHmac('sha256', c.secret).update(msg).digest('hex');
  return want.length === String(query.hmac).length && crypto.timingSafeEqual(Buffer.from(want), Buffer.from(String(query.hmac)));
}
async function exchange(shop, code) {
  const c = config();
  const r = await fetch(`https://${shop}/admin/oauth/access_token`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ client_id: c.key, client_secret: c.secret, code }) });
  if (!r.ok) throw new Error(`Shopify refused the code (${r.status}).`);
  const { access_token } = await r.json();
  const s = await fetch(`https://${shop}/admin/api/2025-10/shop.json`, { headers: { 'X-Shopify-Access-Token': access_token } });
  if (!s.ok) throw new Error(`Shopify would not name the shop (${s.status}).`);
  const { shop: info } = await s.json();
  return { token: access_token, name: info.name || shop };
}
module.exports = { configured: () => !!config(), shopOk, startUrl, verify, exchange, SCOPE };
