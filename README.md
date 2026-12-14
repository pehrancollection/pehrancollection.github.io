# PEHRAAN COLLECTION (D.G. Khan, Pakistan)
Static site for GitHub Pages: no build step.

## Deploy
1. Upload everything in this folder to a GitHub repo, Settings > Pages > Deploy from branch (main, root).
2. Edit `data/config.js`: set `whatsappNumber` (e.g. 923XXXXXXXXX), `siteUrl`, address, phone, email.
3. Replace `YOUR-USERNAME.github.io/pehraan-collection/` in `sitemap.xml` and `robots.txt` with your real address.

## Add products / categories
- Products: `data/products.js` (copy an object). Put photos in `assets/images/products/`.
- Categories: `data/categories.js`, plus a page copied from `pages/men.html` with a new `data-view`.

## Local testing
Use VS Code Live Server (or `python3 -m http.server`). Samples are demo products with sample prices.
