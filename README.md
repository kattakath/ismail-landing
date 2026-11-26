# ismail.kattakath.com

[![CI status](https://github.com/kattakath/ismail-landing/actions/workflows/ci.yml/badge.svg)](https://github.com/kattakath/ismail-landing/actions/workflows/ci.yml)
[![ismail.kattakath.com availability](https://img.shields.io/website?url=https%3A%2F%2Fismail.kattakath.com)](https://ismail.kattakath.com)
[![License](https://img.shields.io/github/license/kattakath/ismail-landing)](LICENSE)

ismail.kattakath.com: a professional landing page and case studies, plain static HTML served by GitHub Pages

This repo is the site's source of truth. GitHub Pages serves it straight from `main`, so the
files here are the site, this README included.

## Install

Nothing to install: there is no build step. To preview locally, serve the repo root with any
static server, for example `python3 -m http.server`.

## Usage

| Path | What it is |
| --- | --- |
| `index.html` | The landing page |
| `case-studies/` | One directory per case study |
| `404.html` | Served by Pages for any missing path |
| `vendor/duochrome-<version>.css` | The Duochrome design system, vendored verbatim |
| `styles.css` | Fonts and page components only, loaded after the design system |
| `site.js`, `dither-1bit.js` | Progressive enhancement: the page reads fine without them |
| `sitemap.xml`, `robots.txt`, `llms.txt` | Crawler files. `sitemap.xml`'s `lastmod` is edited by hand |

### Bump the design system

The vendored file is a byte-exact copy of `duochrome.css` at one tagged release. Page-specific
rules never go in it. `vendor/duochrome.sha256` records its checksum, and CI fails if the two
disagree.

1. Copy the new tag's `duochrome.css` to `vendor/duochrome-<version>.css`.
2. Update the `<link>` on every page.
3. Rewrite `vendor/duochrome.sha256` with `sha256sum`.

### Bust the cache

Every page loads its CSS and JS with the same `?v=YYYYMMDDx` token. When a stylesheet or
script changes, bump the token on all pages together.

## Contributing

Open an issue or a pull request. One required check, `gate`, collects the jobs in
[`.github/workflows/ci.yml`](.github/workflows/ci.yml): secrets, local links, SVG validity,
the design-system checksum and the flake checks.

## License

[CC-BY-4.0](LICENSE)
