'use strict';
/* Sends mail over SMTP with nothing but node:net and node:tls, so express stays
   the only dependency. It does one job: deliver a short plain-text message, the
   login code. Any provider that offers SMTP works: Google Workspace or Gmail
   with an app password, SendGrid, Resend, Mailgun, Amazon SES.

     BR_SMTP_HOST   smtp.gmail.com
     BR_SMTP_PORT   465 (TLS from the start) or 587 (STARTTLS). Default 465.
     BR_SMTP_USER   the login
     BR_SMTP_PASS   its password or app password. Typed into .env, never a chat.
     BR_MAIL_FROM   "Backroom <no-reply@yourdomain.com>". Defaults to BR_SMTP_USER.
     BR_SMTP_SECURE off only for a local relay or the tests: no TLS at all. */
const net = require('net');
const tls = require('tls');
const os = require('os');

const TIMEOUT_MS = 20_000;

function config() {
  const host = String(process.env.BR_SMTP_HOST || '').trim();
  if (!host) return null;
  const port = Number(process.env.BR_SMTP_PORT || 465);
  return {
    host, port,
    user: String(process.env.BR_SMTP_USER || '').trim(),
    pass: String(process.env.BR_SMTP_PASS || ''),
    from: String(process.env.BR_MAIL_FROM || process.env.BR_SMTP_USER || '').trim(),
    plain: String(process.env.BR_SMTP_SECURE || '').toLowerCase() === 'off',
  };
}
const configured = () => !!config();

const addr = (s) => { const m = String(s).match(/<([^>]+)>/); return (m ? m[1] : s).trim(); };
const b64 = (s) => Buffer.from(s, 'utf8').toString('base64');
// A header carrying anything outside ASCII goes as an encoded word.
const header = (s) => /^[\x20-\x7e]*$/.test(s) ? s : '=?UTF-8?B?' + b64(s) + '?=';

/** Talks one SMTP session. Resolves when the server accepts the message. */
function sendMail({ to, subject, text }) {
  const c = config();
  if (!c) return Promise.reject(new Error('BR_SMTP_HOST is not set'));
  if (!c.from) return Promise.reject(new Error('BR_MAIL_FROM or BR_SMTP_USER must be set'));
  if (/[\r\n]/.test(to + subject)) return Promise.reject(new Error('bad header'));

  return new Promise((resolve, reject) => {
    let sock, buf = '', waiting = null, done = false;
    const finish = (err) => {
      if (done) return; done = true;
      clearTimeout(timer);
      try { sock.end(); } catch {}
      err ? reject(err) : resolve({ ok: true });
    };
    const timer = setTimeout(() => finish(new Error('the mail server did not answer in time')), TIMEOUT_MS);

    // Reads one full reply (multi-line replies end with "NNN " on the last line).
    const onData = (d) => {
      buf += d.toString('utf8');
      if (!waiting) return;   // keep it until someone reads
      const lines = buf.split('\r\n');
      for (let i = 0; i < lines.length - 1; i++) {
        if (/^\d{3} /.test(lines[i])) {
          const reply = lines.slice(0, i + 1).join('\n');
          buf = lines.slice(i + 1).join('\r\n');
          const w = waiting; waiting = null;
          if (w) w(reply);
          return onData('');
        }
      }
    };
    const attach = (s) => {
      sock = s;
      s.on('data', onData);
      s.on('error', (e) => finish(e));
      s.on('close', () => finish(new Error('the mail server closed the connection')));
    };
    const read = () => new Promise(r => { waiting = r; if (buf) onData(''); });
    const cmd = async (line, want) => {
      if (line != null) sock.write(line + '\r\n');
      const reply = await read();
      const code = Number(reply.slice(0, 3));
      if (!want.includes(code)) {
        // Never echo the password: AUTH lines are replaced.
        const shown = line == null ? 'connect' : /^AUTH|^[A-Za-z0-9+/=]{8,}$/.test(line) ? 'AUTH' : line.split(' ')[0];
        throw new Error(`mail server refused ${shown}: ${reply.split('\n').pop().slice(0, 160)}`);
      }
      return reply;
    };

    const run = async () => {
      const name = os.hostname() || 'backroom';
      await cmd(null, [220]);
      let ehlo = await cmd('EHLO ' + name, [250]);
      if (!c.plain && c.port !== 465) {
        if (!/STARTTLS/i.test(ehlo)) throw new Error('the mail server does not offer STARTTLS on port ' + c.port);
        await cmd('STARTTLS', [220]);
        sock.removeAllListeners('data'); sock.removeAllListeners('error'); sock.removeAllListeners('close');
        const up = tls.connect({ socket: sock, servername: c.host });
        await new Promise((r, j) => { up.once('secureConnect', r); up.once('error', j); });
        buf = '';
        attach(up);
        ehlo = await cmd('EHLO ' + name, [250]);
      }
      if (c.user) {
        if (/AUTH[^\n]*PLAIN/i.test(ehlo)) await cmd('AUTH PLAIN ' + b64('\0' + c.user + '\0' + c.pass), [235]);
        else { await cmd('AUTH LOGIN', [334]); await cmd(b64(c.user), [334]); await cmd(b64(c.pass), [235]); }
      }
      await cmd(`MAIL FROM:<${addr(c.from)}>`, [250]);
      await cmd(`RCPT TO:<${addr(to)}>`, [250, 251]);
      await cmd('DATA', [354]);
      const domain = addr(c.from).split('@')[1] || 'localhost';
      const body = String(text).replace(/\r?\n/g, '\r\n').replace(/^\./gm, '..');
      const msg = [
        'From: ' + c.from,
        'To: ' + to,
        'Subject: ' + header(subject),
        'Date: ' + new Date().toUTCString(),
        'Message-ID: <' + Date.now().toString(36) + '.' + Math.random().toString(36).slice(2) + '@' + domain + '>',
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=utf-8',
        'Content-Transfer-Encoding: 8bit',
        '',
        body,
        '.',
      ].join('\r\n');
      await cmd(msg, [250]);
      try { sock.write('QUIT\r\n'); } catch {}
      finish();
    };

    const s = c.plain || c.port !== 465
      ? net.connect({ host: c.host, port: c.port })
      : tls.connect({ host: c.host, port: c.port, servername: c.host });
    attach(s);
    s.once(c.plain || c.port !== 465 ? 'connect' : 'secureConnect', () => run().catch(finish));
  });
}

module.exports = { sendMail, configured };
