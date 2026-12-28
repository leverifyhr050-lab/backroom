/* Real HTTP against the real server. Nothing mocked. Every rule has a test that proves the refusal. */
process.env.BR_DB = ':memory:'; process.env.NODE_ENV = 'test'; process.env.BR_SAMPLE = 'on'; process.env.BR_STAFF = 'staff@example.com';
process.env.BR_TOKEN_KEY = 'ab'.repeat(32);
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/server');
let srv, U;
before(async () => { await new Promise(r => { srv = app.listen(0, r) }); U = `http://localhost:${srv.address().port}` });
after(() => srv.close());

const api = async (method, path, body, token) => { const r = await fetch(U + path, { method, headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined }); return { status: r.status, body: await r.json() } };
const login = async email => { const c = await api('POST', '/api/auth/code', { email }); const l = await api('POST', '/api/auth/login', { email, code: c.body.code }); return l.body.token };
const seller = async (email, mk = 'Amazon US') => { const t = await login(email); await api('POST', '/api/stores', { marketplace: mk, name: 'Store of ' + email }, t); return t };
let ali, bea, cal, pro; // tokens

test('health', async () => { const r = await api('GET', '/api/health'); assert.equal(r.body.ok, true); assert.equal(r.body.db, 'sqlite') });

test('login: code, wrong code refused, alias assigned', async () => {
  assert.equal((await api('POST', '/api/auth/code', { email: 'nope' })).body.error, 'bad_email');
  const c = await api('POST', '/api/auth/code', { email: 'ali@example.com' }); assert.match(c.body.code, /^\d{6}$/);
  assert.equal((await api('POST', '/api/auth/login', { email: 'ali@example.com', code: '000000' })).body.error, 'bad_code');
  const l = await api('POST', '/api/auth/login', { email: 'ali@example.com', code: c.body.code }); ali = l.body.token;
  assert.match(l.body.me.alias, /^[A-Z][a-z]+ [A-Z][a-z]+ \d\d$/); assert.equal(l.body.me.verified, false);
  assert.equal((await api('POST', '/api/auth/login', { email: 'ali@example.com', code: c.body.code })).body.error, 'bad_code', 'a code works once');
});

test('nothing posts without a connected store', async () => {
  assert.equal((await api('POST', '/api/posts', { text: 'Hello?' })).status, 401);
  const r = await api('POST', '/api/posts', { text: 'Hello?' }, ali); assert.equal(r.status, 403); assert.equal(r.body.error, 'not_verified');
  assert.equal((await api('POST', '/api/stores', { marketplace: 'Mars', name: 'x' }, ali)).body.error, 'bad_marketplace');
  const s = await api('POST', '/api/stores', { marketplace: 'Amazon US', name: 'Maple Kitchen Co' }, ali); assert.equal(s.status, 201); assert.equal(s.body.verified, true);
  assert.equal((await api('POST', '/api/stores', { marketplace: 'Amazon US', name: 'again' }, ali)).body.error, 'already_connected');
  assert.equal((await api('GET', '/api/me', null, ali)).body.verified, true);
});

test('alias and brand are two identities: no public route links them', async () => {
  const b = await api('POST', '/api/brand', { name: 'Maple Kitchen Co', cat: 'Home & Kitchen', city: 'Austin, USA', since: 2020, wholesale: true }, ali);
  assert.equal(b.status, 201); assert.deepEqual(b.body.markets, ['Amazon US']); assert.equal(b.body.verified, true);
  const pub = await api('GET', '/api/brands/' + b.body.id); const txt = JSON.stringify(pub.body);
  assert.ok(!/person|alias|owner|email/i.test(txt), 'brand page carries no person: ' + txt.slice(0, 120));
  const meJ = await api('GET', '/api/me', null, ali); assert.equal(meJ.body.brand.id, b.body.id, 'only /api/me, behind the token, knows the brand');
  const who = await api('GET', '/api/people/' + meJ.body.id); assert.ok(!/brand|Maple Kitchen/i.test(JSON.stringify(who.body)), 'alias page carries no brand');
  assert.equal((await api('POST', '/api/brand', { name: 'Second' }, ali)).body.error, 'has_brand');
  const p = await api('POST', '/api/brand/products', { name: 'Baking mats, 2-pack', price: '$12.99' }, ali); assert.equal(p.body.products.length, 1);
});

test('feed: brand posts, likes, follow, comments as a store', async () => {
  bea = await seller('bea@example.com', 'Walmart');
  assert.equal((await api('POST', '/api/feed', { text: 'hi' }, bea)).body.error, 'no_brand');
  assert.equal((await api('POST', '/api/feed', { text: 'x', kind: 'spam' }, ali)).body.error, 'bad_kind');
  const f = await api('POST', '/api/feed', { text: 'New: 3-pack baking mats.', kind: 'launch' }, ali); assert.equal(f.status, 201); assert.equal(f.body.brand.name, 'Maple Kitchen Co');
  assert.equal((await api('GET', '/api/feed?kind=launch')).body.length, 1); assert.equal((await api('GET', '/api/feed?kind=offer')).body.length, 0);
  const l1 = await api('POST', `/api/feed/${f.body.id}/like`, null, bea); assert.equal(l1.body.likes, 1); const l2 = await api('POST', `/api/feed/${f.body.id}/like`, null, bea); assert.equal(l2.body.likes, 0, 'like toggles');
  assert.equal((await api('POST', `/api/brands/${f.body.brand.id}/follow`, null, ali)).body.error, 'own_brand');
  assert.equal((await api('POST', `/api/brands/${f.body.brand.id}/follow`, null, bea)).body.followers, 1);
  assert.equal((await api('POST', `/api/feed/${f.body.id}/comments`, { text: 'Which tape gun?' }, bea)).body.error, 'no_brand', 'stores comment as stores');
  await api('POST', '/api/brand', { name: 'Petal Lane Beauty', cat: 'Beauty' }, bea);
  const c = await api('POST', `/api/feed/${f.body.id}/comments`, { text: 'Which tape gun?' }, bea); assert.equal(c.body.comments[0].brand, 'Petal Lane Beauty');
  assert.equal((await api('DELETE', `/api/feed/${f.body.id}`, null, bea)).body.error, 'not_yours');
});

test('threads: question, answer, helpful, fixed by the asker only', async () => {
  const q = await api('POST', '/api/posts', { type: 'Question', text: 'Which bank clears Amazon payouts fastest right now?', marketplace: 'Amazon US' }, ali); assert.equal(q.status, 201);
  assert.equal((await api('POST', '/api/posts', { type: 'Question', text: 'DM me for my course' }, ali)).body.error, 'no_selling');
  assert.equal((await api('POST', '/api/posts', { type: 'News', text: 'x' }, ali)).body.error, 'bad_type');
  const a = await api('POST', `/api/posts/${q.body.id}/replies`, { text: 'Meezan, two days this month.' }, bea); const rid = a.body.replies[0].id;
  assert.equal((await api('POST', `/api/replies/${rid}/helpful`, null, bea)).body.error, 'own_reply');
  assert.equal((await api('POST', `/api/replies/${rid}/helpful`, null, ali)).body.helpful, 1);
  assert.equal((await api('POST', `/api/posts/${q.body.id}/fixed`, { reply_id: rid }, bea)).body.error, 'not_asker');
  const fx = await api('POST', `/api/posts/${q.body.id}/fixed`, { reply_id: rid }, ali); assert.equal(fx.body.solved, true);
  const beaP = (await api('GET', '/api/me', null, bea)).body; assert.equal((await api('GET', '/api/people/' + beaP.id)).body.fixes, 1, 'a confirmed fix counts for the answerer');
  const th = await api('GET', '/api/threads?filter=Questions'); assert.ok(th.body.items.every(x => x.item.type === 'Question'));
});

test('guides need steps; helped counts', async () => {
  assert.equal((await api('POST', '/api/posts', { type: 'Guide', title: 'x', text: 'y', steps: ['one'] }, ali)).body.error, 'guide_needs_steps');
  const g = await api('POST', '/api/posts', { type: 'Guide', title: 'How I pay a new factory', text: 'Five steps.', steps: 'Ask for the licence\nPay 30% after a signed sample\nInspect before the balance' }, ali);
  assert.equal(g.body.steps.length, 3);
  assert.equal((await api('POST', `/api/posts/${g.body.id}/helped`, null, bea)).body.helped, 1);
  assert.equal((await api('GET', '/api/threads?filter=News')).body.items.length, 3, 'seeded news shows under News');
});

test('issues: first report says just you, second says not just you, tips and me too', async () => {
  assert.equal((await api('POST', '/api/issues/report', { kind: 'meteor', marketplace: 'Amazon US' }, ali)).body.error, 'bad_kind');
  const r1 = await api('POST', '/api/issues/report', { kind: 'sales', marketplace: 'Amazon US', cat: 'Home & Kitchen' }, ali); assert.equal(r1.body.just_you, true); assert.equal(r1.body.count, 1);
  const r2 = await api('POST', '/api/issues/report', { kind: 'sales', marketplace: 'Amazon US' }, bea); assert.equal(r2.body.id, r1.body.id, 'same issue'); assert.equal(r2.body.just_you, false); assert.equal(r2.body.count, 2);
  cal = await seller('cal@example.com');
  assert.equal((await api('POST', `/api/issues/${r1.body.id}/metoo`, null, cal)).body.count, 3);
  assert.equal((await api('POST', `/api/issues/${r1.body.id}/metoo`, null, cal)).body.count, 2, 'me too toggles');
  const t = await api('POST', `/api/issues/${r1.body.id}/tips`, { text: 'Hold ad bids until it clears.' }, bea); assert.equal(t.body.tips.length, 1);
  assert.equal((await api('POST', `/api/tips/${t.body.tips[0].id}/worked`, null, bea)).body.error, 'own_tip');
  const th = await api('GET', '/api/threads?filter=Issues'); assert.equal(th.body.items.length, 1); assert.equal(th.body.items[0].item.title, 'Sales down in Home & Kitchen');
});

test('services: a freight request needs from and to; quotes are a total', async () => {
  const kinds = await api('GET', '/api/services/kinds'); assert.equal(kinds.body.length, 9); assert.deepEqual(kinds.body.find(k => k.type === 'Freight').required, ['From', 'To']);
  const bad = await api('POST', '/api/requests', { type: 'Freight', what: '40 cartons' }, ali); assert.equal(bad.status, 400); assert.equal(bad.body.field, 'From');
  const r = await api('POST', '/api/requests', { type: 'Freight', what: '40 cartons of kitchen goods', qty: '6 CBM', due: '20 January', spec: [['From', 'Ningbo, China'], ['To', 'Amazon warehouse, California']] }, ali);
  assert.equal(r.status, 201); assert.equal(r.body.unit, 'in total'); assert.equal(r.body.matched, 1, 'one seeded forwarder');
  assert.equal((await api('POST', '/api/requests', { type: 'Supplier', what: 'Silicone mats', qty: '2,000' }, ali)).body.unit, 'a unit');
});

test('provider side: sees the request with the name hidden, quotes, then the seller picks and a chat opens', async () => {
  pro = await login('bluefin@example.com');
  assert.equal((await api('GET', '/api/provider/requests', null, pro)).body.error, 'no_provider');
  const p = await api('POST', '/api/provider', { type: 'Freight', name: 'Bluefin Freight Forwarding', place: 'Shenzhen' }, pro); assert.equal(p.body.level, 'Registered');
  const L = await api('GET', '/api/provider/requests', null, pro); assert.equal(L.body.length, 1); assert.match(L.body[0].from, /Name hidden/); assert.ok(!JSON.stringify(L.body).includes('ali@'));
  const reqId = L.body[0].id;
  assert.equal((await api('POST', `/api/requests/${reqId}/quotes`, { price: 0 }, pro)).body.error, 'bad_price');
  const q = await api('POST', `/api/requests/${reqId}/quotes`, { price: 1180, days: 32, inco: 'DDP', note: 'Door to Amazon, customs included.' }, pro); assert.equal(q.status, 201);
  const mine = await api('GET', `/api/requests/${reqId}`, null, ali); assert.equal(mine.body.quotes.length, 1); assert.equal(mine.body.quotes[0].provider.name, 'Bluefin Freight Forwarding');
  assert.equal((await api('GET', `/api/requests/${reqId}`, null, bea)).status, 404, 'another seller cannot read it');
  const pick = await api('POST', `/api/requests/${reqId}/pick`, { quote_id: q.body.id }, ali); assert.ok(pick.body.chat_id);
  assert.equal((await api('POST', `/api/requests/${reqId}/pick`, { quote_id: q.body.id }, ali)).body.error, 'already_picked');
  assert.equal((await api('DELETE', `/api/quotes/${q.body.id}`, null, pro)).body.error, 'picked');
  const chat = await api('GET', `/api/chats/${pick.body.chat_id}`, null, pro); assert.equal(chat.body.as, 'provider'); assert.ok(chat.body.members.some(m => m.party === 'person'));
  const m = await api('POST', `/api/chats/${pick.body.chat_id}/messages`, { text: 'Sailing 24 January. Send the carton sizes.' }, pro); assert.equal(m.body.messages.at(-1).from, 'Bluefin Freight Forwarding');
  assert.equal((await api('GET', '/api/provider/requests', null, pro)).body.length, 0, 'a picked request leaves the list');
});

test('a provider can never open a chat; a seller asks first; stores message as stores', async () => {
  const aliId = (await api('GET', '/api/me', null, ali)).body.id;
  const r = await api('POST', `/api/people/${aliId}/ask`, { why: 'About your container' }, pro); assert.equal(r.status, 403); assert.equal(r.body.error, 'provider_cannot_message_first');
  assert.equal((await api('POST', `/api/people/${aliId}/message`, { text: 'hi' }, bea)).body.error, 'ask_first');
  const ask = await api('POST', `/api/people/${aliId}/ask`, { why: 'Same container plans?' }, bea); assert.equal(ask.status, 201);
  assert.equal((await api('POST', `/api/people/${aliId}/ask`, { why: 'again' }, bea)).body.error, 'already_asked');
  const inbox = await api('GET', '/api/chats', null, ali); assert.equal(inbox.body.asks.length, 1);
  const acc = await api('POST', `/api/asks/${ask.body.ask_id}/accept`, null, ali); assert.equal(acc.body.kind, 'person');
  const msg = await api('POST', `/api/people/${aliId}/message`, { text: 'Yes, 12 CBM.' }, bea); assert.equal(msg.body.messages.length, 1);
  const beaBrand = (await api('GET', '/api/me', null, bea)).body.brand.id;
  assert.equal((await api('POST', `/api/brands/${beaBrand}/message`, { text: 'Wholesale sheet?' }, cal)).body.error, 'no_brand');
  const bc = await api('POST', `/api/brands/${beaBrand}/message`, { text: 'Could you send the wholesale sheet?' }, ali); assert.equal(bc.body.kind, 'brand'); assert.equal(bc.body.messages[0].from, 'Maple Kitchen Co');
  const all = await api('GET', '/api/chats', null, ali); assert.equal(all.body.chats.length, 3, 'quote chat, person chat, brand chat');
});

test('providers: reviews need proof, Proven needs two invoiced reviews, reports show and can be answered', async () => {
  const p = (await api('GET', '/api/providers?type=Supplier')).body[0];
  assert.equal((await api('POST', `/api/providers/${p.id}/reviews`, { rating: 5 }, ali)).body.error, 'needs_proof');
  assert.equal((await api('POST', `/api/providers/${p.id}/reviews`, { rating: 5, invoice: true }, ali)).body.level, 'Checked');
  assert.equal((await api('POST', `/api/providers/${p.id}/reviews`, { rating: 4, invoice: true, text: 'Matched the sample.' }, bea)).body.level, 'Proven by sellers');
  const rep = await api('POST', `/api/providers/${p.id}/reports`, { reason: 'Paid, nothing arrived', text: 'Deposit on 2 Dec, no shipping date.' }, cal); assert.equal(rep.body.open_reports, 1);
  const m = await api('POST', '/api/requests', { type: 'Supplier', what: 'Towels' }, ali); assert.equal(m.body.matched, 1, 'a provider with an open report is left out of matching');
});

test('communities: join before posting or creating an event; linked events show; going toggles', async () => {
  const L = await api('GET', '/api/communities'); assert.equal(L.body.length, 9); const karachi = L.body.find(c => c.name === 'Karachi Sellers'), pak = L.body.find(c => c.name === 'Pakistan Amazon Sellers');
  assert.equal((await api('POST', '/api/posts', { text: 'Anyone shipping in February?', community_id: karachi.id }, ali)).body.error, 'not_a_member');
  assert.equal((await api('POST', `/api/communities/${karachi.id}/events`, { title: 'x', day: 'Sat', time: '5 pm' }, ali)).body.error, 'not_a_member');
  assert.equal((await api('POST', `/api/communities/${karachi.id}/join`, null, ali)).body.joined, true);
  const cp = await api('POST', '/api/posts', { text: 'Anyone shipping out of Karachi in February?', community_id: karachi.id }, ali); assert.equal(cp.body.community.name, 'Karachi Sellers');
  const thAli = await api('GET', '/api/threads', null, ali); assert.ok(thAli.body.items.some(x => x.item.id === cp.body.id), 'a member sees the community post in Threads');
  const thBea = await api('GET', '/api/threads', null, bea); assert.ok(!thBea.body.items.some(x => x.item.id === cp.body.id), 'a non-member does not');
  assert.equal((await api('POST', `/api/communities/${karachi.id}/events`, { title: 'Port meetup', kind: 'meetup', day: 'Sat, Jan 17', time: '6 pm' }, ali)).body.field, 'place');
  const ev = await api('POST', `/api/communities/${karachi.id}/events`, { title: 'Port meetup', kind: 'meetup', day: 'Sat, Jan 17', time: '6 pm', place: 'Clifton, Karachi' }, ali); assert.equal(ev.body.going, 1); assert.equal(ev.body.me, true);
  const pakPage = await api('GET', `/api/communities/${pak.id}`); assert.ok(pakPage.body.events.some(e => e.id === ev.body.id), 'a linked community shows the event');
  assert.equal((await api('POST', `/api/events/${ev.body.id}/going`, null, bea)).body.going, 2);
  assert.equal((await api('POST', `/api/events/${ev.body.id}/going`, null, bea)).body.going, 1);
});

test('three reports hide a post', async () => {
  const p = await api('POST', '/api/posts', { text: 'Something spammy but not caught by words.' }, cal);
  for (const t of [ali, bea]) await api('POST', '/api/reports', { kind: 'post', id: p.body.id, reason: 'spam' }, t);
  assert.equal((await api('GET', `/api/posts/${p.body.id}`)).status, 200);
  const dee = await seller('dee@example.com', 'Etsy');
  const r = await api('POST', '/api/reports', { kind: 'post', id: p.body.id, reason: 'spam' }, dee); assert.equal(r.body.hidden, true);
  assert.equal((await api('GET', `/api/posts/${p.body.id}`)).status, 404);
  assert.equal((await api('POST', '/api/reports', { kind: 'post', id: p.body.id, reason: 'spam' }, dee)).body.reports, 3, 'one report per person');
});

test('bad json and unknown routes answer in plain words', async () => {
  const r = await fetch(U + '/api/posts', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer x' }, body: '{oops' }); assert.equal((await r.json()).error, 'bad_json');
  assert.equal((await api('GET', '/api/nothing')).body.error, 'no_such_route');
});

test('polls: two to five options, one vote per person, changeable', async () => {
  assert.equal((await api('POST', '/api/posts', { type: 'Poll', text: 'Best prep?', options: ['A'] }, ali)).body.error, 'poll_needs_options');
  const p = await api('POST', '/api/posts', { type: 'Poll', text: 'Best prep center on the east coast?', options: ['Steadyhand', 'Other', 'I prep myself'] }, ali);
  assert.equal(p.body.options.length, 3);
  assert.equal((await api('POST', `/api/posts/${p.body.id}/vote`, { idx: 7 }, bea)).body.error, 'bad_option');
  assert.equal((await api('POST', `/api/posts/${p.body.id}/vote`, { idx: 0 }, bea)).body.options[0].votes, 1);
  const v = await api('POST', `/api/posts/${p.body.id}/vote`, { idx: 2 }, bea); assert.equal(v.body.options[0].votes, 0); assert.equal(v.body.options[2].votes, 1); assert.equal(v.body.voted, 2);
});

test('cases: need a marketplace, status by the owner only, listed by marketplace', async () => {
  assert.equal((await api('POST', '/api/posts', { type: 'Case', title: 'Suspended for related accounts', text: 'x' }, ali)).body.error, 'case_needs_marketplace');
  const c = await api('POST', '/api/posts', { type: 'Case', title: 'Suspended for related accounts', text: 'Day 1: notice. Day 3: plan of action sent.', marketplace: 'Amazon US' }, ali); assert.equal(c.body.status, 'open');
  assert.equal((await api('PATCH', `/api/posts/${c.body.id}`, { status: 'won' }, bea)).status, 404);
  assert.equal((await api('PATCH', `/api/posts/${c.body.id}`, { status: 'maybe' }, ali)).body.error, 'bad_status');
  assert.equal((await api('PATCH', `/api/posts/${c.body.id}`, { status: 'won' }, ali)).body.status, 'won');
  assert.equal((await api('GET', '/api/cases?marketplace=Amazon%20US')).body.length, 1); assert.equal((await api('GET', '/api/cases?marketplace=Etsy')).body.length, 0);
});

test('saves and notes', async () => {
  const q = await api('POST', '/api/posts', { text: 'Who ships glass to Walmart without breakage?' }, bea);
  assert.equal((await api('POST', `/api/posts/${q.body.id}/save`, null, ali)).body.saved, true);
  assert.equal((await api('GET', '/api/me/saved', null, ali)).body[0].id, q.body.id);
  const before = (await api('GET', '/api/me', null, bea)).body.unread;
  await api('POST', `/api/posts/${q.body.id}/replies`, { text: 'Double box, 2 inch foam.' }, ali);
  const notes = await api('GET', '/api/notes', null, bea); assert.equal(notes.body[0].kind, 'reply'); assert.match(notes.body[0].text, /answered your question/);
  assert.equal((await api('GET', '/api/me', null, bea)).body.unread, before + 1);
  assert.equal((await api('POST', '/api/notes/read', null, bea)).body.unread, 0);
});

test('the day ceiling on posts is refused with the number', async () => {
  const eve = await seller('eve@example.com', 'Shopify');
  for (let i = 0; i < 20; i++) assert.equal((await api('POST', '/api/posts', { text: 'Post number ' + i + ' about shipping' }, eve)).status, 201);
  const r = await api('POST', '/api/posts', { text: 'One more' }, eve); assert.equal(r.status, 429); assert.equal(r.body.error, 'day_full'); assert.equal(r.body.ceiling, 20);
});

test('staff: news needs staff, carries what it means; the report queue; keep or remove', async () => {
  assert.equal((await api('POST', '/api/news', { title: 'x', src: 'y', why: 'z' }, ali)).body.error, 'staff_only');
  const st = await login('staff@example.com'); assert.equal((await api('GET', '/api/me', null, st)).body.staff, true);
  const nw = await api('POST', '/api/news', { title: 'FBA fee change from 15 January', src: 'Amazon Seller Central', marketplace: 'Amazon US', why: 'Small standard items go up 15 cents. Reprice before the date.' }, st); assert.equal(nw.body.type, 'News'); assert.equal(nw.body.why.slice(0, 5), 'Small');
  const q = await api('GET', '/api/mod/queue', null, st); assert.ok(q.body.length >= 1); const item = q.body.find(x => x.hidden); assert.ok(item, 'the thrice-reported post is in the queue, hidden');
  assert.equal((await api('POST', `/api/mod/post/${item.target_id}`, { decision: 'shrug' }, st)).body.error, 'bad_decision');
  const keep = await api('POST', `/api/mod/post/${item.target_id}`, { decision: 'keep' }, st); assert.equal(keep.body.hidden, false);
  assert.equal((await api('GET', `/api/posts/${item.target_id}`)).status, 200, 'kept post is visible again');
  assert.ok(!(await api('GET', '/api/mod/queue', null, st)).body.some(x => x.target_id === item.target_id), 'decided reports leave the queue');
  const rm = await api('POST', `/api/mod/post/${item.target_id}`, { decision: 'remove' }, st); assert.equal(rm.body.hidden, true); assert.equal((await api('GET', `/api/posts/${item.target_id}`)).status, 404);
});

test('provider answers a report; free plan allows three quotes a month, Pro needs confirm', async () => {
  const sup = await login('lantern@example.com'); await api('POST', '/api/provider', { type: 'Supplier', name: 'Lantern Bay (claimed)', place: 'Ningbo' }, sup);
  const sid = (await api('GET', '/api/me', null, sup)).body.provider.id;
  const rep = await api('POST', `/api/providers/${sid}/reports`, { reason: 'Late', text: 'Three weeks late.' }, cal); assert.equal(rep.body.open_reports, 1);
  const rid = (await api('GET', `/api/providers/${sid}`)).body.reports[0].id;
  assert.equal((await api('POST', `/api/provider/reports/${rid}/answer`, { text: 'x' }, pro)).status, 404, 'another provider cannot answer it');
  const ans = await api('POST', `/api/provider/reports/${rid}/answer`, { text: 'The port was closed for ten days. Refunded the delay.' }, sup); assert.equal(ans.body.open_reports, 0);
  const ids = []; for (let i = 0; i < 4; i++) ids.push((await api('POST', '/api/requests', { type: 'Supplier', what: 'Mats batch ' + i, qty: '500' }, bea)).body.id);
  for (let i = 0; i < 3; i++) assert.equal((await api('POST', `/api/requests/${ids[i]}/quotes`, { price: 1.2, days: 30 }, sup)).status, 201);
  const lim = await api('POST', `/api/requests/${ids[3]}/quotes`, { price: 1.2 }, sup); assert.equal(lim.status, 402); assert.equal(lim.body.error, 'plan_limit'); assert.equal(lim.body.ceiling, 3);
  assert.equal((await api('POST', `/api/requests/${ids[0]}/quotes`, { price: 1.1 }, sup)).status, 201, 'changing an existing quote is not a new one');
  assert.equal((await api('POST', '/api/provider/plan', { plan: 'pro' }, sup)).body.error, 'confirm');
  assert.equal((await api('POST', '/api/provider/plan', { plan: 'pro', confirm: true }, sup)).body.plan, 'pro');
  assert.equal((await api('POST', `/api/requests/${ids[3]}/quotes`, { price: 1.2 }, sup)).status, 201);
  assert.equal((await api('GET', '/api/notes', null, bea)).body.filter(x => x.kind === 'quote').length, 5);
});

test('deals: sellers post them, three a week, owner deletes', async () => {
  assert.equal((await api('POST', '/api/deals', { title: 'x', kind: 'Raffle' }, ali)).body.error, 'bad_kind');
  const d = await api('POST', '/api/deals', { kind: 'Shared container', title: '40 ft container, Ningbo to Los Angeles', detail: 'About 14 CBM free.', price: 'Split by volume', where: 'Ningbo' }, ali);
  assert.equal(d.status, 201); assert.equal(d.body.mine, true);
  for (let i = 0; i < 2; i++) await api('POST', '/api/deals', { title: 'Extra mats ' + i, kind: 'Extra stock' }, ali);
  const r = await api('POST', '/api/deals', { title: 'One more', kind: 'Extra stock' }, ali); assert.equal(r.body.error, 'three_a_week'); assert.equal(r.body.ceiling, 3);
  assert.equal((await api('DELETE', `/api/deals/${d.body.id}`, null, bea)).status, 404);
  assert.equal((await api('DELETE', `/api/deals/${d.body.id}`, null, ali)).body.ok, true);
});

test('provider products and answers to reviews', async () => {
  const pid = (await api('GET', '/api/me', null, pro)).body.provider.id;
  const p = await api('POST', '/api/provider/products', { name: 'Sea freight, door to Amazon', price: '$180 a CBM', moq: '2 CBM' }, pro); assert.equal(p.body.products.length, 1);
  const e = await api('POST', '/api/provider/products', { id: p.body.products[0].id, name: 'Sea freight DDP', price: '$175 a CBM' }, pro); assert.equal(e.body.products[0].price, '$175 a CBM');
  assert.equal((await api('POST', '/api/provider/products', { id: 9999, name: 'x' }, pro)).status, 404);
  await api('POST', `/api/providers/${pid}/reviews`, { rating: 4, invoice: true, text: 'On time.' }, ali);
  const rid = (await api('GET', `/api/providers/${pid}`)).body.reviews[0].id;
  assert.equal((await api('POST', `/api/provider/reviews/${rid}/answer`, { text: 'Thank you.' }, ali)).status, 404, 'only the provider answers');
  assert.equal((await api('POST', `/api/provider/reviews/${rid}/answer`, { text: 'Thank you.' }, pro)).body.ok, true);
  assert.equal((await api('GET', `/api/providers/${pid}`)).body.reviews[0].answer, 'Thank you.');
  assert.equal((await api('DELETE', `/api/provider/products/${p.body.products[0].id}`, null, pro)).body.products.length, 0);
});

test('search', async () => {
  assert.equal((await api('GET', '/api/search?q=x')).body.error, 'short_query');
  const r = await api('GET', '/api/search?q=karachi'); assert.equal(r.body.communities[0].name, 'Karachi Sellers');
  const s = await api('GET', '/api/search?q=maple'); assert.equal(s.body.brands[0].name, 'Maple Kitchen Co');
  const t = await api('GET', '/api/search?q=inspection'); assert.ok(t.body.providers.length >= 2);
});

test('shopify: refused without keys, then start gives a signed state, callback checks state, shop and signature', async () => {
  const fay = await login('fay@example.com');
  assert.equal((await api('GET', '/api/stores/shopify/start?shop=fay.myshopify.com', null, fay)).body.error, 'not_configured');
  process.env.BR_SHOPIFY_KEY = 'key123'; process.env.BR_SHOPIFY_SECRET = 'secret456';
  assert.equal((await api('GET', '/api/stores/shopify/start?shop=evil.com', null, fay)).body.error, 'bad_shop');
  const st = await api('GET', '/api/stores/shopify/start?shop=fay.myshopify.com', null, fay); const u = new URL(st.body.url);
  assert.equal(u.hostname, 'fay.myshopify.com'); assert.equal(u.searchParams.get('scope'), 'read_products'); const state = u.searchParams.get('state'); assert.ok(state.length > 10);
  assert.equal((await api('GET', `/api/stores/shopify/callback?state=nope&shop=fay.myshopify.com&code=c`)).body.error, 'bad_state');
  const st2 = await api('GET', '/api/stores/shopify/start?shop=fay.myshopify.com', null, fay); const state2 = new URL(st2.body.url).searchParams.get('state');
  assert.equal((await api('GET', `/api/stores/shopify/callback?state=${state2}&shop=other.myshopify.com&code=c`)).body.error, 'shop_mismatch');
  const st3 = await api('GET', '/api/stores/shopify/start?shop=fay.myshopify.com', null, fay); const state3 = new URL(st3.body.url).searchParams.get('state');
  const bad = await api('GET', `/api/stores/shopify/callback?state=${state3}&shop=fay.myshopify.com&code=c&hmac=00`); assert.equal(bad.body.error, 'bad_signature');
  assert.equal((await api('GET', `/api/stores/shopify/callback?state=${state3}&shop=fay.myshopify.com&code=c`)).body.error, 'bad_state', 'a state is used once');
  const crypto = require('node:crypto'); const qs = { code: 'c', shop: 'fay.myshopify.com', state: (new URL((await api('GET', '/api/stores/shopify/start?shop=fay.myshopify.com', null, fay)).body.url)).searchParams.get('state'), timestamp: '1' };
  const hmac = crypto.createHmac('sha256', 'secret456').update(Object.keys(qs).sort().map(k => `${k}=${qs[k]}`).join('&')).digest('hex');
  const r = await fetch(U + '/api/stores/shopify/callback?' + new URLSearchParams({ ...qs, hmac }), { redirect: 'manual' });
  assert.equal(r.status, 502, 'a good signature goes on to Shopify, which is not reachable from the tests'); assert.equal((await r.json()).error, 'shopify_failed');
  delete process.env.BR_SHOPIFY_KEY; delete process.env.BR_SHOPIFY_SECRET;
});

test('the app is served at /', async () => { const r = await fetch(U + '/'); assert.equal(r.status, 200); assert.match(await r.text(), /Backroom/) });

test('boot returns everything for one person in one call', async () => {
  const b = await api('GET', '/api/boot', null, ali);
  for (const k of ['me', 'stores', 'issues', 'posts', 'feed', 'brands', 'communities', 'events', 'providers', 'requests', 'provider_requests', 'chats', 'asks', 'notes', 'deals']) assert.ok(k in b.body, k);
  assert.equal(b.body.me.brand.name, 'Maple Kitchen Co'); assert.ok(b.body.requests.length >= 2); assert.ok(b.body.chats.length >= 3);
  const p = await api('GET', '/api/boot', null, pro); assert.ok(p.body.provider_requests.length >= 1); assert.equal(p.body.provider_requests.find(r => r.picked).picked, 'me');
  assert.equal((await api('GET', '/api/boot')).status, 401);
});

test('a feed picture must be a small image', async () => {
  assert.equal((await api('POST', '/api/feed', { text: 'x', img: 'javascript:alert(1)' }, ali)).body.error, 'bad_image');
  const ok = await api('POST', '/api/feed', { text: 'New colours.', kind: 'launch', img: 'data:image/png;base64,iVBORw0KGgo=' }, ali); assert.equal(ok.status, 201); assert.match(ok.body.img, /^data:image\/png/);
});

test('helped: not on news, not on your own post', async () => {
  const own = await api('POST', '/api/posts', { type: 'Warning', text: 'Fake buyer emails asking for a refund outside Amazon.' }, bea);
  assert.equal((await api('POST', `/api/posts/${own.body.id}/helped`, null, bea)).body.error, 'own_post');
  assert.equal((await api('POST', `/api/posts/${own.body.id}/helped`, null, ali)).body.helped, 1);
  const news = (await api('GET', '/api/threads?filter=News')).body.items[0].item; assert.equal((await api('POST', `/api/posts/${news.id}/helped`, null, ali)).body.error, 'news');
});

test('delete a post; delete an account needs confirm and keeps posts under Deleted seller', async () => {
  const p = await api('POST', '/api/posts', { text: 'Temporary question about labels?' }, cal);
  assert.equal((await api('DELETE', `/api/posts/${p.body.id}`, null, ali)).status, 404);
  assert.equal((await api('DELETE', `/api/posts/${p.body.id}`, null, cal)).body.ok, true);
  const keep = await api('POST', '/api/posts', { text: 'Does anyone ship batteries by sea?' }, cal);
  assert.equal((await api('DELETE', '/api/me', {}, cal)).body.error, 'confirm');
  assert.equal((await api('DELETE', '/api/me', { confirm: true }, cal)).body.ok, true);
  assert.equal((await api('GET', '/api/me', null, cal)).status, 401, 'the session is gone');
  assert.equal((await api('GET', `/api/posts/${keep.body.id}`)).body.by.alias, 'Deleted seller');
});

test('the phone app origin gets CORS; others do not', async () => {
  const a = await fetch(U + '/api/health', { headers: { origin: 'capacitor://localhost' } }); assert.equal(a.headers.get('access-control-allow-origin'), 'capacitor://localhost');
  const b = await fetch(U + '/api/health', { headers: { origin: 'https://evil.example' } }); assert.equal(b.headers.get('access-control-allow-origin'), null);
  const o = await fetch(U + '/api/posts', { method: 'OPTIONS', headers: { origin: 'https://localhost' } }); assert.equal(o.status, 204);
  const h = await (await fetch(U + '/api/health')).json(); assert.equal(h.manual_stores, true); assert.equal(h.shopify, false);
});
