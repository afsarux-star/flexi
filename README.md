# FlexiNex Technologies — Website

Multi-page marketing website for FlexiNex Technologies (ERP, HRMS, CRM, Asset Management, Enterprise Extensions).

**Tech stack:** HTML · CSS · vanilla JavaScript · three.js (WebGL motion) · Lenis (smooth scroll) · Node.js/Express contact backend (no database) · optional PHP contact endpoint.

## Pages

| Page | File |
|---|---|
| Home | `index.html` |
| Products overview + comparison | `products.html` |
| ERP · HRMS · CRM · Asset Management · Enterprise Extensions | `products/*.html` |
| Industries | `industries.html` |
| Projects (filter + case-study pop-up) | `projects.html` |
| About us | `about.html` |
| Contact / book a demo | `contact.html` |
| Not found | `404.html` |

## Folder structure

```
assets/
  css/style.css        all styles
  js/main.js           interactions: nav, page transitions, reveals, tabs, builder, filters, form
  js/scenes.js         three.js scenes: silk shader banners + 3D connected-modules network
  js/data.js           generated content used by the scripts (do not edit by hand)
  js/config.js         where the contact form sends to
  vendor/              three.js and Lenis (bundled, no CDN needed)
server/                Node.js server: serves the site + POST /api/contact (emails, no DB)
contact.php            same contact endpoint for PHP hosting
tools/build.py         page generator — all text content lives here
```

## Editing content

All copy (products, features, projects, industries, FAQs, contact details) lives in `tools/build.py`.
Edit it, then regenerate the pages:

```bash
python3 tools/build.py
```

Project cards use free Unsplash photos as placeholders — replace `img` and the text in `PROJECTS` with real case studies.

## Running locally (with working contact form)

```bash
cd server
cp .env.example .env      # add SMTP details to send real emails
npm install
npm start                 # http://localhost:3000
```

Without SMTP settings the server runs in **preview mode**: form submissions are validated and the email is printed in the terminal instead of being sent.

The contact backend has no database: it validates input, blocks bots with a hidden honeypot field, rate-limits by IP in memory, emails the enquiry to `CONTACT_TO`, and sends the visitor a short acknowledgement.

## Deploying

**Option A — Node host (recommended, form works):** deploy this repo to Render, Railway, a VPS, etc.
Root directory `server`, build `npm install`, start `npm start`, and set the SMTP variables from `.env.example`.
The server serves the whole website and the API from one domain.

**Option B — PHP shared hosting (cPanel, Hostinger…):** upload everything except `server/` and `tools/`,
and in `assets/js/config.js` set `contactEndpoint: 'contact.php'`. Edit the addresses at the top of `contact.php`.

**Option C — GitHub Pages (static) + API elsewhere:** Pages can't run the backend. Host `server/` on a Node host,
set `contactEndpoint` in `assets/js/config.js` to its full URL (e.g. `https://api.example.com/api/contact`),
and add the Pages domain to `ALLOWED_ORIGINS` in the server's environment.

## Notes

- Dashboard numbers, customer names and project cards are illustrative samples.
- Feature lists and industries should be confirmed against what FlexiNex currently offers.
- Motion respects the visitor's "reduce motion" setting; if WebGL is unavailable, the banners fall back to CSS gradients.
