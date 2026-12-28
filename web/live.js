/* Backroom live mode.
   Served by a Backroom server, the app signs in with a real email code and every screen reads
   from and writes to the API. Opened anywhere else (a file, a preview) it stays the clickable
   prototype on sample data.

   How it works: each action keeps the prototype's own handler, so the screen answers at once.
   The same action is sent to the server, and the app then reloads everything from /api/boot,
   so the server is always the truth. Actions that used to fake an answer (a quote arriving,
   a reply in a chat) are replaced outright: in live mode only real people answer. */
window.BRLive = (() => {
  const API = String(window.BR_API || '').replace(/\/$/, '');
  const TK = 'br-token';
  let B = null, H = null, ME = null, token = localStorage.getItem(TK) || '', lastBoot = '', poller = null;

  const MK = { amz: 'Amazon US', wm: 'Walmart', sh: 'Shopify', tt: 'TikTok Shop', et: 'Etsy', eb: 'eBay' };
  const MKK = Object.fromEntries(Object.entries(MK).map(([k, v]) => [v, k]));
  const TRK = { 'Sales drop': 'sales', 'Listing hidden': 'hidden', 'Payout late': 'payout', 'Shipping stuck': 'shipping' };
  const TRL = { sales: 'Sales drop', hidden: 'Listing hidden', payout: 'Payout late', shipping: 'Shipping stuck', suspended: 'Suspended', fees: 'Fee change', ads: 'Ad costs' };
  const LV = { 'Registered': 1, 'Checked': 2, 'Proven by sellers': 3 };
  const PAL = ['#41525c', '#5b3fa8', '#1f5a92', '#8c2f5d', '#3c6e3f', '#a34a12', '#b4690e', '#0e7c6b'];
  const LATER = { money: 'Payouts and bills', pay: 'Payouts', claims: 'Claims', claim: 'A claim', case: 'Your case', plan: 'Appeal plan', circle: 'Your Circle', checkin: 'Check-in', call: 'Circle call', routes: 'Routes that worked' };
  const num = id => +String(id).replace(/^\D+/, '');
  const S = () => B.S;

  /* ---------- talking to the server ---------- */
  async function call(method, path, body) {
    let r;
    try { r = await fetch(API + path, { method, headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) }) }
    catch (e) { throw Object.assign(new Error('No connection to Backroom. Check the internet and try again.'), { status: 0 }) }
    let j = {}; try { j = await r.json() } catch (e) { }
    if (!r.ok) throw Object.assign(new Error(j.message || 'The server answered ' + r.status + '.'), { status: r.status, code: j.error, body: j });
    return j;
  }
  const fail = e => { if (e && e.status === 401 && token) { drop(); B.toast('Signed out. Sign in again with your email code.'); return } B.toast(e && e.message || 'Something went wrong.') };
  const sync = p => Promise.resolve(p).then(refresh).catch(e => { fail(e); refresh().catch(() => { }) });
  async function refresh() { await hydrate(); safeRender() }

  /* ---------- turning server answers into the app's shapes ---------- */
  const ago = t => { if (!t) return 'now'; const m = Math.max(0, Math.round((Date.now() - Date.parse(String(t).replace(' ', 'T') + 'Z')) / 60000)); return m < 1 ? 'now' : m < 60 ? m + 'm' : m < 1440 ? Math.round(m / 60) + 'h' : m < 10080 ? Math.round(m / 1440) + 'd' : m < 43200 ? Math.round(m / 10080) + 'w' : Math.round(m / 43200) + 'mo' };
  const one = x => x ? 1 : 0;
  const pid = p => {
    if (!p) return 'x';
    if (ME && p.id === ME.id) return 'me';
    const id = 'u' + p.id;
    PEOPLE[id] = { alias: p.alias || p.name || 'Seller', cat: p.cat || '', band: p.band || '', yrs: p.yrs || 0, mk: p.stores || 0, fixes: p.fixes || 0 };
    COL[id] = PAL[p.id % PAL.length];
    return id;
  };
  const myBrandId = () => ME && ME.brand ? ME.brand.id : null;
  const sid = id => 's' + id;

  const mPost = p => {
    const o = {
      id: 'p' + p.id, _id: p.id, by: p.type === 'News' ? 'news' : pid(p.by), topic: p.type === 'Case' ? 'Question' : p.type,
      tag: p.type === 'Case' ? 'Case' : (p.cat || ''), cat: p.cat || '', mkt: p.marketplace || '', ago: ago(p.created_at),
      t: (p.type === 'Guide' || p.type === 'News') ? (p.title || p.text) : p.text,
      h: p.helped - one(p.helped_me), hm: p.helped_me, sv: p.saved,
      rep: (p.replies || []).map(r => ({ _id: r.id, by: pid(r.by), t: r.text, ago: ago(r.created_at), hc: r.helpful - one(r.voted), hm: r.voted }))
    };
    if (p.community) o.com = 'c' + p.community.id;
    if (p.type === 'News') { o.src = p.src; o.why = p.why }
    if (p.type === 'Guide') o.steps = p.steps;
    if (p.options) o.poll = { opts: p.options.map((x, i) => [x.text, x.votes - one(p.voted === i)]), my: p.voted == null ? null : p.voted };
    if (p.fixed_reply_id) { const i = o.rep.findIndex(r => r._id === p.fixed_reply_id); if (i >= 0) o.fixed = i }
    return o;
  };
  const mIssue = i => {
    const a = ago(i.started_at);
    return {
      id: 'i' + i.id, _id: i.id, sev: i.count >= 10 ? 'r' : 'w', kind: TRL[i.kind] || i.title, mkt: i.marketplace, cat: i.cat || 'All categories',
      title: i.title, since: a === 'now' ? 'Started just now' : 'Started ' + a + ' ago', n: i.count - one(i.me_too), me: i.me_too, find: [], ago: a,
      tips: (i.tips || []).map(t => ({ _id: t.id, by: pid(t.by), t: t.text, w: t.worked - one(t.worked_me), wm: t.worked_me }))
    };
  };
  const mProv = p => ({
    id: 'v' + p.id, _id: p.id, type: p.type, name: p.name, where: p.place, makes: p.makes, lv: LV[p.level] || 1, pics: [],
    reviews: (p.reviews || []).map(r => ({ _id: r.id, r: r.rating, t: r.text, by: pid(r.by), ago: ago(r.created_at), pending: !r.invoice, answer: r.answer || '' })),
    reports: (p.reports || []).map(r => ({ _id: r.id, by: r.mine ? 'me' : 'x', reason: r.reason, t: r.text, ago: ago(r.created_at), st: r.answer ? 'answered' : 'checking', answer: r.answer || '' }))
  });
  const mQuote = (q, biz) => ({ _id: q.id, biz, price: q.price, days: q.days, moq: q.moq, inco: q.inco, valid: q.valid, note: q.note, ago: ago(q.created_at) });
  const mReq = r => {
    const picked = r.picked_quote_id && r.quotes.find(q => q.id === r.picked_quote_id);
    return { id: 'q' + r.id, _id: r.id, by: 'me', type: r.type, to: r.to ? 'v' + r.to : undefined, what: r.what, qty: r.qty, when: r.due, where: '', spec: r.spec, note: r.note, ago: ago(r.created_at), pick: picked ? 'v' + picked.provider.id : null, quotes: r.quotes.map(q => mQuote(q, 'v' + q.provider.id)) };
  };
  const mPReq = (r, vid) => ({ id: 'q' + r.id, _id: r.id, by: 'x', type: r.type, what: r.what, qty: r.qty, when: r.due, where: '', spec: r.spec, note: r.note, ago: ago(r.created_at), pick: r.picked === 'me' ? vid : r.picked === 'other' ? 'v0' : null, others: r.others, quotes: r.mine ? [mQuote(r.mine, vid)] : [] });
  const mChat = c => {
    const mine = { person: ME.id, brand: myBrandId(), provider: ME.provider ? ME.provider.id : null };
    const other = c.members.find(m => mine[m.party] !== m.id) || c.members[0];
    const asProvider = c.as === 'provider';
    const last = c.messages[c.messages.length - 1];
    const o = { id: 't' + c.id, _id: c.id, un: false, ago: ago(last ? last.created_at : c.created_at) };
    if (asProvider) { o.with = 'v' + ME.provider.id; o.buyer = pid({ id: other.id, alias: other.name }); o.msgs = c.messages.map(m => ({ f: m.party === 'provider' ? 'them' : 'me', t: m.text })) }
    else {
      o.with = other.party === 'brand' ? sid(other.id) : other.party === 'provider' ? 'v' + other.id : pid({ id: other.id, alias: other.name });
      if (other.party === 'brand') o.shop = true;
      o.msgs = c.messages.map(m => ({ f: m.mine ? 'me' : 'them', t: m.text }));
    }
    return o;
  };
  const NIC = { reply: 'bubble', tip: 'check', quote: 'quote', picked: 'check', ask: 'user', accepted: 'bubble' };
  const goOf = l => { let m; if ((m = /^\/api\/posts\/(\d+)/.exec(l))) return ['post', 'p' + m[1]]; if ((m = /^\/api\/issues\/(\d+)/.exec(l))) return ['alert', 'i' + m[1]]; if ((m = /^\/api\/requests\/(\d+)/.exec(l))) return ['request', 'q' + m[1]]; if ((m = /^\/api\/chats\/(\d+)/.exec(l))) return ['chat', 't' + m[1]]; return ['inbox'] };
  const evDays = day => { let t = Date.parse(day); if (isNaN(t)) t = Date.parse(day + ' ' + new Date().getFullYear()); if (isNaN(t)) return null; if (t < Date.now() - 864e5 * 2 && !/\d{4}/.test(day)) t = Date.parse(day + ' ' + (new Date().getFullYear() + 1)); return Math.max(0, Math.round((t - Date.now()) / 864e5)) };

  /* An empty state: the prototype's shapes, none of its sample content. */
  function blank() {
    const s = seed();
    Object.assign(s, { on: false, mode: 'seller', alerts: [], posts: [], vendors: [], reqs: [], deals: [], claims: [], threads: [], asks: [], notes: [], routes: [], bench: [], rules: [], shops: [], fposts: [], coms: [], events: [], watch: [], fol: {}, lk: {}, prod: {}, gone: {}, blk: {}, case: null, d: {}, nav: [{ s: 'threads', p: {} }], tab: 'threads' });
    s.me = { ...s.me, alias: '', name: '', hide: true, cat: '', band: '', yrs: 0, stores: { amz: false, wm: false, sh: false, tt: false, et: false, eb: false }, showbiz: false, bizname: '', checked: true, nostore: true };
    s.biz = { id: 'v0', skip: {}, used: 0, plan: 3, price: 49, replies: {} };
    s.ob = { ...s.ob, side: 'seller', step: 'welcome', email: '', code: '', sent: false };
    s.circle = { ...s.circle, members: [], checkins: [] };
    s.new = false; s.gs = true;
    return s;
  }

  async function hydrate() {
    const d = await call('GET', '/api/boot');
    lastBoot = JSON.stringify(d);
    ME = d.me;
    const s = S();
    const keepSv = Object.fromEntries(s.fposts.filter(f => f.sv).map(f => [f.id, 1]));
    const keepVfol = Object.fromEntries(Object.entries(s.fol).filter(([k, v]) => k[0] === 'v' && v));
    const keepUn = Object.fromEntries(s.threads.map(t => [t.id, t.msgs.length]));

    s.me.alias = ME.alias; s.me.cat = ME.cat || ''; s.me.band = ME.band || ''; s.me.yrs = ME.yrs || 0;
    s.me.stores = Object.fromEntries(Object.keys(MK).map(k => [k, d.stores.some(x => x.marketplace === MK[k])]));
    s.me.nostore = !ME.brand;

    s.posts = d.posts.map(mPost);
    s.alerts = d.issues.map(mIssue);
    s.vendors = d.providers.map(mProv);
    s.prod = Object.fromEntries(d.providers.map(p => ['v' + p.id, p.products.map(x => [x.name, x.price, x.moq])]));
    s._prodIds = Object.fromEntries(d.providers.map(p => ['v' + p.id, p.products.map(x => x.id)]));
    s.shops = d.brands.map(b => ({ id: sid(b.id), _id: b.id, name: b.name, cat: b.cat, mk: b.markets.map(m => MKK[m]).filter(Boolean), city: b.city, since: b.since, about: b.about, fol: b.followers - one(b.following), whole: b.wholesale, mine: b.id === myBrandId(), products: b.products.map(x => [x.name, x.price]) }));
    if (!ME.brand) s.shops.push({ id: 'sme', name: '', cat: ME.cat || '', mk: [], city: '', since: new Date().getFullYear(), about: '', fol: 0, whole: false, mine: true, products: [] });
    s.fol = { ...keepVfol, ...Object.fromEntries(d.brands.filter(b => b.following).map(b => [sid(b.id), true])) };
    s.fposts = d.feed.map(f => ({ id: 'f' + f.id, _id: f.id, shop: sid(f.brand.id), kind: f.kind, art: f.art || 'boxes', img: f.img || '', t: f.text, lk: f.likes - one(f.liked), cm: f.comments.map(c => [sid(c.brand_id), c.text]), ago: ago(f.created_at), sv: !!keepSv['f' + f.id] }));
    s.lk = Object.fromEntries(d.feed.filter(f => f.liked).map(f => ['f' + f.id, true]));
    s.coms = d.communities.map(c => ({ id: 'c' + c.id, _id: c.id, name: c.name, kind: c.kind, n: c.members, joined: c.joined, about: c.about, links: c.links.map(l => 'c' + l.id), tags: c.tags }));
    s.events = d.events.map(e => { const dd = evDays(e.day); return { id: 'e' + e.id, _id: e.id, com: 'c' + e.community.id, t: e.title, kind: e.kind, d: dd == null ? 30 : dd, dtxt: dd == null ? e.day : undefined, time: e.time, where: e.place, host: e.host ? pid(e.host) : 'x', going: e.going - one(e.me), me: e.me, about: e.about } });
    s.deals = d.deals.map(x => ({ id: 'd' + x.id, _id: x.id, kind: x.kind, title: x.title, detail: x.detail, price: x.price || 'Ask', where: x.where || 'Not given', by: x.mine ? 'me' : pid(x.by), int: 0, art: x.kind === 'Shared container' ? 'ship' : 'boxes' }));
    s.reqs = d.requests.map(mReq);
    if (ME.provider) {
      const vid = 'v' + ME.provider.id;
      s.reqs = s.reqs.concat(d.provider_requests.map(r => mPReq(r, vid)));
      s.biz = { ...s.biz, id: vid, used: ME.provider.quotes_this_month, plan: ME.provider.quota == null ? 999 : ME.provider.quota };
    } else s.biz = { ...s.biz, id: 'v0' };
    s.threads = d.chats.map(mChat);
    s.threads.forEach(t => { if (keepUn[t.id] != null && t.msgs.length > keepUn[t.id] && t.msgs[t.msgs.length - 1].f !== (t.buyer ? 'them' : 'me')) t.un = true });
    s.asks = d.asks.map(a => ({ id: 'k' + a.id, _id: a.id, from: pid(a.from), why: a.why || 'Wants to talk.', ago: ago(a.created_at) }));
    s.notes = d.notes.map(x => ({ id: 'n' + x.id, _id: x.id, ic: NIC[x.kind] || 'bell', sev: '', t: x.text, ago: ago(x.created_at), go: goOf(x.link || ''), nw: !x.read }));
    fixNav();
  }

  /* A screen whose item is gone (deleted, or replaced by the server's copy) goes back one step. */
  function fixNav() {
    const s = S(), find = { post: id => s.posts.some(x => x.id === id), alert: id => s.alerts.some(x => x.id === id), check: id => !id || s.alerts.some(x => x.id === id), fpost: id => s.fposts.some(x => x.id === id), store: id => s.shops.some(x => x.id === id), request: id => s.reqs.some(x => x.id === id), 'b-request': id => s.reqs.some(x => x.id === id), chat: id => s.threads.some(x => x.id === id), community: id => s.coms.some(x => x.id === id), event: id => s.events.some(x => x.id === id), business: id => s.vendors.some(x => x.id === id), deal: id => s.deals.some(x => x.id === id), seller: id => !!PEOPLE[id] || id === 'me' };
    s.nav = s.nav.filter((n, i) => i === 0 || !find[n.s] || find[n.s](n.p && n.p.id));
    if (!s.nav.length) s.nav = [{ s: s.tab || 'threads', p: {} }];
  }
  function safeRender() { const a = document.activeElement; if (a && /INPUT|TEXTAREA/.test(a.tagName) && a.value) return; B.render() }

  /* ---------- signing in and out ---------- */
  function drop() { token = ''; ME = null; localStorage.removeItem(TK); clearInterval(poller); B.S = blank(); B.render() }
  function enter(mode) {
    const s = S(); s.on = true; s.sheet = null;
    if (mode === 'biz') { s.mode = 'biz'; s.tab = 'b-requests'; s.nav = [{ s: 'b-requests', p: {} }] }
    else { s.mode = 'seller'; s.tab = 'threads'; s.nav = [{ s: 'threads', p: {} }] }
    startPolling();
  }
  function startPolling() {
    clearInterval(poller);
    poller = setInterval(async () => {
      if (!token || document.hidden || !S().on) return;
      try { const d = await call('GET', '/api/boot'); if (JSON.stringify(d) !== lastBoot) { await hydrate(); safeRender() } } catch (e) { if (e.status === 401) drop() }
    }, 15000);
  }

  /* ---------- the actions ---------- */
  function wire() {
    const A = B.A, F = B.F, OB = B.OB, SC = B.SC;
    const wrap = (o, k, fn) => { const orig = o[k]; o[k] = (...a) => fn(orig || (() => { }), ...a) };
    const d = () => S().d;

    /* onboarding */
    wrap(F, 'email', async o => {
      const s = S(), v = s.ob.email.trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return o();
      try { const r = await call('POST', '/api/auth/code', { email: v }); o(); if (r.code) B.toast('Development server: your code is ' + r.code + '.'); else B.toast('Code sent to ' + v + '. It works for ten minutes.') } catch (e) { fail(e) }
    });
    wrap(F, 'code', async o => {
      const s = S();
      if (!/^\d{6}$/.test(s.ob.code)) return o();
      try {
        const r = await call('POST', '/api/auth/login', { email: s.ob.email.trim(), code: s.ob.code });
        token = r.token; localStorage.setItem(TK, token); ME = r.me;
        await hydrate();
        if (s.ob.side === 'biz' ? ME.provider : ME.verified) { s.ob.code = ''; s.ob.sent = false; enter(s.ob.side === 'biz' ? 'biz' : 'seller'); B.render(); B.toast('Welcome back, ' + ME.alias + '.'); return }
        o();
      } catch (e) { fail(e) }
    });
    wrap(A, 'allow', async (o, el) => {
      const m = el.dataset.id, mk = MK[m];
      if (H.manual_stores) {
        try { await call('POST', '/api/stores', { marketplace: mk, name: 'My ' + mk + ' store' }); o(el); await hydrate() } catch (e) { S().sheet = null; B.render(); fail(e) }
        return;
      }
      if (m === 'sh' && H.shopify) {
        const shop = (prompt('Your Shopify address, like yourshop.myshopify.com') || '').trim().toLowerCase();
        if (!shop) return;
        try { const r = await call('GET', '/api/stores/shopify/start?shop=' + encodeURIComponent(shop)); location.href = r.url } catch (e) { fail(e) }
        return;
      }
      S().sheet = null; B.render();
      B.toast(mk === 'Shopify' ? 'Shopify is not set up on this server yet.' : 'Connecting ' + mk + ' is not built yet. Shopify works today.');
    });
    wrap(A, 'ob', async (o, el) => {
      const s = S(), to = el.dataset.v;
      try {
        if (to === 'storefront') await call('PATCH', '/api/me', { cat: s.me.cat, band: s.me.band });
        if (to === 'bdone') { const name = (d()['ob-bname'] || '').trim(); if (!name) { B.toast('Give your business name.'); return } if (!ME.provider) await call('POST', '/api/provider', { type: s.ob.type || 'Supplier', name, place: (s.ob.where || '').trim(), makes: (s.ob.makes || '').trim() }); await hydrate() }
      } catch (e) { fail(e); return }
      o(el);
    });
    wrap(A, 'mkstore', async o => {
      const x = d(), name = (x['sf-n'] || '').trim();
      if (!name) { B.toast('Give your store\'s name, or press Skip for now.'); return }
      try { await call(ME.brand ? 'PATCH' : 'POST', '/api/brand', { name, city: (x['sf-c'] || '').trim(), about: (x['sf-a'] || '').trim(), wholesale: !!x['sf-w'], cat: S().me.cat }); await hydrate(); o() } catch (e) { fail(e) }
    });
    wrap(A, 'finish', async (o, el) => { try { await hydrate() } catch (e) { } o(el); startPolling() });
    wrap(A, 'finishb', async o => { try { await hydrate() } catch (e) { } o(); startPolling() });
    wrap(A, 'signout', async () => { try { await call('POST', '/api/auth/logout') } catch (e) { } drop() });
    wrap(A, 'reset', async () => { try { await call('POST', '/api/auth/logout') } catch (e) { } drop() });
    wrap(A, 'delete', async () => { try { await call('DELETE', '/api/me', { confirm: true }); drop(); B.toast('Account deleted. Your posts stay, under "Deleted seller".') } catch (e) { fail(e) } });
    wrap(A, 'tobiz', o => { if (ME && ME.provider) { o(); const s = S(); B.toast('You are now ' + ME.provider.name + '.'); return } const s = S(); s.sheet = null; s.on = false; s.ob.side = 'biz'; s.ob.step = 'kind'; B.render() });
    wrap(A, 'toseller', o => { if (ME && ME.verified) return o(); const s = S(); s.sheet = null; s.on = false; s.ob.side = 'seller'; s.ob.step = 'store'; B.render() });
    const papers = OB.papers; OB.papers = () => papers().replace('<label class="f"><span>What you make or do</span>', `<label class="f"><span>Business name</span><input type="text" id="ob-bname" data-d="ob-bname" value="${(d()['ob-bname'] || '').replace(/"/g, '&quot;')}" placeholder="Meridian Textiles"></label><label class="f"><span>What you make or do</span>`);
    const nameStep = OB.name; OB.name = () => nameStep().replace(/<p class="small mt">Prototype:[^<]*<\/p>/, '<p class="small mt">Your category and size are set from your store once its data is read. You can change them under Edit profile.</p>');
    const sf = OB.storefront; OB.storefront = () => { const x = d(); if (x['sf-n'] == null) { x['sf-n'] = ''; x['sf-c'] = ''; x['sf-a'] = ''; x['sf-w'] = '' } return sf() };

    /* threads */
    wrap(A, 'metoo', (o, el) => { o(el); sync(call('POST', `/api/issues/${num(el.dataset.id)}/metoo`)) });
    wrap(A, 'uncount', (o, el) => { o(el); sync(call('POST', `/api/issues/${num(el.dataset.id)}/metoo`)) });
    wrap(A, 'report', async (o, el) => {
      const s = S(), kind = TRK[el.dataset.v] || 'sales', mk = s.d['tr-m'] || Object.keys(MK).filter(k => s.me.stores[k]).map(k => MK[k])[0] || 'Amazon US';
      try { const r = await call('POST', '/api/issues/report', { kind, marketplace: mk, cat: s.me.cat }); delete s.d['tr-m']; await hydrate(); B.go('check', { id: 'i' + r.id }) } catch (e) { fail(e) }
    });
    wrap(A, 'worked', (o, el) => { const a = S().alerts.find(x => x.id === el.dataset.id), t = a && a.tips[+el.dataset.i]; o(el); if (t) sync(call('POST', `/api/tips/${t._id}/worked`)) });
    wrap(F, 'tip', (o, id) => { const t = (d()['tip-' + id] || '').trim(); o(id); if (t) sync(call('POST', `/api/issues/${num(id)}/tips`, { text: t })) });
    wrap(A, 'helpful', (o, el) => { o(el); sync(call('POST', `/api/posts/${num(el.dataset.id)}/helped`)) });
    wrap(A, 'save', (o, el) => { o(el); sync(call('POST', `/api/posts/${num(el.dataset.id)}/save`)) });
    wrap(A, 'vote', (o, el) => { o(el); sync(call('POST', `/api/posts/${num(el.dataset.id)}/vote`, { idx: +el.dataset.i })) });
    wrap(A, 'cmlike', (o, el) => { const p = S().posts.find(x => x.id === el.dataset.id), r = p && p.rep[+el.dataset.i]; o(el); if (r) sync(call('POST', `/api/replies/${r._id}/helpful`)) });
    wrap(A, 'fixedit', (o, el) => { const p = S().posts.find(x => x.id === el.dataset.id), r = p && p.rep[+el.dataset.i]; o(el); if (r) sync(call('POST', `/api/posts/${p._id}/fixed`, { reply_id: r._id })) });
    wrap(F, 'reply', (o, id) => { const t = (d()['re-' + id] || '').trim(); o(id); if (t) sync(call('POST', `/api/posts/${num(id)}/replies`, { text: t })) });
    wrap(A, 'sharepost', async o => {
      const s = S(), x = { ...s.d }, before = s.posts[0];
      o();
      const made = s.posts[0];
      if (!made || made === before || made._id) return;
      const k = x['np-k'] || 'Question', t = (x['np-t'] || '').trim(), body = { type: k, marketplace: x['np-m'] || made.mkt || '', text: t };
      if (k === 'Guide') { body.title = t; body.steps = (x['np-st'] || '').split('\n').map(z => z.replace(/^\s*\d+[.)]\s*/, '').trim()).filter(Boolean) }
      if (k === 'Worked') body.text = ['wk1', 'wk2', 'wk3'].map(z => (x[z] || '').trim()).filter(Boolean).join('. ');
      if (k === 'Poll') body.options = [0, 1, 2, 3].map(i => (x['po' + i] || '').trim()).filter(Boolean);
      try {
        const r = await call('POST', '/api/posts', body);
        await hydrate();
        s.nav.forEach(n => { if (n.p && n.p.id === made.id) n.p.id = 'p' + r.id });
        B.render();
      } catch (e) { s.posts = s.posts.filter(p => p !== made); fixNav(); B.render(); fail(e) }
    });
    wrap(F, 'cpost', (o, id) => { const t = (d()['cp-' + id] || '').trim(); o(id); if (t) sync(call('POST', '/api/posts', { type: t.endsWith('?') ? 'Question' : 'Note', text: t, community_id: num(id) })) });
    wrap(A, 'gone', (o, el) => {
      const id = el.dataset.id, p = S().posts.find(x => x.id === id);
      o(el);
      if (!p) return;
      if (p.by === 'me') sync(call('DELETE', `/api/posts/${p._id}`));
      else if (el.dataset.v) sync(call('POST', '/api/reports', { kind: 'post', id: p._id, reason: 'Reported from the app' }));
    });
    wrap(A, 'note', (o, el) => { o(el); call('POST', '/api/notes/read').catch(() => { }) });

    /* feed and store pages */
    wrap(A, 'like', (o, el) => { o(el); sync(call('POST', `/api/feed/${num(el.dataset.id)}/like`)) });
    wrap(A, 'follow', (o, el) => { const id = el.dataset.id; o(el); if (id[0] === 's') sync(call('POST', `/api/brands/${num(id)}/follow`)) });
    wrap(F, 'fcm', (o, id) => { const t = (d()['fc-' + id] || '').trim(); if (!ME.brand) { B.toast('Stores comment as stores. Make your store page first.'); return } o(id); if (t) sync(call('POST', `/api/feed/${num(id)}/comments`, { text: t })) });
    wrap(A, 'fpost', async o => {
      const x = d(), t = (x['fp-t'] || '').trim(), img = B.TMP.img || '';
      if (!ME.brand) { S().sheet = { k: 'editstore', p: {} }; B.render(); B.toast('Make your store page first. A brand posts to the Feed.'); return }
      if (!t) return o();
      try { await call('POST', '/api/feed', { text: t, kind: x['fp-k'] || 'launch', art: x['fp-a'] || 'bottlec', img }); o(); await hydrate(); B.render() } catch (e) { fail(e) }
    });
    wrap(A, 'fgone', (o, el) => {
      const f = S().fposts.find(x => x.id === el.dataset.id), mine = f && S().shops.find(s => s.id === f.shop && s.mine);
      o(el);
      if (!f) return;
      if (mine) sync(call('DELETE', `/api/feed/${f._id}`));
      else if (el.dataset.v) sync(call('POST', '/api/reports', { kind: 'feed', id: f._id, reason: 'Reported from the app' }));
    });
    wrap(F, 'editstore', async o => {
      const x = d(), name = (x['es-n'] || '').trim() || (ME.brand && ME.brand.name) || '';
      if (!name) { B.toast('Give your store\'s name.'); return }
      try { await call(ME.brand ? 'PATCH' : 'POST', '/api/brand', { name, city: (x['es-c'] || '').trim(), about: (x['es-a'] || '').trim(), wholesale: !!x['es-w'], cat: S().me.cat }); o(); await hydrate(); B.render() } catch (e) { fail(e) }
    });
    wrap(A, 'storemsg', async (o, el) => {
      const id = el.dataset.id;
      if (!ME.brand) { S().sheet = { k: 'editstore', p: {} }; B.render(); B.toast('Stores message as stores. Make your store page first.'); return }
      try { const c = await call('POST', `/api/brands/${num(id)}/message`, el.dataset.v ? { text: 'Hi, could you send the wholesale sheet?' } : {}); await hydrate(); S().sheet = null; B.go('chat', { id: 't' + c.id }) } catch (e) { fail(e) }
    });

    /* services */
    F.request = async () => {
      const s = S(), x = s.d, w = (x['rq-w'] || '').trim();
      if (!w) { B.toast('Say what you need first.'); return }
      const ty = x['rq-type'] || 'Supplier', to = x['rq-to'];
      const spec = (RQF[ty] || []).filter(f => !['rq-w', 'rq-q', 'rq-d', 'rq-n'].includes(f[0])).map(f => [f[1], (x[f[0]] || '').trim()]).filter(z => z[1]);
      try {
        const r = await call('POST', '/api/requests', { type: ty, what: w, qty: (x['rq-q'] || '').trim(), due: (x['rq-d'] || '').trim(), spec, note: (x['rq-n'] || '').trim(), to: to ? num(to) : undefined });
        Object.keys(s.d).filter(k => k.startsWith('rq-')).forEach(k => delete s.d[k]);
        await hydrate(); s.nav.pop(); s.tab = 'services'; B.go('request', { id: 'q' + r.id });
        B.toast(r.matched ? `Sent to ${B.plural(r.matched, 'provider')}. Quotes arrive here.` : 'Sent. No provider of this kind is on Backroom yet. You will hear when one quotes.');
      } catch (e) { fail(e) }
    };
    wrap(A, 'pick', async (o, el) => {
      const s = S(), r = s.reqs.find(x => x.id === el.dataset.id), q = r && r.quotes.find(x => x.biz === el.dataset.v);
      if (!q) return;
      try {
        const p = await call('POST', `/api/requests/${r._id}/pick`, { quote_id: q._id });
        await call('POST', `/api/chats/${p.chat_id}/messages`, { text: `I picked your quote for ${r.what.toLowerCase()}. What do you need from me to start?` });
        await hydrate(); s.sheet = null; B.go('chat', { id: 't' + p.chat_id });
        const v = s.vendors.find(x => x.id === el.dataset.v); B.toast((v ? v.name : 'They') + ' can now see your alias.');
      } catch (e) { fail(e) }
    });
    wrap(A, 'review', async (o, el) => {
      const x = d(), r = +(x['rv-r'] || 0), t = (x['rv-t'] || '').trim(), proof = !!B.TMP.proof, v = S().vendors.find(z => z.id === el.dataset.id);
      const before = v && v.reviews[0];
      o(el);
      if (!v || v.reviews[0] === before) return;
      sync(call('POST', `/api/providers/${v._id}/reviews`, { rating: r, text: t, invoice: proof }));
    });
    wrap(A, 'vreportsend', async (o, el) => {
      const x = d(), r = x['rp-r'], t = (x['rp-t'] || '').trim(), v = S().vendors.find(z => z.id === el.dataset.id);
      o(el);
      if (!v || !r || t.length < 20) return;
      sync(call('POST', `/api/providers/${v._id}/reports`, { reason: r, text: t }));
    });
    wrap(F, 'deal', async o => {
      const x = d(), t = (x['dl-t'] || '').trim();
      if (!t) return o();
      try { await call('POST', '/api/deals', { kind: x['dl-k'] || 'Shared container', title: t, detail: x['dl-d'] || '', price: x['dl-p'] || '', where: x['dl-w'] || '' }); o(); await hydrate(); B.render() } catch (e) { fail(e) }
    });
    A.dealmsg = async el => {
      const x = S().deals.find(z => z.id === el.dataset.id);
      if (!x || x.by === 'me') return;
      try { await call('POST', `/api/people/${num(x.by)}/ask`, { why: 'About your deal: ' + x.title }); B.toast('Asked. They see your alias and the deal, and choose whether to talk.') } catch (e) { fail(e) }
    };
    A.reqmsg = async el => {
      const id = el.dataset.id; if (S().sentReq[id]) return;
      try { await call('POST', `/api/people/${num(id)}/ask`, { why: 'Saw your answers in Threads.' }); S().sentReq[id] = true; B.render(); B.toast('Request sent. They decide if you can chat.') } catch (e) { fail(e) }
    };

    /* provider side */
    F.quote = async id => {
      const s = S(), x = s.d, n = v => parseFloat(String(v || '').replace(/[^\d.]/g, '')) || 0;
      const p = n(x['bq-p']), dd = Math.round(n(x['bq-d'])), vd = Math.round(n(x['bq-v'] || '14'));
      if (!(p > 0)) { B.toast('Enter a price, like 1.42.'); return }
      if (!(dd > 0)) { B.toast('Enter the number of days, like 28.'); return }
      const r = s.reqs.find(z => z.id === id); if (!r) return;
      try {
        await call('POST', `/api/requests/${r._id}/quotes`, { price: p, days: dd, moq: (x['bq-m'] || '').trim(), inco: x['bq-i'] || 'FOB', valid: vd > 0 ? vd : 14, note: (x['bq-n'] || '').trim() });
        B.clr('bq-p', 'bq-p2', 'bq-d', 'bq-m', 'bq-i', 'bq-s', 'bq-v', 'bq-n'); await hydrate(); B.render(); B.toast('Sent. The seller sees it now, without your competitors\' names.');
      } catch (e) { fail(e) }
    };
    wrap(A, 'withdraw', async (o, el) => { const r = S().reqs.find(z => z.id === el.dataset.id), q = r && r.quotes.find(z => z.biz === S().biz.id); if (!q) return o(el); try { await call('DELETE', `/api/quotes/${q._id}`); o(el); await hydrate(); B.render() } catch (e) { fail(e) } });
    wrap(F, 'answer', (o, i) => {
      const s = S(), t = (s.d['an-t'] || '').trim(), k = s.sheet && s.sheet.p.k, v = s.vendors.find(z => z.id === s.biz.id), item = v && (k === 'rep' ? v.reports : v.reviews)[+i];
      o(i);
      if (t && item) sync(call('POST', k === 'rep' ? `/api/provider/reports/${item._id}/answer` : `/api/provider/reviews/${item._id}/answer`, { text: t }));
    });
    wrap(F, 'product', (o, i) => {
      const s = S(), x = s.d, name = (x['pd-n'] || '').trim(), ids = (s._prodIds || {})[s.biz.id] || [];
      const body = { name, price: (x['pd-p'] || '').trim(), moq: (x['pd-m'] || '').trim() };
      if (i !== '' && i != null && ids[+i]) body.id = ids[+i];
      o(i);
      if (name) sync(call('POST', '/api/provider/products', body));
    });
    wrap(A, 'delprod', (o, el) => { const s = S(), id = ((s._prodIds || {})[s.biz.id] || [])[+el.dataset.i]; o(el); if (id) sync(call('DELETE', `/api/provider/products/${id}`)) });

    /* messages, communities, events */
    F.msg = async id => {
      const s = S(), t = (s.d['m-' + id] || '').trim(); if (!t) return;
      try { await call('POST', `/api/chats/${num(id)}/messages`, { text: t }); B.clr('m-' + id); await hydrate(); B.render(); document.querySelector('#msg')?.focus() } catch (e) { fail(e) }
    };
    A.accept = async el => { const a = S().asks.find(x => x.id === el.dataset.id); if (!a) return; try { const c = await call('POST', `/api/asks/${a._id}/accept`); await hydrate(); B.go('chat', { id: 't' + c.id }) } catch (e) { fail(e) } };
    wrap(A, 'decline', (o, el) => { const a = S().asks.find(x => x.id === el.dataset.id); o(el); if (a) sync(call('POST', `/api/asks/${a._id}/decline`)) });
    wrap(A, 'sendto', (o, el) => {
      const s = S(), th = s.threads.find(x => x.id === el.dataset.id), item = el.dataset.k === 'f' ? s.fposts.find(x => x.id === el.dataset.i) : s.posts.find(x => x.id === el.dataset.i);
      o(el);
      if (th && item) sync(call('POST', `/api/chats/${th._id}/messages`, { text: 'Look at this: ' + String(item.t).slice(0, 140) }));
    });
    wrap(A, 'join', (o, el) => { o(el); sync(call('POST', `/api/communities/${num(el.dataset.id)}/join`)) });
    wrap(A, 'going', (o, el) => { o(el); sync(call('POST', `/api/events/${num(el.dataset.id)}/going`)) });
    wrap(F, 'event', async (o, id) => {
      const x = d(), t = (x['ev-t'] || '').trim(), day = (x['ev-d'] || '').trim(), time = (x['ev-h'] || '').trim(), kind = x['ev-k'] || 'online', place = (x['ev-w'] || '').trim(), about = (x['ev-a'] || '').trim();
      if (!t || !day || !time || (kind === 'meetup' && !place)) return o(id);
      try { await call('POST', `/api/communities/${num(id)}/events`, { title: t, day, time, kind, place, about }); o(id); await hydrate(); B.render() } catch (e) { fail(e) }
    });

    /* Screens that need store data Backroom does not read yet say so, instead of showing samples. */
    for (const [k, title] of Object.entries(LATER)) SC[k] = () => B.hd(title) + B.empty('Not in this version yet', 'This needs read access to your store\'s payouts, orders and cases. It comes after the marketplace connections.');
  }

  /* ---------- start ---------- */
  function boot(start) {
    B = window.BR;
    const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 3000);
    fetch(API + '/api/health', { signal: ctl.signal }).then(r => r.ok ? r.json() : Promise.reject()).then(async h => {
      clearTimeout(timer);
      if (!h || h.name !== 'backroom') throw 0;
      H = h; window.BR_LIVE = true; document.body.classList.add('live');
      if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => { });
      B.S = blank(); wire();
      const connected = /^#\/connected\//.test(location.hash); if (connected) history.replaceState(null, '', location.pathname);
      if (!token) { B.render(); return }
      try {
        await hydrate();
        const s = S();
        if (ME.verified && (connected || s.me.alias)) { if (connected && !ME.brand) { s.on = false; s.ob.side = 'seller'; s.ob.step = 'name' } else enter('seller') }
        else if (ME.provider) enter('biz');
        else { s.on = false; s.ob.side = 'seller'; s.ob.step = 'store' }
        B.render();
      } catch (e) { if (e.status === 401) drop(); else { B.render(); B.toast(e.message) } }
    }).catch(() => { clearTimeout(timer); const hot = window.claude && window.claude.hot; if (hot && hot.ready) hot.ready(start); else start(hot && hot.data) });
  }

  return { boot, call, refresh, get me() { return ME }, get live() { return !!window.BR_LIVE } };
})();
