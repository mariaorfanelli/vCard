# vCard QR Generator

A tiny, elegant web app for creating **contact QR codes**. Fill in a person's
details, generate a QR code, and download it as **PNG** or **SVG**. When someone
scans the code with their phone camera, the contact is added straight to their
address book — ideal for a digital business card, an email signature, or print.

Everything runs entirely in the browser. **No server, no build step, no data ever
leaves the page.**

> Tip: add a screenshot of the app at `docs/screenshot.png` and it will show up here.

## Features

- 🧾 Standard **vCard 3.0** payload — works with iOS and Android cameras out of the box
- 🎨 Clean, responsive single-page interface
- 🖼️ Download as **PNG** (high-resolution) or **SVG** (infinitely scalable, print-ready)
- 🔁 "Generate another" flow to make cards back-to-back
- 🔒 100% client-side and offline-capable — nothing is uploaded or stored
- 📦 Zero dependencies to install (the one small QR library is vendored in)

## Quick start

The app is a set of static files in the [`web/`](web/) folder. Because browsers
restrict scripts on `file://` pages, serve the folder over a local HTTP server:

```bash
# From the project root
python -m http.server 5173 --directory web
```

Then open <http://localhost:5173> in your browser.

Any static server works — for example `npx serve web` if you prefer Node.

## Deploy (GitHub Pages)

This app is perfect for free static hosting:

1. Push the repository to GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set the source to your default branch and the
   `/web` folder (or move the contents of `web/` to the repo root first).
4. Your generator will be live at `https://<username>.github.io/<repo>/`.

## How it works

1. The form values are assembled into a `BEGIN:VCARD … END:VCARD` text block
   (vCard 3.0, RFC 2426), with fields properly escaped and CRLF line endings.
2. That text is encoded directly into a QR code — the contact data lives *inside*
   the code, so it works without any internet connection when scanned.
3. The code is rendered as SVG for the preview, and re-rasterized onto a canvas
   for the PNG export so the download is crisp at any size.

The QR encoding uses [`qrcode-generator`](https://github.com/kazuhikoarase/qrcode-generator)
by Kazuhiko Arase (MIT), vendored in [`web/vendor/qrcode.js`](web/vendor/qrcode.js)
so the app has no external runtime dependencies.

## Project structure

```
vCard/
├── web/                     # The web app (deploy this folder)
│   ├── index.html           # Markup + form
│   ├── styles.css           # Styling
│   ├── app.js               # vCard building, QR generation, downloads
│   └── vendor/
│       └── qrcode.js         # Vendored QR library (MIT)
├── generate_vcard_qr.py     # Optional: batch-generate codes from a Python list
├── requirements.txt         # Python dependency for the batch script
└── README.md
```

## Optional: batch generation with Python

If you need to generate many cards at once from a predefined list (rather than one
at a time in the browser), [`generate_vcard_qr.py`](generate_vcard_qr.py) produces
PNG and SVG files for each contact defined in the script:

```bash
pip install -r requirements.txt
python generate_vcard_qr.py
```

Edit the `CONTACTS` list at the top of the script to set your own contacts.

## License

Released under the [MIT License](LICENSE). The vendored `qrcode.js` library is also
MIT licensed, © 2009 Kazuhiko Arase.
