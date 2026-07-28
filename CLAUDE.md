# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

Static HTML/CSS/JS website for "Bakes By Pri" - a made-to-order eggless bakery. Hosted at pribakes.net and deployed via Netlify (the contact form uses `data-netlify="true"` for serverless form handling).

No build system, no package manager, no framework. Open any `.html` file directly in a browser to preview.

## File layout

- `index.html` - Single-page landing site (hero, bakes, events, pricing, contact form)
- `gallery.html` - Gallery page with categorized bake cards using real Unsplash images
- `style.css` - Shared stylesheet for both pages (design tokens, nav, hero, all index sections, footer)
- `gallery.css` - Gallery-only styles imported after `style.css` on the gallery page
- `script.js` - Shared JS (mobile nav, smooth scroll, hero carousel, scroll-in animations via IntersectionObserver); loaded by both pages
- `flyer-cake-options.html` - Standalone print-optimized A4 menu/flyer; has its own inline styles and a separate color palette - do not import `style.css` into it

## Design system (style.css)

All tokens are CSS custom properties on `:root`:

- **Palette:** `--ivory` / `--ivory-dark` / `--parchment` backgrounds; `--green` (#2d5a3d) primary; `--rose` (#9e5550) accent; `--gold` (#7a6318) accent
- **Typography:** `--font-cursive` (Great Vibes, script headings), `--font-serif` (Fraunces, display/card headings), `--font-sans` (DM Sans, body)
- **Accessibility rule:** `--rose`, `--gold`, and `--text*` values are WCAG AA-compliant on ivory/white. `--rose-light`, `--gold-deco`, `--gold-light` are decorative-only and must not be used for text
- **Elevation:** `--shadow` (resting), `--shadow-hover` (hover state), `--radius: 10px`

## Hero carousel (index.html)

Slides are CSS background images on `.carousel-slide` divs - class names like `.cake-img`, `.cupcake-img` etc. map to `background-image` rules in `style.css`. New slides require adding both a div in the HTML and a CSS rule.

## Gallery images

Gallery cards use inline `style="background-image: url('...')"` with Unsplash URLs. The `.gallery-card` starts `opacity: 0; transform: translateY(24px)` and becomes visible when `script.js` adds the `.visible` class via IntersectionObserver.

## Deployment

Netlify. The contact form (`#contactForm`) uses `data-netlify="true"` and `data-netlify-honeypot="bot-field"` - preserve these attributes when editing the form. The canonical domain is `https://pribakes.net/`.
