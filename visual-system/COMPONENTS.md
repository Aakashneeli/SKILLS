# Host component library

The host serves `/assets/runtime/components.css` and `/assets/runtime/components.js` to every site. The page is built from markup alone, and a brand stylesheet holds only custom property declarations; the engine fails any other site CSS or any site script. Both themes, the Customise accent and the motion runtime apply to every component, because each one reads the visual system's tokens.

## Head and brand stylesheet

```html
<link rel="stylesheet" href="/assets/runtime/components.css">
<link rel="stylesheet" href="/assets/runtime/motion.css">
<link rel="stylesheet" href="/assets/runtime/ai-showcase.css">
<link rel="stylesheet" href="/brand.css">
<link rel="stylesheet" href="/assets/runtime/theme.css">
<script src="/assets/runtime/components.js"></script>
<script src="/assets/runtime/theme.js"></script>
<!-- at the end of <body> -->
<script src="/assets/runtime/motion.js" defer></script>
<script src="/assets/runtime/ai-showcase.js" defer></script>
```

`components.js` loads without `defer`. It turns `--font-pairing`, `--type-scale` and `--signature` into attributes on `<html>` before first paint, and it adds `html.motion` unless the visitor prefers reduced motion, so the page needs no inline script. `components.css` declares every host `@font-face`, so the page declares none.

`brand.css` holds custom property declarations on `:root` and nothing else:

```css
:root {
  /* Accent and surfaces: the light theme; theme.js derives the dark one. */
  --h: 235;
  --bg: oklch(.995 .001 var(--h)); --raised: oklch(.975 .004 var(--h)); --raised-2: oklch(.955 .005 var(--h));
  --ink: oklch(.2 .008 var(--h)); --muted: oklch(.5 .016 var(--h)); --faint: oklch(.68 .012 var(--h));
  --line: color-mix(in oklch, var(--ink) 11%, transparent);
  --accent: oklch(.46 .13 235); --on-accent: oklch(.99 0 none);
  --btn-bg: var(--ink); --btn-fg: var(--bg); --inset-bg: var(--ink);
  /* Shape (optional): pill controls are 999px, a square brand uses 2px everywhere. */
  --radius-control: 8px; --radius-card: 12px; --radius-media: 18px;
  /* Font pairing, type scale and signature moment. */
  --font-pairing: industrial;
  --type-scale: display;
  --signature: ambient;      /* scene | ambient | story, as motionVariant.signature names it */
  --ambient: var(--accent);  /* the ambient loop's colour */
}
```

Any token left out keeps the host default (the Paper surface, Modern clean, the editorial scale). Pick an `--accent` that reads at 4.5:1 on `--bg` and `--raised` and under `--on-accent`.

### Surfaces

Paste one surface's neutrals into the block above, then set `--h`, `--accent` and `--on-accent` (whichever of `--ink` or white reaches 4.5:1 on the accent). Both were measured on the reference sites.

- **Paper** (Attio): `--bg: oklch(.995 .001 var(--h)); --raised: oklch(.982 .003 var(--h)); --raised-2: oklch(.965 .004 var(--h)); --line: color-mix(in oklch, var(--ink) 9%, transparent); --ink: oklch(.2 .008 var(--h)); --muted: oklch(.54 .018 var(--h)); --faint: oklch(.7 .012 var(--h));`
- **Warm paper** (Granola, Dia): `--bg: oklch(.985 .006 var(--h)); --raised: oklch(.965 .009 var(--h)); --raised-2: oklch(.93 .012 var(--h)); --line: color-mix(in oklch, var(--ink) 11%, transparent); --ink: oklch(.27 .006 var(--h)); --muted: oklch(.53 .01 var(--h)); --faint: oklch(.72 .008 var(--h));`

## Font pairings and type scales

`--font-pairing` takes a look's slug. It sets both families, the heading weight, tracking and axes, and a size factor for the face's width. `--type-scale` sets heading sizes, line lengths (`--measure` for text, `--head-measure` for headings) and the spacing rhythm (`--section-pad`, `--stack`).

| `--font-pairing` | Headings / body | Suits `--type-scale` |
|---|---|---|
| `modern-clean` | Manrope / DM Sans | display, editorial, compact |
| `editorial-luxe` | Instrument Serif / DM Sans | display, editorial |
| `editorial-modern` | Instrument Serif / Geist | display, editorial |
| `warm-craft` | Fraunces / Hanken Grotesk | editorial, compact |
| `industrial` | Bricolage Grotesque / Geist, Geist Mono accents | display, compact |
| `statement` | Syne / Geist | compact, editorial |
| `heritage` | Newsreader / Hanken Grotesk | editorial, compact |

- **display**: display-heavy. The largest headlines (up to 128px), short heading lines (12em) and the most space between sections. For a confident brand with short headings.
- **editorial**: the default. Large serif-friendly headings, 36em text and generous rhythm.
- **compact**: smaller headings (up to 68px), longer lines and tighter rhythm. For wide faces (Syne), long source headings or dense content.

## Header and footer

```html
<header data-component="header" data-variant="bar">
  <a class="c-brand" href="#top"><img src="/assets/source-1.png" alt="">Business name</a>
  <nav aria-label="Main"><a href="#services">Services</a><a href="#contact">Contact</a></nav>
  <a class="btn" href="#contact">Get a quote</a>
  <button type="button" data-theme-toggle></button>
</header>
…
<footer data-component="footer" data-variant="bar"><p>Business name · © 2026 · concept by Worksmith</p></footer>
```

- Header variants: `bar` (full width with a hairline), `float` (a rounded bar inside the container) and `minimal` (the nav always sits behind the menu button). `components.js` adds the menu button, which shows below 52rem; it opens and closes the nav, closes on Escape, on a link or outside, and returns focus. The header's `.btn` hides on phones. `data-header="compact"` or `"hide"` from the motion runtime may be added.
- Footer variants: `bar`, `center` and `inset` (a raised strip). Keep the footer to the one `<p>`.

## Sections and compositions

Every top-level `<section>` names its role and its composition. Parts are optional, but keep their order:

```html
<section data-section="services" data-compose="split" id="services">
  <div class="c-head">
    <span class="c-eyebrow">Services</span>
    <h2>…</h2>
    <p class="lead">…</p>
    <div class="c-actions"><a class="btn" href="#contact">…</a><a class="btn btn--quiet" href="…">…</a></div>
  </div>
  <figure class="c-media"><img src="/assets/source-2.jpg" alt="…"></figure>
  <div class="c-body"><!-- components, or plain <p> --></div>
</section>
```

`data-section` is `hero`, `services`, `proof`, `story` or `cta` (the closing contact section). The hero's heading is the `h1`, every other section's an `h2`. `data-compose` picks one of five layouts, and every one works for every role with any content length:

| Composition | Layout | Strongest for |
|---|---|---|
| `split` | head beside the media, components below; without media the components sit beside the head; a hairline on top | services, story, cta, hero |
| `bleed` | the photo runs edge to edge and the head sits on a card over its lower edge | hero, story, cta |
| `bento` | the head, then the media as a large tile among tiles made from the body's cards, stats or quotes | services, proof |
| `offset` | an asymmetric grid: the media drops below the head's top line and the components are indented | story, services, proof |
| `statement` | a centred statement-size heading, then media and components across the container | hero, proof, cta |

`data-flip` mirrors `split`, `bleed` and `offset`. A heading longer than about 64 characters drops to the section size on its own. Vary compositions down the page: never the same one twice in a row.

`data-surface` gives one section a surface: `raised`, `inset` (the page's one dark inset card) or `accent` (the page's one accent band).

## Components

Each goes in `.c-body` and picks a variant with `data-variant`.

```html
<div data-component="cards" data-variant="grid"><article><h3>…</h3><p>…</p></article>…</div>
<div data-component="stats" data-variant="row"><div><strong data-count>1,250</strong><span>projects since 1998</span></div>…</div>
<div data-component="quotes" data-variant="grid"><figure><blockquote><p>…</p></blockquote><figcaption>Name, role</figcaption></figure>…</div>
<div data-component="gallery" data-variant="grid"><figure><img src="/assets/source-3.jpg" alt="…"><figcaption>…</figcaption></figure>…</div>
<div data-component="tabs" data-variant="pills" aria-label="Services"><div><h3>Tab name</h3><p>…</p></div>…</div>
<div data-component="contact" data-variant="list">
  <div><span>Phone</span><a href="tel:…">…</a></div>
  <div><span>Email</span><a href="mailto:…">…</a></div>
  <div><span>Address</span><address>…</address></div>
</div>
```

| Component | Variants |
|---|---|
| `cards` | `grid` (raised tiles), `hairline` (cells divided by rules), `list` (numbered rows) |
| `stats` | `row` (hairline above each), `ruled` (an accent rule beside each), `large` (big numbers) |
| `quotes` | `grid`, `single` (one large quote), `strip` (scrolls sideways) |
| `gallery` | `grid`, `mosaic` (every fifth photo doubled), `strip` (scrolls sideways) |
| `tabs` | `pills`, `underline`, `side` (vertical tabs beside the panel) |
| `contact` | `list` (rows), `cards` (tiles), `inline` (one centred row) |

- Cards may hold an `<img>` above the title. `data-scrub-in`, `data-spotlight` or `data-tilt` from the motion presets go on the card. A row of plans takes `data-cards="fan"` on the component instead.
- Stat numbers take the look's stat face. `data-count` is optional.
- Every gallery photo opens in a viewer dialog with previous, next and close, which closes on Escape and returns focus.
- Tabs are built from the panels: each panel's first heading becomes its tab, which the arrow keys, Home and End move between. Without the script every panel stays visible.
- Strips take keyboard focus so they scroll from the keyboard.
- The AI showcase keeps its own skill's markup as its section.

## Buttons and text

`.btn` is the primary button (`--btn-bg`), `.btn--quiet` the outline and `.btn--accent` the accent fill. `.lead` is the lead paragraph. `.c-eyebrow` is a short label: on a `<span>` it takes Geist Mono in the Industrial pairing, never on a `<p>`.
