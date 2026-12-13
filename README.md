# Jeff — Portfolio

## Folder guide

```text
Portfolio/
  assets/               Public files served by the website
    images/             Profile photos, logos, and tool icons
    certificates/       Certificate images, PDFs, and thumbnails
    documents/          Downloadable resumes
    projects/           Project screenshots, samples, and video posters
    site-*.css / *.js   Generated production bundles; do not edit directly
  src/                  Editable website source
    css/                Stylesheets, including generated Tailwind utilities
    js/                 Navigation, panels, forms, and other interactions
    input.css           Tailwind source directives
  config/               Tailwind configuration
  scripts/              Production build script
  .local/               Local scratch files (ignored by Git and deployment)
  node_modules/         Installed build dependencies (managed by pnpm)
  index.html            Main website
```

Keep the package files, README, main HTML page, search-engine verification file,
`robots.txt`, `sitemap.xml`, and Cloudflare files at the root. These are entry
points for the website, package manager, search engines, or hosting service.
Put new media in the matching `assets/` subfolder and update its HTML or JavaScript
reference. Keep temporary exports in `.local/`, rather than alongside the site.
`_redirects` preserves the old media URLs on Cloudflare after this reorganization.
For Tailwind CLI work, use `--config config/tailwind.config.js`,
`--input src/input.css`, and `--output src/css/tailwind.css` from the project root.

## Building production assets

The homepage serves committed, minified CSS and JavaScript from `assets/`.
After editing files in `src/css/` or `src/js/`, run `pnpm install` followed by
`pnpm build`, then commit the updated homepage and generated assets together.
The build preserves the existing stylesheet cascade and script order, and uses
content hashes so changed files receive new URLs. The static host does not need
Node.js at runtime.

The package manager is pinned to pnpm 9.10.0, matching the Cloudflare build
environment. Keep the root package listed in `pnpm-workspace.yaml`; pnpm 9
requires a nonempty `packages` list when that file is present. Cloudflare's
automatic `pnpm install --frozen-lockfile` can then install the committed lockfile.

Cloudflare currently serves the repository root as its static assets directory.
`.assetsignore` allows only public website files and folders into that upload,
excluding `node_modules`, Git metadata, temporary files, and build tooling.
When adding a new public top-level folder, also add it to this allowlist.

Images directly in `assets/` are resized WebP delivery variants; original images
are grouped in its named subfolders. The hero uses 400px and 800px WebP images with high fetch priority. The JPG is used for sharing and structured data. The full-size studio export stays outside the public assets folder.

Edit the hero, service cards, project summaries and certificate list in index.html. Certificate cards link to the issuing organization or local original and use data-preview for the dialog image. The main layout styles are in src/css/portfolio.css. Contact, availability and footer styles are in src/css/contact.css.
Inter's Latin variable font is subset and self-hosted with `font-display: swap`; local SVG
masks provide the Font Awesome icons, including the video control states.
Third-party licenses are in `assets/`.

`_headers` configures Cloudflare static asset caching: hashed assets can be
cached for a year while the homepage revalidates. If a custom Worker generates
responses instead of serving static assets, apply equivalent headers there.

After deployment, rerun mobile PageSpeed Insights to verify the production
score and response headers. Local checks do not measure production latency.

Welcome to my portfolio.

This website is designed as a **professional portfolio and client presentation**, showcasing my skills, selected projects, and experience. It is intended primarily for demonstration and presentation purposes and is **not designed as a long-term management system or business application**.

The portfolio includes examples of my work in:

- Web Design & Development
- Technical Support
- Administrative Support
- Visual Design
- Social Media Management
- Content Creation

## Design & Usage

The design of this portfolio may be used as inspiration or recreated for personal or client projects.

If you choose to copy, closely reproduce, or adapt the overall design, I kindly ask that you **notify me beforehand** or provide appropriate credit by mentioning me in the footer as the original designer.

For example:

> Design by Jeff / Jeffrey A.

Please respect the original design work and provide credit when appropriate.

## Contact

If you have an inquiry, would like to discuss a project, or are interested in my services, please **contact me directly**.

Thank you for visiting my portfolio.
