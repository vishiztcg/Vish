# VISHIZ TCG — Cloudflare Pages Package

## What this is
A static site ready for Cloudflare Pages deployment.

## Folder layout
- index.html
- *.html (other pages)
- css/styles.css
- js/app.js
- assets/ (place your images here)

## Add your images
Put these files into `/assets/`:
- `logo.png`  (used on the home page)
- `favicon.png` (used in the header)

If you use different names, update the `<img src="./assets/...">` paths in the HTML.

## Deploy to Cloudflare Pages (fast path)
1. Create (or open) your Pages project in Cloudflare.
2. In the project, go to **Deployments** → **Create deployment** (or connect a Git repo).
3. Upload this folder contents (or push to Git).
4. Framework preset: **None**
5. Build command: (leave empty)
6. Output directory: `/` (root)

## Custom domain
In Cloudflare Pages → your project → **Custom domains**, add your domain.
Then ensure DNS points to Pages (Cloudflare will create the right records).

## Notes
This includes a demo local cart (no payments). You can connect Shopify or Stripe later.
