---
name: visual-system
description: Visual system for marketing websites, reverse-engineered from Attio, Polar, Unkey, Granola and Dia, extended with Amperos, Wealthsimple, Lassie, Tines and Milanote. Choose a surface and a typographic look, derive a colour-agnostic palette from the brand's own hue as tokens, and compose sections from the host's component library in markup alone.
disable-model-invocation: true
---

# Visual system

This skill decides **how the page looks**: surface, typographic look, palette, type scale, section compositions, media and decoration. The host's component library ([COMPONENTS.md](COMPONENTS.md)) supplies every CSS rule and script; the site writes markup and one `brand.css` of custom property declarations. Page motion belongs to `motion-choreography`. The values below were measured on the reference sites on 2026-10-19.

The lesson across every reference is **neutral first, one voice**. About 95% of each page is neutral surface and two text tones. Colour appears in one role, and hierarchy comes from size, tone and space rather than from boxes, borders and badges. Richness comes from the business's own photography first, then from the AI showcase panel and at most one dark inset section, a few layout moments (a bento, a strip) and small inline-SVG decoration. A page that is all brand colour looks like a template, while mostly neutral surfaces with one confident accent and one or two well-placed moments look designed.

## Step 1: choose the surface

Choose one light surface from the business, its audience and its own imagery. Name it in `design-brief.md` with a one-line reason.

| | **Paper** | **Warm paper** |
|---|---|---|
| Looks like | white canvas, near-black type, cool grey secondary, crisp hairlines | off-white canvas with a slight warm tint, softer ink, generous photography |
| Reference | Attio | Granola, Dia, Amperos, Lassie |
| Fits | professional services, clinics, finance, logistics, education, tech and B2B, trading, automotive, agencies: anything where clarity and trust lead | hospitality, food, wellness, interiors, family services, retail, crafts |
| Tokens | the Paper block in COMPONENTS.md | the Warm paper block in COMPONENTS.md |
| Primary button | `--btn-bg: var(--ink)` | the ink, or `--accent` when it is dark enough |

Pair it with the motion register: Paper suits Product or Quiet, Warm paper suits Editorial or Warm. The `:root` tokens are the light theme, which loads first; the host derives the dark one. The visitor's toggle owns the theme; the page never changes it on its own. The header holds `<button type="button" data-theme-toggle></button>`. The host's Customise panel offers accent swatches, so pick an `--accent` that reads at 4.5:1 as text on `--bg` and `--raised` and under `--on-accent`.

## Step 2: choose the typographic look

Pick one of seven looks per site from the brand and industry, set it as `--font-pairing`, and keep it through every repair. The pairing sets both families, weights, tracking and axes; Geist Mono accents follow it.

| Look | `--font-pairing` | Headings / body | Fits |
|---|---|---|---|
| **Modern clean** (default) | `modern-clean` | Manrope / DM Sans | clinics, services, SaaS, B2B, tech |
| **Editorial luxe** | `editorial-luxe` | Instrument Serif / DM Sans | hotels, spa, law, interiors, premium services |
| **Editorial modern** | `editorial-modern` | Instrument Serif / Geist | design studios, architects, galleries, boutique wellness |
| **Warm craft** | `warm-craft` | Fraunces / Hanken Grotesk | bakery, café, restaurant, hand-made goods |
| **Industrial** | `industrial` | Bricolage Grotesque / Geist, Geist Mono accents | steel, trading, logistics, commodities, manufacturing |
| **Statement** | `statement` | Syne / Geist | salons, fashion, studios, creative brands |
| **Heritage** | `heritage` | Newsreader / Hanken Grotesk | family firms, "since 1962", jewellers |

Industry picks the row; the source's tone, logo lettering and photography confirm it. A serif logo or a long history can move a business to Heritage or Editorial luxe. When nothing points either way, use Modern clean.

Then pick `--type-scale`: `display` for a confident brand with short headings, `editorial` (the default) for most sites, `compact` for wide faces (Syne), long source headings or dense content. COMPONENTS.md lists which scales suit each pairing.

Record both in `design-brief.md` under `## Visual system` as `Look: Industrial (Bricolage Grotesque headings, Geist body), display scale`, with a one-line reason drawn from the business.

## Step 3: derive the palette

The palette is **colour-agnostic**: the source supplies one hue and the formula does the rest. Write it as the token block in COMPONENTS.md.

1. Take the brand hue `--h` from the logo or the dominant brand colour on the source site. If the brand has no colour, use the hue of the strongest original photograph, or neutral `none`.
2. Tint every neutral with `--h` at very low chroma (≤ 0.012). This makes the greys belong to the brand without looking coloured.
3. Keep the brand colour itself as `--accent`, adjusted only for contrast. Give it **one role**: the primary call to action (`.btn--accent`), *or* the accent band (`data-surface="accent"`).
4. Use exactly three text tones: `--ink` for headings and key text, `--muted` for leads, continuation lines and inactive navigation, and `--faint` for metadata only. Muted text must reach 4.5:1 against `--bg` and `--raised`. Keep text tones low-chroma, or the dark theme loses that contrast.
5. Optionally set the shape: `--radius-control`, `--radius-card` and `--radius-media` (pill controls are 999px; a square, technical brand uses 2px everywhere).

## Step 4: compose the sections

Build the page from COMPONENTS.md: each top-level `<section>` takes `data-section` (its role) and `data-compose` (its layout), and its parts go in `.c-head`, `.c-media` and `.c-body`. Every reference uses three or four section patterns and repeats them with discipline, plus one or two layout moments.

- **Hero**: the display headline as the `h1`, one lead and at most two buttons, then the strongest real image as `.c-media`. `split` puts the media beside the text, `bleed` runs the photo edge to edge under a text card, `statement` centres a large headline.
- **Content sections**: `split` with a hairline on top is the default; `offset` gives an asymmetric story; the components inside carry the content: `cards` (`hairline` for services and long lists, `grid`, `list`), `stats`, `quotes`, `gallery` and `tabs`.
- **Two-tone heading**: a short statement in the `h2`, then its continuation as the `.lead` or the first `<p>` of `.c-head`, kept verbatim from the source (an existing heading and its following sentence, shown together).
- **Proof**: `quotes` for testimonials, `stats` (with `data-count` when the number is real) for figures.
- **Closing CTA**: `data-section="cta"` with the `contact` component holding the real phone, email and address as working links.
- **Eyebrows**: `.c-eyebrow` on a `<span>`, on at most a third of the sections.

Vary compositions down the page, never the same one twice in a row, and pick variants so two sites in one industry differ.

### Layout moments and surfaces

- At most two layout moments per page, never two of the same kind in a row: the `bento` composition, or a sideways `strip` variant of `quotes` or `gallery` with real photos or quotes.
- The page keeps one surface top to bottom. It may hold **one dark inset section** (`data-surface="inset"`) besides the AI showcase, and **one accent band** (`data-surface="accent"`) for a statement. `data-surface="raised"` lifts one section; never alternate tinted sections down the page.

## Step 5: draw decorative assets

The agent may draw small **inline SVG** to give a section its character: geometric shapes, an outline badge or seal around source text, a texture behind framed media, a line flourish or arrow, and device or browser **mockup frames**. Keep them in ordinary cards or section corners.

Truthfulness limits:
- Never stand in for real business photos. A shape, texture or illustration never takes the place of the business's own premises, team, work or products, and never sits where an original photo would make the point.
- Never imply a product, offer, service, location, award, certification, rating, client, partner or statistic the business does not have. No invented logos, seals, star ratings, "as seen in" rows or trust badges.
- A badge holds only verbatim source text, as HTML text over the SVG, or no text at all. The SVG itself carries no words or numbers.
- A mockup frame holds an original screenshot or photo from the source. Never fill it with an invented interface, numbers or messages, except the AI showcase's own labelled concept content.
- Never draw a people likeness, food, a product or a building that a visitor could take for the real thing.

Draw them with one stroke width in `currentColor` or SVG presentation attributes such as `stroke="currentColor"` and `opacity`, so they follow the theme. Each decorative SVG is `aria-hidden="true"` and `focusable="false"`, sits beside the content rather than over text, and stays under about 2KB. Use one asset family per site, and at most one asset per section. The AI showcase's own icons, rings and waveform belong to that section's skill. Inline SVG is markup, not an image file, so it needs no asset-provenance entry; any generated or source image still does.

## Self-check before returning files

Inspect the markup and brand.css against each line, and fix every miss:

- `design-brief.md` has a `## Visual system` heading naming the surface with its reason, the look and type scale with their reason, the brand hue, the accent's single role, the compositions and variants used, the layout moments and any decorative asset family.
- `brand.css` is one `:root` block of custom property declarations: the surface and text tokens, `--accent`, `--on-accent`, `--font-pairing`, `--type-scale`, `--signature` and any scene or shape tokens. No rule, `@font-face` or `@media`; no `style` attribute sets anything but a custom property.
- At most three text tones, and muted text reaches 4.5:1. The accent appears in one role.
- Every top-level section has `data-section` and `data-compose`, compositions vary down the page, and at most two layout moments, one inset section and one accent band appear.
- Every original image sits in `.c-media`, a card, a gallery or a scene poster, with alt text.
- Every decorative SVG is inline, `aria-hidden`, drawn in `currentColor`, and implies nothing the business does not have.
