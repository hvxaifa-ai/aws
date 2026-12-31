# Cheezious promotional standee, Cheezious brand style

A reusable 24 × 60 in X-banner standee that advertises Cheezious only. It contains no event, university, date, venue or AWS SBG MYU branding, so it can stand at any event Cheezious sponsors.

This folder is separate from `poster/cheezious/`, which holds the version in the AWS SBG MYU design language.

## Files

| File | What it is |
|---|---|
| `cheezious-standee-24x60in-with-bleed.pdf` | **Send this to the printer.** 24.5 × 60.5 in: the 24 × 60 in trim plus 0.25 in bleed on every side. All vector, no raster images, fonts embedded |
| `cheezious-standee-24x60in-trim.pdf` | The same artwork cropped to the exact 24 × 60 in trim, for printers who add their own bleed |
| `cheezious-standee-print-150dpi.png` | 3675 × 9075 px PNG (150 dpi at 24.5 × 60.5 in), for printers who want an image |
| `cheezious-standee-preview.png` | Small preview |
| `cheezious-standee-mockup.png` | Studio mockup on an X-banner stand (supplementary) |
| `standee-cheezious-2x5.html` + `brand.css` | Editable source. Render with the commands at the end |
| `qr-cheezious-app.svg` | The QR code (vector) |
| `mockup.html` | Source of the mockup |

## Reference: Cheezious's own event standees

Two photos of real Cheezious X-banners (shared by the group) show one fixed template:
- the flat brown logo at the top centre on yellow;
- a campaign message in the middle;
- a white melting-cheese footer;
- "111 44 66 99" and "www.cheezious.com" in orange-red and brown, with app store badges on one of them.

This standee keeps that structure and the footer shape. It replaces their plain contact lines with a QR code, a call bar and links, at the group's request.

## Brand research summary

Sources checked on 31 Dec 2026: cheezious.com (rendered in a browser, with its stylesheets and image files), the official App Store listing (developer "MS CHEEZIOUS") and its screenshots, the official Google Play listing (developer "Cheezious Developer", website cheezious.com), Cheezious's Linktree, the Facebook page, and press and LinkedIn posts by Cheezious staff. Instagram itself could not be read without logging in.

**What makes an ad recognisably Cheezious**
- **Yellow and brown.** Yellow `#FEDC00` is the colour of the site's buttons and highlights. The current logo's wordmark is dark brown `#422315`. Orange `#F15B25` is the site's primary accent and the colour of the ribbons in the app store creatives.
- **Melted-cheese waves.** Organic yellow waves rise into white areas on the site's campaign tiles and offer banner.
- **Chunky, friendly type.** Heavy geometric capitals (Montserrat Black style) carry campaign headlines, rounded type carries lines like "let's talk CHEEZY", and the site itself uses Montserrat.
- **Hand-drawn accents.** The app store creatives circle words, add wavy underlines and scatter small sparkles.
- **Sticker-style lettering.** Campaign headlines such as "CHICKEN STRIPS" are set in white with a thick dark-brown outline and a drop shadow.
- **The illustrated logo.** The mark is a drawing of a pizza slice, a burger and a drink, and it often stands in for food imagery.

**Messaging**
- "Cheezy khushiyan" is the long-running brand line, in several variants:
  - "Delivering cheezy khushiyan" (homepage, App Store)
  - "Spreading Cheezy Khushiyan" (staff posts, and the existing standee in your Reference A)
  - "Sharing Cheezy Khushiyan" (a Ramadan campaign)
- Other lines: "Cheezious Just A Tap Away", "Can't Say No To Cheezious", "There is no such thing as too much Cheezy", "Proud Pakistani Brand".
- The tone is casual Roman Urdu mixed with English, and playful.
- The spelling varies (khushiyan, khushiyaan, kushiyaan). This standee uses **khushiyan**, as the homepage does.

## Creative directions compared

| Direction | Brand authenticity | Impact | Readability | Print quality today | Verdict |
|---|---|---|---|---|---|
| **A. Yellow standee, modernised:** big illustrated logo, the brand line in sticker lettering, Cheezious's melting-cheese footer holding the ordering details | High. It follows Cheezious's own event standees (logo on yellow, slogan, white melting-cheese footer) | High | High | **Fully vector** | **Chosen** |
| B. Photography-led: a hero pizza or burger photo over a yellow wave | High. It matches the site's campaign tiles | Highest appetite appeal | High | **Blocked.** No official product photo larger than 900 px is publicly available. The tiles are 348 px and the campaign image is 900 px, so they would blur at standee size | Do this once Cheezious sends official high-resolution product cutouts |
| C. Orange ribbon creative from the app store screenshots | Medium. It is campaign-specific | High | Lower: orange text on yellow measures about 2.6:1 | Vector | Rejected. A test with an orange ribbon behind the headline looked busy and reduced contrast |

## Verified assets and contact details

| Item | Value | Source |
|---|---|---|
| Logo | Current vector logo from cheezious.com (`/_next/static/media/logo2…svg`), saved as `poster/assets/cheezious-logo-web.svg`, unmodified | cheezious.com |
| Logo (alternative) | Flat "original" PNG, 3000 px, supplied by the group: `poster/assets/cheezious-logo.png` | Group upload |
| Phone | 051 111 44 66 99 | cheezious.com ("call now at 111 44 66 99", link `tel:051111446699`); Linktree `+92 51 111446699` |
| Website | cheezious.com | Store listings and the site |
| Instagram | @cheeziouspakistan | Linktree links to `instagram.com/cheeziouspakistan` |
| App, iPhone | apps.apple.com/pk/app/cheezious/id1535315212 (developer MS CHEEZIOUS) | App Store; also linked from cheezious.com |
| App, Android | play.google.com/store/apps/details?id=com.blink.cheezious (developer Cheezious Developer) | Google Play |
| Fonts | Montserrat ExtraBold and Black, Fredoka SemiBold and Bold. Static instances made from the Google Fonts variable files; SIL OFL 1.1 (licences in `poster/fonts/`) | Google Fonts |
| Icons | Material Icons "call", "language" and "alternate_email" (Apache License 2.0) | Google Material Icons |

## QR code

- **Target:** `https://cheezious.com/app`, Cheezious's own app link. It forwards to `cheezious.com/download`, which detects the phone.
- **Tests on 31 Dec 2026, using simulated phones:**
  - iPhone → `apps.apple.com/us/app/cheezious/id1535315212` in about 0.9 s.
  - Android → `play.google.com/store/apps/details?id=com.blink.cheezious` in about 0.85 s.
- **Decoding:** the code decodes correctly from the HTML render (PNG and compressed JPEG), from both PDFs and from the 150 dpi PNG.
- **Code details:** version 2 (25 × 25 modules), dark brown on white (about 14:1 contrast), 4-module quiet zone. It prints about 8 in wide, about 0.24 in per module.
- **Limitation:** these were simulated phones. Scan the printed proof with a real iPhone and a real Android phone. The link depends on Cheezious keeping `cheezious.com/app` live.

## Print notes

- **Size and scale:** 24 × 60 in trim. The source works at 50 px per inch.
- **Bleed:** 0.25 in on every side, included in the bleed PDF. If the printer wants more, the background is easy to extend.
- **Stand:** X-banner, hung by eyelets in the four corners, the same type as Cheezious's own event standees. Ask the printer to add the four eyelets.
- **Safe area:**
  - Text stays at least 1.5 in from the sides and 3 in from the top and bottom.
  - A 3 × 3 in square in every corner holds nothing but background, so the eyelets and hooks never cover content.
  - Nothing is hidden on an X-banner, so the layout uses the full height.
- **Colour:** the files are RGB, which most large-format printers convert in their own software. Approximate CMYK values with the PSO Coated v3 profile:
  - Yellow `#FEDC00` ≈ C1 M9 Y93 K1
  - Orange `#F15B25` ≈ C0 M76 Y98 K0
  - Brown `#422315` ≈ C28 M90 Y96 K82
  - Ask for a printed proof. The yellow will print slightly less bright than on screen.

## Still needed from Cheezious or the group

1. **Official high-resolution food photography** (cutout PNGs or PSDs of a signature pizza or burger), if you want the photography-led version (direction B).
2. **Photos of Cheezious's own event standees.** The group shared two (the "spreading cheezy khushiyan" standee and a World Food Day standee). The melting-cheese footer follows them. Add the photos to `references/` to keep them with the project.
3. **The official Instagram glyph.** Meta requires written permission to use the Instagram logo in print larger than A4, so the standee uses a neutral "@" icon with the word "Instagram". If Cheezious has, or gets, permission, the official white glyph can replace the "@" icon.
4. **Cheezious marketing approval** of the copy, logo version and QR target before printing.
5. **The printer's bleed and file requirements.**

## Rebuild

```bash
cd poster/cheezious-brand
F=standee-cheezious-2x5.html
node ../check.js $F 1225 3025 --fonts="Montserrat,Fredoka"
node ../qr/verify-qr.js $F 1225 3025 "https://cheezious.com/app"
node ../render-pdf.js $F cheezious-standee-24x60in-with-bleed.pdf 1225 3025 24.5in
node ../render-pdf.js $F cheezious-standee-24x60in-trim.pdf 1200 3000 24in --crop=12.5
node ../render.js $F cheezious-standee-print-150dpi.png 1225 3025 3
node ../render.js $F cheezious-standee-preview.png 1225 3025 0.5
node ../render.js mockup.html cheezious-standee-mockup.png 1600 2000 1
```
