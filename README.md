# ApexPrecision Flow / 铭锋精密工业

A fictional industrial showcase with a local-only admin demo. React + TypeScript + Vite; no server or database required.

## Run

`npm install`, then `npm run dev`. Use `/` for the showcase and `/admin` for product management and inquiry inbox. `npm run build` produces `dist`; `npm run preview` serves it.

Static hosts must rewrite `/admin` to `/index.html` (SPA fallback). No authentication is provided: this is a browser-local demonstration, not a production backend. Data is specific to the browser and origin. Changes sync between open tabs. No emails are sent. Reset restores the six example products and clears inquiries after confirmation.

EN/中文 switches both pages. Catalog filters only active products. Product uploads accept PNG, JPEG and WebP up to 1 MB; storage failures are reported. Real production delivery requires an authenticated API, server persistence, spam controls and email integration.

## Replaceable material

Hero: 1200 × 1000 product/factory photo, currently an explicitly labeled illustrative SVG valve. Product images: 900 × 700 transparent or neutral background, editable in admin. Replace all demo specifications, capability claims and illustrative export routes with verified factory data before publication. No customer logos or testimonials are fabricated.

## Public deployment

Website: https://bbj114.github.io/valve-demo/
Admin demo: https://bbj114.github.io/valve-demo/admin/
Repository: https://github.com/bbj114/valve-demo (public source).

Every push to main runs the build and automatically publishes dist using GitHub Actions / Pages. After edits: review changes, commit them, then run npm run deploy (build + push). The deploy command publishes committed changes only. The Windows deployment launcher runs the same command. GitHub Pages is configured for public HTTPS access without visitor login. Local admin data remains browser-local.
