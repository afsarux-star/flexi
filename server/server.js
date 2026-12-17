/**
 * FlexiNex website server
 * - Serves the static site from the repo root
 * - POST /api/contact  → validates the enquiry and emails it (no database)
 *
 * Configure with environment variables (see .env.example).
 * Without SMTP settings it runs in "preview" mode and prints the email to the console.
 */
require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const path = require('path');
const express = require('express');
const nodemailer = require('nodemailer');

const PORT = process.env.PORT || 3000;
const SITE_DIR = path.join(__dirname, '..');
const TO = process.env.CONTACT_TO || 'sales@flexinextechnologies.com';
const FROM = process.env.MAIL_FROM || 'FlexiNex Website <no-reply@flexinextechnologies.com>';
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
const SEND_AUTOREPLY = process.env.SEND_AUTOREPLY !== 'false';

const MODULES = { erp: 'ERP', hrms: 'HRMS', crm: 'CRM', 'asset-management': 'Asset Management', 'enterprise-extensions': 'Enterprise Extensions' };

/* ---------- mail transport ---------- */
const preview = !process.env.SMTP_HOST;
const transporter = preview
  ? nodemailer.createTransport({ jsonTransport: true })
  : nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: String(process.env.SMTP_SECURE || 'false') === 'true',
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined
    });

/* ---------- tiny in-memory rate limiter (no database) ---------- */
const hits = new Map();
const WINDOW = 15 * 60 * 1000, LIMIT = Number(process.env.RATE_LIMIT || 5);
function limited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter(t => now - t < WINDOW);
  arr.push(now); hits.set(ip, arr);
  return arr.length > LIMIT;
}
setInterval(() => { const now = Date.now(); for (const [ip, arr] of hits) if (!arr.some(t => now - t < WINDOW)) hits.delete(ip); }, WINDOW).unref();

/* ---------- helpers ---------- */
const clean = (v, max = 200) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(b) {
  const d = {
    name: clean(b.name, 120), company: clean(b.company, 160), email: clean(b.email, 160), phone: clean(b.phone, 30),
    size: clean(b.size, 30), industry: clean(b.industry, 60), contactPref: clean(b.contactPref, 30),
    modules: (Array.isArray(b.modules) ? b.modules : []).map(m => clean(m, 40)).filter(m => MODULES[m]),
    message: String(b.message == null ? '' : b.message).replace(/\u0000/g, '').trim().slice(0, 4000),
    page: clean(b.page, 120)
  };
  const errors = [];
  if (d.name.length < 2) errors.push('name');
  if (d.company.length < 2) errors.push('company');
  if (!EMAIL_RE.test(d.email)) errors.push('email');
  if (d.phone && !/^[+\d][\d\s-]{7,15}$/.test(d.phone)) errors.push('phone');
  return { d, errors };
}

function emailBody(d) {
  const rows = [
    ['Name', d.name], ['Company', d.company], ['Email', d.email], ['Phone', d.phone || '—'],
    ['Team size', d.size || '—'], ['Industry', d.industry || '—'], ['Preferred contact', d.contactPref || 'Email'],
    ['Modules', d.modules.map(m => MODULES[m]).join(', ') || '—'], ['Sent from', d.page || '/contact.html']
  ];
  const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n') + `\n\nMessage:\n${d.message || '—'}\n`;
  const html = `<div style="font-family:Arial,sans-serif;max-width:600px">
    <h2 style="color:#4f1df0;margin:0 0 16px">New demo request</h2>
    <table cellpadding="8" style="border-collapse:collapse;width:100%;font-size:14px">${rows.map(([k, v]) =>
      `<tr><td style="border-bottom:1px solid #eee;color:#666;width:160px">${esc(k)}</td><td style="border-bottom:1px solid #eee"><b>${esc(v)}</b></td></tr>`).join('')}</table>
    <h3 style="margin:20px 0 8px">Message</h3><p style="white-space:pre-wrap;font-size:14px;line-height:1.6">${esc(d.message || '—')}</p></div>`;
  return { text, html };
}

/* ---------- app ---------- */
const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '20kb' }));

// CORS — only needed when the static site is hosted on another domain (e.g. GitHub Pages)
app.use('/api', (req, res, next) => {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.get('/api/health', (req, res) => res.json({ ok: true, mode: preview ? 'preview' : 'smtp' }));

app.post('/api/contact', async (req, res) => {
  const b = req.body || {};
  // honeypot: bots fill the hidden "website" field — pretend success
  if (b.website) return res.json({ ok: true });
  if (limited(req.ip)) return res.status(429).json({ ok: false, error: 'Too many requests, please try again later' });

  const { d, errors } = validate(b);
  if (errors.length) return res.status(422).json({ ok: false, error: 'Please check: ' + errors.join(', '), fields: errors });

  const { text, html } = emailBody(d);
  try {
    const info = await transporter.sendMail({
      from: FROM, to: TO, replyTo: `${d.name} <${d.email}>`,
      subject: `Demo request — ${d.company} (${d.modules.map(m => MODULES[m]).join(', ') || 'General'})`, text, html
    });
    if (SEND_AUTOREPLY) {
      transporter.sendMail({
        from: FROM, to: d.email, subject: 'We received your FlexiNex demo request',
        text: `Hi ${d.name.split(' ')[0]},\n\nThank you for contacting FlexiNex Technologies. Our team will get back to you shortly to schedule your demo.\n\nFlexiNex Technologies\n${TO} · +91 70922 03304`
      }).catch(e => console.warn('auto-reply failed:', e.message));
    }
    if (preview) console.log('\n[preview] email that would be sent:\n' + JSON.parse(info.message).text + '\n');
    res.json({ ok: true });
  } catch (e) {
    console.error('sendMail failed:', e.message);
    res.status(502).json({ ok: false, error: 'Email service unavailable' });
  }
});

// static site (never expose server code, tooling or repo files)
app.use((req, res, next) => /^\/(server|tools|node_modules|\.git)(\/|$)|\.(php|md|py)$/i.test(req.path) ? res.status(404).sendFile(path.join(SITE_DIR, '404.html')) : next());
app.use(express.static(SITE_DIR, { extensions: ['html'], index: 'index.html', dotfiles: 'ignore', maxAge: '1h',
  setHeaders: (res, p) => { if (p.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache'); } }));
app.use((req, res) => res.status(404).sendFile(path.join(SITE_DIR, '404.html')));

app.listen(PORT, () => console.log(`FlexiNex site on http://localhost:${PORT}  (mail: ${preview ? 'preview — set SMTP_HOST to send' : 'SMTP'})`));
