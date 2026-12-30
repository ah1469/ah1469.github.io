# adamhemmouda.com

Personal portfolio for Adam Hemmouda, published with GitHub Pages.

The four static HTML pages share `assets/site.css` and `assets/icons.svg`. The top bar links to each page and the public résumé. The sidebar links to sections on the current page and lists contact options. On small screens the contact links move below the content. No JavaScript is required. The old service worker URL serves a one-time cleanup for browsers that cached the previous site.

## Public résumé

Replace `output/pdf/Adam_Hemmouda_Resume_Public.pdf` with the approved PDF and update the `?v=` value in all four download links to the first eight characters of its SHA-256 hash. This keeps the download path stable and refreshes cached copies. The older résumé generator writes drafts to `tmp/pdfs/`.

## Typography

The site uses Liberation Sans 2.1.5. The font files are redistributed under the SIL Open Font License 1.1 with the notice and license at `assets/fonts/LICENSE-Liberation-Sans.txt`.

## Local preview

Serve the repository root with any static HTTP server, then open the local URL in a browser.

## Publishing

GitHub Pages publishes the `main` branch from the repository root. Keep the `CNAME` file in place so the custom domain remains connected.
