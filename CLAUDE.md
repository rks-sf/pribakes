# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

Static HTML/CSS/JS website for "Bakes By Pri", a made-to-order bakery with eggless options. Live at https://bakesbypri.com/ and deployed via Netlify.

No build system, no package manager, no framework. Open any `.html` file directly in a browser to preview.

## File layout

- `index.html` - Home page: hero carousel, bakes, recent cakes, how to order, reviews, occasions, menu and flavors, questions, order form
- `birthday-cakes.html` - Birthday cakes landing page, with ordering steps and questions
- `gallery.html` - Photo gallery
- `thank-you.html` - Shown after the order form is sent (noindex)
- `style.css` - Shared stylesheet for all pages above
- `script.js` - Shared JS: phone menu, hero carousel, order form preselection, phone order bar
- `images/web/` - Web-sized photos used by the site. Other files in `images/` are originals and are not used by the pages
- `og-image.jpg` - 1200x630 picture shown when a link is shared
- `robots.txt`, `sitemap.xml` - Add new pages to the sitemap
- `flyer-cake-options.html` - Standalone print-optimized A4 menu/flyer; has its own inline styles and a separate color palette - do not import `style.css` into it

The header and footer are repeated in each page, so change all of them together.

## Design system (style.css)

Tokens are CSS custom properties on `:root`.

- **Palette:** ivory backgrounds; `--green` and `--green-dark` primary; `--rose` for buttons and links
- **Typography:** `--font-cursive` (Great Vibes, logo only), `--font-serif` (Fraunces, headings), `--font-sans` (DM Sans, body)
- **Accessibility:** text needs 4.5:1 contrast. `--gold-light` is for text on `--green-dark` only. Controls are at least 44px tall

## Photos

Use real `<img>` tags with a descriptive file name and alt text, not CSS backgrounds, so that search engines can index them. Save WebP copies at about 480, 800 and 1200px wide as `images/web/<name>-<width>.webp`, and list them in `srcset`. Do not show customer names.

## Hero carousel (index.html)

To add a slide, copy an `<li class="carousel-slide">` and add a matching `.carousel-dot` button. Every slide after the first uses `data-src` and `data-srcset`, which `script.js` swaps in when the slide is needed. Photos stand in a 3D row built with CSS transforms: `script.js` sets `--offset` and `--distance` on each slide, and `style.css` turns them into position, angle and shade. The row leans toward the mouse, and clicking a side photo brings it forward. Photos show at 4:5, so set `object-position` if a cake is cropped. It advances every 5 seconds, and stops on hover, keyboard focus, the pause button, or a reduced-motion setting.

## Order form

- The photo field needs `enctype="multipart/form-data"`. Netlify takes 8 MB per request, so `script.js` shrinks photos before sending
- Size and the 2 weeks' notice message show for celebration cakes only
- Error messages sit under each field and are listed in `messages` in `script.js`. Add one for each new required field
- Gallery links use `index.html?like=<name>&item=<product>#contact` to fill in the form. `item` must match a `product` value

## Business details

These appear on several pages, in the structured data in `index.html`, and on the flyer. Change every copy together.

- Custom cakes from $100 (6 inch) and $120 (8 inch), with 2 weeks' notice
- Pickup only, in Robbinsville, NJ
- Eggless options are available. Not everything is eggless
- Reviews are real Instagram comments, quoted word for word and linked to the post. Never invent one

After changing `flyer-cake-options.html`, print it to `bakesbypri-menu.pdf` as one A4 page.

## Deployment

Netlify. The order form (`#contactForm`) uses Netlify Forms: preserve `name="order-request"`, `method="POST"`, `data-netlify="true"` and `data-netlify-honeypot="bot-field"`. The canonical domain is `https://bakesbypri.com/`, and canonical URLs leave out `.html`. Form detection must stay enabled in Netlify under Forms, or order requests are not received.
