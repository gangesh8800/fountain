# Global Water Fountains Enterprises

A premium, minimal website for **Global Water Fountains Enterprises** — a fountain design, installation and repair company based in Shahdara, Delhi, serving all of India.

Founder-led, with 15 years of experience. Call or WhatsApp: **+91 97114 27227**.

Workshop: H. No. 106, Street No. 5, Hardevpuri, Shahdara, Delhi — 110093.

## Folder structure

```text
fountain/
├── index.html              # Home — hero slider, marquee, intro, Why Us,
│                           #   stats, 7 services, projects, process, FAQ
├── services.html           # All seven services as full cards
├── projects.html           # 8 real installations, 3 videos, 9 design
│                           #   inspiration styles with a filter
├── about.html              # Our story, Why Us, How It Works, Where We Work
├── contact.html            # Contact details, enquiry form, workshop map, FAQ
├── services/               # One detail page per service
│   ├── indoor.html
│   ├── outdoor.html
│   ├── musical.html
│   ├── home-decorative.html
│   ├── swimming-pool.html
│   ├── custom.html
│   └── maintenance-repair.html
├── README.md
├── .gitignore
├── css/
│   ├── base.css            # Reset, CSS variables, typography
│   ├── layout.css          # Grid, sections, page hero, responsive rules
│   └── components.css      # Buttons, cards, nav, form, accordion, map
├── js/
│   ├── main.js             # Nav, header, hero slider, scroll effects, videos
│   ├── faq.js              # FAQ accordion (home and contact pages)
│   ├── filter.js           # Inspiration filter (projects page only)
│   └── enquiry.js          # Enquiry form validation + WhatsApp link
│                           #   (contact page only)
└── assets/
    ├── images/             # logo.jpg, hero photos, og-image.jpg
    │   ├── services/       # One photo per service
    │   └── projects/       # Real installations + inspiration styles
    ├── icons/              # call.svg, whatsapp.svg, menu.svg
    ├── og-image.jpg        # Social share image, 1200 × 630
    └── videos/             # Three on-site fountain videos
```

Every page shares the same header (logo top-left, Home / Services / Projects / About / Contact, Call), the same dark footer, and the same sticky Call + WhatsApp bar on phones. The current page is marked in the nav with `aria-current="page"`. Service Enquire links go to `contact.html?service=…`, which pre-selects that service in the enquiry form.

Scripts are loaded only where they are used: `main.js` on every page, `filter.js` on the projects page, and `faq.js` + `enquiry.js` on the contact page.

## How to run locally

Just open `index.html` in a browser — no build step is needed.

For the most accurate preview (fonts and relative paths), use a simple local server from this folder:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## How to edit content and images

- **Text, services, phone number:** edit the page directly. All copy lives in plain HTML — the home page in `index.html`, each service in `services/<slug>.html`, and the shared header/footer are the same on every page, so change them consistently across pages.
- **Colours, fonts, spacing:** change the variables in `:root` at the top of `css/base.css` — the whole theme follows from that one place. The theme is warm off-white `#FAF8F4`, charcoal text, and one deep teal accent (`#14424E`).
- **Layout and responsive rules:** `css/layout.css` (mobile-first, then `@media (min-width: 768px)` and `@media (min-width: 1100px)`).
- **Buttons, cards, form, accordion, map:** `css/components.css`.
- **Behaviour:** `js/main.js` (nav toggle, header, video sound, scroll reveals), `js/faq.js` (accordion), `js/filter.js` (inspiration filter), `js/enquiry.js` (form validation, builds the WhatsApp message).
- **Images:** replace a file in `assets/images/` with a photo of the same name, keeping it under 200 KB. Add new photos the same way, then reference them in the relevant page with a normal relative path, `width` and `height` attributes, alt text, and `loading="lazy"` for anything below the hero. The hero is a portrait photo on phones and a `srcset` of `hero-600.jpg` / `hero-1000.jpg` / `hero-1600.jpg` on larger screens.
- **Videos:** the three on-site videos live in `assets/videos/`. They play muted until the visitor taps the round speaker button on a video.
- **Workshop map:** the contact page has a "Visit our workshop" section with an embedded Google Map pinned at 28.6908618, 77.2974813 (Hardevpuri, Shahdara, Delhi — 110093). The same coordinates are in the footer "View on Google Maps" link on every page and in the LocalBusiness `geo` data on every page. To move the pin, change the coordinates in those three places.
- **Logo:** `assets/images/logo.jpg` — shown top-left in the header with the business name, and again in the dark footer.

The enquiry form does not send anything by itself. On submit it validates the name and a 10-digit Indian mobile number, builds the enquiry text, and opens WhatsApp to +91 97114 27227, ready for the visitor to send.

## How it is deployed on GitHub Pages

The site is a static project served from the root of the `fountain` repository (`gangesh8800/fountain`, branch `main`).

- GitHub Pages is enabled in the repo: **Settings → Pages → Source: Deploy from a branch, branch `main`, folder `/ (root)`**.
- Live site: <https://gangesh8800.github.io/fountain/>
- To update the live site, replace the changed files in the repo (for example by uploading them through GitHub's web upload) and commit. Pages rebuilds automatically — usually within a minute or two.
- The canonical URL in `index.html` is `https://gangesh8800.github.io/fountain/`; each inner page has its own canonical, e.g. `https://gangesh8800.github.io/fountain/services.html`.
