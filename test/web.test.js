/* The real app in a real browser against the real server. Nothing mocked.
   A seller and a provider sign up through the screens, then a request, a quote, a pick
   and a chat pass between them. Then every screen is opened in live mode, and the same
   page opened from a file must still be the prototype. */
process.env.BR_DB = ':memory:'; process.env.NODE_ENV = 'test';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');
const app = require('../server/src/server');

let srv, U, browser;
const errors = [];
before(async () => {
  await new Promise(r => { srv = app.listen(0, r) }); U = `http://localhost:${srv.address().port}`;
  browser = await chromium.launch(process.env.PV_BROWSER ? { channel: process.env.PV_BROWSER } : {});
});
after(async () => { await browser?.close(); srv.close() });

const api = async (method, p, body, token) => { const r = await fetch(U + p, { method, headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined }); return r.json() };
const login = async email => { const c = await api('POST', '/api/auth/code', { email }); return (await api('POST', '/api/auth/login', { email, code: c.code })).token };

async function phone() {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  const p = await ctx.newPage(); p.setDefaultTimeout(8000);
  p.on('pageerror', e => errors.push(e.message));
  await p.goto(U + '/'); await p.waitForFunction(() => window.BR_LIVE === true);
  const v = p.locator('#view');
  return {
    p, v, ctx,
    text: () => v.innerText(),
    tap: async sel => { await p.locator(sel).first().click(); await p.waitForTimeout(150) },
    btn: async name => { await p.locator('#phone').getByRole('button', { name }).first().click(); await p.waitForTimeout(150) },
    fill: async (sel, val) => { await p.locator(sel).first().fill(val); await p.waitForTimeout(30) },
    go: async (s, id) => { await p.evaluate(([s, id]) => BR.go(s, id ? { id } : {}), [s, id]); await p.waitForTimeout(100) },
    refresh: async () => { await p.evaluate(() => BRLive.refresh()); await p.waitForTimeout(100) },
    token: () => p.evaluate(() => localStorage.getItem('br-token')),
    toast: () => p.locator('#toast').innerText(),
  };
}
async function signIn(h, email) {
  await h.fill('#ob-email', email); await h.tap('#view .btn.pri.full');
  const t = await h.toast(); const code = (t.match(/\d{6}/) || [])[0]; assert.ok(code, 'the development server shows the code: ' + t);
  await h.fill('#ob-code', code); await h.tap('#view .btn.pri.full:enabled');
}

let S, V, sellerTok, provTok;

test('welcome is the logo, the name, the line and two buttons', async () => {
  S = await phone();
  const t = await S.text();
  assert.match(t, /Backroom/); assert.match(t, /One app for everyone who sells online/);
  assert.ok(!/Amazon, Walmart/.test(t), 'the long paragraph is gone');
  assert.ok(await S.p.locator('aside.map').isHidden(), 'no prototype screen list in live mode');
});

test('a seller signs up through the real screens and lands on Threads with no sample content', async () => {
  const bea = await login('bea@example.com');
  await api('POST', '/api/stores', { marketplace: 'Walmart', name: 'Petal Lane' }, bea);
  await api('POST', '/api/brand', { name: 'Petal Lane Beauty', cat: 'Beauty', city: 'Lahore' }, bea);
  await api('POST', '/api/feed', { text: 'New: rose water toner, 200 ml.', kind: 'launch' }, bea);
  await api('POST', '/api/posts', { type: 'Question', text: 'Which prep center in New Jersey handles glass well?' }, bea);
  await api('POST', '/api/issues/report', { kind: 'sales', marketplace: 'Amazon US', cat: 'Home & Kitchen' }, bea);

  await S.btn('I sell online');
  await signIn(S, 'ali@example.com');
  assert.match(await S.text(), /Connect one store/);
  await S.tap('[data-act="connect"][data-id="amz"]');
  await S.tap('#sheet .btn.pri');
  await S.p.waitForTimeout(1300);
  await S.tap('#view .btn.pri.full:enabled');               // continue to the alias
  assert.match(await S.text(), /This is how sellers see you/);
  assert.ok(!/Prototype:/.test(await S.text()), 'no prototype note');
  await S.tap('#view .btn.pri.full:enabled');               // continue to the store page
  await S.fill('[data-d="sf-n"]', 'Maple Kitchen Co'); await S.fill('[data-d="sf-c"]', 'Austin, USA');
  await S.tap('[data-act="mkstore"]');
  for (let i = 0; i < 6 && !(await S.p.locator('#tabs').isVisible()); i++) {
    const b = S.p.locator('#view .btn.pri.full:enabled, #view [data-act="finish"]').first();
    if (await b.count()) await b.click(); else await S.p.locator('#view .top1, #view .opt, #view .chip').first().click();
    await S.p.waitForTimeout(200);
  }
  const t = await S.text();
  assert.match(t, /^Threads/m);
  assert.match(t, /prep center in New Jersey/, 'a real thread shows');
  for (const sample of ['Copper Kettle', 'Hearth & Ladle', 'Lantern Bay', '−28%']) assert.ok(!t.includes(sample), 'no sample content: ' + sample);
  sellerTok = await S.token(); const me = await api('GET', '/api/me', null, sellerTok);
  assert.equal(me.verified, true); assert.equal(me.brand.name, 'Maple Kitchen Co'); assert.equal(me.alias, (await S.p.evaluate(() => BR.S.me.alias)));
});

test('threads: me too, a new question, a reply', async () => {
  const id = await S.p.evaluate(() => BR.S.alerts[0].id);
  await S.tap(`[data-act="metoo"][data-id="${id}"]`); await S.p.waitForTimeout(300);
  assert.equal((await api('GET', '/api/issues/' + id.slice(1))).count, 2);
  await S.p.evaluate(() => { BR.S.d['np-t'] = 'Does anyone else see the Buy Box missing in the app only?' }); await S.go('post-new');
  await S.tap('[data-act="sharepost"]'); await S.p.waitForTimeout(400);
  const mine = (await api('GET', '/api/threads?filter=Questions')).items.find(x => /Buy Box missing/.test(x.item.text)); assert.ok(mine, 'the question is on the server');
  const qid = await S.p.evaluate(() => BR.S.posts.find(p => /New Jersey/.test(p.t)).id);
  await S.go('post', qid);
  await S.fill(`[data-d="re-${qid}"]`, 'Steadyhand in Newark. Double box everything.');
  await S.p.locator(`form[data-form="reply"]`).first().evaluate(f => f.requestSubmit()); await S.p.waitForTimeout(400);
  assert.equal((await api('GET', '/api/posts/' + qid.slice(1))).replies.length, 1);
});

test('report an issue: the server counts it and the app shows who else has it', async () => {
  await S.go('trouble');
  await S.tap('[data-act="report"][data-v="Payout late"]'); await S.p.waitForTimeout(400);
  const issues = await api('GET', '/api/issues'); assert.ok(issues.some(i => i.kind === 'payout'));
  assert.equal(await S.p.evaluate(() => BR.cur().s), 'check');
});

test('feed: like and follow another store', async () => {
  await S.p.evaluate(() => BR.tab('feed')); await S.p.waitForTimeout(150);
  assert.match(await S.text(), /rose water toner/);
  const f = await S.p.evaluate(() => BR.S.fposts.find(x => /rose water/.test(x.t)).id);
  await S.tap(`[data-act="like"][data-id="${f}"]`); await S.p.waitForTimeout(300);
  assert.equal((await api('GET', '/api/feed/' + f.slice(1))).likes, 1);
  const shop = await S.p.evaluate(() => BR.S.shops.find(x => x.name === 'Petal Lane Beauty').id);
  await S.go('store', shop); await S.tap(`[data-act="follow"][data-id="${shop}"]`); await S.p.waitForTimeout(300);
  assert.equal((await api('GET', '/api/brands/' + shop.slice(1))).followers, 1);
});

test('a provider signs up on the provider side', async () => {
  V = await phone();
  await V.btn('I supply or serve sellers');
  await signIn(V, 'bluefin@example.com');
  await V.tap('[data-act="obtype"][data-v="Freight"]'); await V.tap('#view .btn.pri.full');
  await V.p.setInputFiles('#ob-doc', { name: 'licence.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4') });
  await V.p.waitForTimeout(150);
  await V.fill('[data-d="ob-bname"]', 'Bluefin Freight Forwarding'); await V.fill('#ob-where', 'Shenzhen, China');
  await V.tap('[data-act="obslot"]');
  await V.tap('#view .btn.pri.full:enabled'); await V.p.waitForTimeout(300);
  await V.tap('[data-act="finishb"]');
  provTok = await V.token();
  const me = await api('GET', '/api/me', null, provTok); assert.equal(me.provider.name, 'Bluefin Freight Forwarding'); assert.equal(me.provider.type, 'Freight');
});

test('services: request, quote, pick, then both sides talk', async () => {
  await S.p.evaluate(() => { BR.S.d['rq-type'] = 'Freight' }); await S.go('request-new');
  await S.fill('[data-d="rq-w"]', '40 cartons of kitchen goods'); await S.fill('[data-d="rq-f"]', 'Ningbo, China'); await S.fill('[data-d="rq-t"]', 'Amazon warehouse, California');
  await S.p.locator('form[data-form="request"]').first().evaluate(f => f.requestSubmit()); await S.p.waitForTimeout(500);
  const reqs = await api('GET', '/api/requests', null, sellerTok); assert.equal(reqs.length, 1); assert.deepEqual(reqs[0].spec[0], ['From', 'Ningbo, China']);
  assert.equal(await S.p.evaluate(() => BR.cur().s), 'request');

  await V.refresh();
  const rid = 'q' + reqs[0].id; await V.go('b-request', rid);
  assert.match(await V.text(), /40 cartons/);
  assert.ok(!(await V.text()).includes('ali@'), 'the provider never sees the seller\'s email');
  await V.fill('[data-d="bq-p"]', '1180'); await V.fill('[data-d="bq-d"]', '32');
  await V.p.locator('form[data-form="quote"]').first().evaluate(f => f.requestSubmit()); await V.p.waitForTimeout(400);
  const q = (await api('GET', '/api/requests/' + reqs[0].id, null, sellerTok)).quotes; assert.equal(q.length, 1); assert.equal(q[0].price, 1180);

  await S.refresh(); await S.go('request', rid);
  assert.match(await S.text(), /Bluefin/);
  await S.p.evaluate(([rid, v]) => BR.A.pick({ dataset: { id: rid, v } }), [rid, 'v' + q[0].provider.id]); await S.p.waitForTimeout(600);
  assert.equal(await S.p.evaluate(() => BR.cur().s), 'chat');
  const chatId = await S.p.evaluate(() => BR.cur().p.id);
  await S.fill(`[data-d="m-${chatId}"]`, 'Carton sizes coming tonight.');
  await S.p.locator('form[data-form="msg"]').first().evaluate(f => f.requestSubmit()); await S.p.waitForTimeout(400);
  const chat = await api('GET', '/api/chats/' + chatId.slice(1), null, provTok);
  assert.deepEqual(chat.messages.map(m => m.party), ['system', 'person', 'person']);
  await V.refresh(); await V.go('chat', chatId);
  assert.match(await V.text(), /Carton sizes coming tonight/);
});

test('communities: join, then an event', async () => {
  const c = await V.p.evaluate(() => 0) || await S.p.evaluate(() => BR.S.coms.find(c => c.name === 'Karachi Sellers').id);
  await S.p.evaluate(id => BR.A.join({ dataset: { id } }), c); await S.p.waitForTimeout(300);
  assert.equal((await api('GET', '/api/communities/' + c.slice(1), null, sellerTok)).joined, true);
  await S.go('event-new', c);
  await S.fill('[data-d="ev-t"]', 'Container share call'); await S.fill('[data-d="ev-d"]', 'Sat, Jan 17'); await S.fill('[data-d="ev-h"]', '6 pm');
  await S.p.locator('form[data-form="event"]').first().evaluate(f => f.requestSubmit()); await S.p.waitForTimeout(400);
  assert.equal((await api('GET', '/api/events')).filter(e => e.title === 'Container share call').length, 1);
});

test('every screen opens in live mode without an error or a stray undefined', async () => {
  const bad = await S.p.evaluate(() => {
    const s = BR.S, out = [], first = (a, f) => (a.find(f || (() => true)) || {}).id;
    const T = [['threads'], ['feed'], ['services'], ['inbox'], ['you'], ['search'], ['activity'], ['trouble'], ['post-new'], ['feed-new'], ['events'], ['deals'], ['deal-new'], ['settings'], ['stores'], ['blocked'], ['privacy'], ['appear'], ['account'], ['money'], ['claims'], ['circle'], ['routes'], ['case'],
      ['post', first(s.posts)], ['alert', first(s.alerts)], ['check', first(s.alerts)], ['fpost', first(s.fposts)], ['store', first(s.shops, x => !x.mine)], ['store', first(s.shops, x => x.mine)], ['community', first(s.coms)], ['event', first(s.events)],
      ['business', first(s.vendors)], ['review-new', first(s.vendors)], ['list', 'Freight'], ['request', first(s.reqs, r => r.by === 'me')], ['compare', first(s.reqs, r => r.by === 'me')], ['chat', first(s.threads)], ['seller', Object.keys(PEOPLE).find(k => /^u\d+$/.test(k))]];
    for (const [sc, id] of T) {
      try { BR.go(sc, id ? { id } : {}); const t = document.querySelector('#view').innerText; if (t.length < 20 || /undefined|NaN|\[object/.test(t)) out.push(sc + ': ' + (t.match(/.{0,30}(undefined|NaN|\[object).{0,20}/) || [t.slice(0, 40)])[0]) }
      catch (e) { out.push(sc + ' threw ' + e.message) }
    }
    BR.tab('threads'); return out;
  });
  assert.deepEqual(bad, []);
  const vb = await V.p.evaluate(() => { const out = []; for (const sc of ['b-requests', 'b-quotes', 'b-reviews', 'b-you']) { try { BR.tab(sc); const t = document.querySelector('#view').innerText; if (/undefined|NaN|\[object/.test(t)) out.push(sc) } catch (e) { out.push(sc + ' threw ' + e.message) } } return out });
  assert.deepEqual(vb, []);
});

test('signing out and back in keeps the account', async () => {
  await S.p.evaluate(() => BR.A.signout()); await S.p.waitForTimeout(300);
  assert.match(await S.text(), /One app for everyone who sells online/);
  await S.btn('I sell online'); await signIn(S, 'ali@example.com'); await S.p.waitForTimeout(300);
  assert.match(await S.text(), /^Threads/m, 'a returning seller skips onboarding');
});

test('no page errors in live mode', () => { assert.deepEqual(errors, []) });

test('opened from a file, the same page is still the prototype on sample data', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1360, height: 900 } }); const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.join(__dirname, '..', 'web', 'index.html')); await p.waitForTimeout(3500);
  assert.equal(await p.evaluate(() => !!window.BR_LIVE), false);
  const n = await p.locator('#map button').count(); assert.ok(n > 60, 'the screen list is there: ' + n);
  for (let i = 0; i < n; i++) { await p.locator('#map button').nth(i).click(); await p.waitForTimeout(20) }
  assert.deepEqual(errs, []);
  await ctx.close();
});
