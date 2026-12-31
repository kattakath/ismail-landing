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
| `resume/` | The resume. `resume.js` reads [the Gist](https://gist.github.com/ismailkattakath/5fc44006a632f8466f09b61749129a88) on every visit and draws it with `theme/` |
| `404.html` | Served by Pages for any missing path |
| `styles.css` | The design system and all of the site's CSS: tokens, elements, components |
| `site.js` | The header's hide and return on scroll, and two menu closings. Every page it is on works without it |
| `sitemap.xml`, `robots.txt`, `llms.txt` | Crawler files. `sitemap.xml`'s `lastmod` is edited by hand |

### Design system

[`styles.css`](styles.css) opens with its laws. The rest follows from three rules:

- Every colour, size, gap and rule weight is a token in the `tokens` layer. The few literals
  below it are listed in law 4.
- HTML elements carry the type. A component adds layout, so a new page starts as plain HTML.
- A surface sets `--fg` and `--on-fg`. Text, rules, links, buttons and focus rings follow.

Page parts: `hero`, then any number of `section`s, each with a `section-head` and one of
`stats`, `split`, `rows`, `cards` or `article`, then a `band` to close.

### Shared blocks

The head assets, header and footer are the same on every page but the resume, between `<!-- shared:NAME -->`
comments. Edit them in `index.html`, then run `nix run .#sync-shared`. CI fails on a drift.

### Resume

Edit the Gist and the page follows, a few minutes later. The look comes from `resume/theme/`, a copy
of the theme in [agentic-jobseek](https://github.com/ismailkattakath/agentic-jobseek/tree/main/theme/web).
Don't edit the copy: change the theme there, then run `nix run .#sync-theme` here. If the Gist can't
be read, the page links to the same resume on jsonresume.org.

## Contributing

Open an issue or a pull request. `nix flake check` runs every check: valid HTML and
SVG, local links, HTML, CSS and JS lint, the shared blocks and formatting. CI runs the same in
[`.github/workflows/ci.yml`](.github/workflows/ci.yml), plus a secrets scan, behind one
required check, `gate`.

## License

[CC-BY-4.0](LICENSE)
