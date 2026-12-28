/* Email login code, sessions, aliases. No passwords, ever. */
const crypto = require('node:crypto');
const { one, run } = require('./db');
const mail = require('./mail');
const STAFF = String(process.env.BR_STAFF || '').toLowerCase().split(',').map(x => x.trim()).filter(Boolean);

const A = ['Maple', 'Copper', 'Slate', 'Amber', 'Quiet', 'Harbor', 'Cedar', 'Ember', 'Willow', 'Flint', 'Marsh', 'Tidal', 'Birch', 'Kiln', 'Saffron', 'Granite'];
const B = ['Ledger', 'Kettle', 'Anchor', 'Crate', 'Finch', 'Lantern', 'Compass', 'Spool', 'Pallet', 'Mortar', 'Beacon', 'Loom', 'Ridge', 'Harrow', 'Quill', 'Vane'];
const alias = () => `${A[rnd(A.length)]} ${B[rnd(B.length)]} ${10 + rnd(90)}`;
const rnd = n => crypto.randomInt(n);
const DEV = process.env.BR_DEV === '1' || process.env.NODE_ENV === 'test';

async function sendCode(email) {
  email = String(email || '').trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: 'bad_email', message: 'That does not look like an email address.' };
  const code = String(100000 + rnd(900000));
  run("insert into login_codes(email,code,expires_at) values(?,?,datetime('now','+10 minutes'))", email, code);
  if (mail.configured()) {
    try { await mail.sendMail({ to: email, subject: 'Your Backroom code: ' + code, text: `Your Backroom login code is ${code}. It works once, for ten minutes.\n\nIf you did not ask for it, ignore this.` }) }
    catch (e) { return { error: 'mail_failed', message: 'The code could not be sent: ' + e.message } }
  } else if (!DEV) console.log(`[mail] BR_SMTP_HOST is not set. Login code for ${email}: ${code}`);
  return { ok: true, email, sent: mail.configured(), ...(DEV ? { code } : {}) };
}

function login(email, code) {
  email = String(email || '').trim().toLowerCase();
  const row = one("select rowid, * from login_codes where email=? and code=? and used=0 and expires_at>datetime('now') order by rowid desc limit 1", email, String(code || ''));
  if (!row) return { error: 'bad_code', message: 'That code is wrong or has expired. Ask for a new one.' };
  run('update login_codes set used=1 where rowid=?', row.rowid);
  let p = one('select * from people where email=?', email);
  if (!p) { let a = alias(); while (one('select 1 from people where alias=?', a)) a = alias(); run('insert into people(email,alias) values(?,?)', email, a); p = one('select * from people where email=?', email) }
  if (STAFF.includes(email) !== !!p.staff) { run('update people set staff=? where id=?', STAFF.includes(email) ? 1 : 0, p.id); p = one('select * from people where id=?', p.id) }
  const token = crypto.randomBytes(24).toString('base64url');
  run('insert into sessions(token,person_id) values(?,?)', token, p.id);
  return { ok: true, token, person: p };
}

function whoami(req) {
  const t = (req.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!t) return null;
  return one('select p.* from sessions s join people p on p.id=s.person_id where s.token=?', t) || null;
}
function logout(req) { const t = (req.get('authorization') || '').replace(/^Bearer\s+/i, ''); run('delete from sessions where token=?', t) }

module.exports = { sendCode, login, whoami, logout, alias };
