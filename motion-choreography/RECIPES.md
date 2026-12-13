# Motion choreography recipes

Every recipe's CSS and JavaScript is already written, in two host files that every site has: `/assets/runtime/motion.css` and `/assets/runtime/motion.js`. They hold the tokens, the reduced-motion gates, the `@supports` blocks, the failsafe and every script below. **A page uses a recipe by writing its markup** (the classes and `data-*` attributes shown here). Do not copy recipe CSS or JavaScript into the site's files, and do not redefine the motion tokens. The sources are readable at `/workspace/inputs/skills/motion-choreography/runtime/` when you need an exact selector. Values come from the sites named in each heading. Where a value was adapted for our pages, the recipe says so and gives the original.

Contents:

1. Base layer (every page that uses any recipe below)
2. Hero entrances: blur-rise, word flip-up, line mask, quiet resolve; option b: scale-rise, word pop, line wipe, mat
3. Product frame lands second
4. Scroll stages: tray reveal, inset expand
5. Section reveals: summon, settle, resolve, statement lines; option b: veil, cut, stagger, bloom
6. Media: resolve on load, mask wipe, dissolve gallery, drift
7. Chrome: header compaction, hide-on-scroll header
8. Asset hover: hover map, depth tilt, image zoom, card lift and grow, underline grow, arrow slide-in, arrow nudge, card brighten, sibling dim, spotlight, invert, hover preview, colour wake, draw
9. Warm decoration pop
10. Signature moments: sticky scroll story, ambient loop
11. Reference presets: split heading, words lit by scroll, scroll-scrubbed cards, spotlight and tilt cards, count-up numbers

Markup hooks at a glance: `data-hero="rise | scale | flip | pop | lines | wipe | mat"` on the hero, `.hero-frame`, `data-stage="tray | inset"`, `data-reveal="summon | settle | resolve | lines | veil | cut | stagger | bloom"`, `data-resolve`, `data-wipe`, `.dissolve`, `.drift`, `data-header="compact | hide"`, `data-nav="delayed"`, `data-hover="tilt | zoom | lift | grow | underline | arrow-in | nudge | brighten | spotlight | invert | preview | wake | draw"` (space-separated, so one card can combine `lift draw`), `data-hover-group`, `.deco`, the signature hooks `data-story`, `data-ambient` and `data-shimmer`, and the presets `data-split`, `data-words`, `data-scrub-in`, `data-spotlight`, `data-tilt`, `data-count`, `data-cards="fan"`, `data-steps` and `data-wordmark`.

---

## 1. Base layer

The page links the runtime as the visual system's COMPONENTS.md shows: `/assets/runtime/motion.css` before the brand stylesheet and `/assets/runtime/motion.js` deferred at the end of `<body>`. The host's `components.js`, which loads in `<head>` without `defer`, sets the `html.motion` flag before first paint unless the visitor prefers reduced motion, so start states exist from the first paint and above-the-fold reveals never flash. The site writes no script of its own.

The runtime script observes `[data-reveal]`, `[data-wipe]`, `[data-hover]` and `[data-resolve]`, numbers each reveal's direct children (`--i`, capped at 3) and marks `html.motion-ready` once it is running. Until then, its failsafe reveals everything after 2.5s, so a script error can never leave content hidden. Content inside a reveal is shown at once when it receives keyboard focus.

The runtime script also owns scrolling. On a fine pointer without reduced motion it loads the host's Lenis (`/assets/runtime/lenis.js`, the reference's 1.15s expo ease) and stops it the moment reduced motion turns on or the pointer becomes coarse; touch and reduced motion keep native scroll. Wheel turns inside a dialog or a box that scrolls on its own stay native. An in-page anchor (`<a href="#contact">`, never `/#contact`) eases to its target below the sticky header (smoothly on touch, instantly under reduced motion), then moves keyboard focus there. The sticky story and the scroll-driven presets read the real scroll position, so they behave the same either way. Write no `scroll-behavior`, `wheel` handler or smooth-scroll script.

---

## 2. Hero entrances

Use exactly one, chosen by register, and name it on the hero `<section>` (never a `<header>`, which the engine treats as page chrome): `data-hero="rise"`, `"flip"` or `"lines"` (Quiet resolve needs only `data-resolve`). Hero entrances run on load, from CSS alone, so they work without the observer. Do not also put `data-reveal` on the hero.

### Blur-rise (Product, from Linear)

Each phrase comes into focus like a lens racking: a 10px blur clears while it rises 20% of its own height. The headline is split into **phrase spans that you write yourself** (one per intended line). The browser can still wrap inside a phrase, so it holds at every width.

```html
<section class="hero" data-hero="rise">
  <h1 class="hero-title">
    <span class="rise" style="--i:0">Bookkeeping that closes</span>
    <span class="rise" style="--i:1">itself every month.</span>
  </h1>
  <p class="hero-lead rise" style="--i:2">…</p>
  <div class="hero-actions rise" style="--i:4.5">…</div>
</section>
```

Phrases are 100ms apart, and the CTA row lands 250ms after the last text element (`--i: 4.5`). With four or more phrases, keep the whole cascade the same length (Linear uses 33ms steps on mobile). Linear starts at 400ms after hydration. Our pages paint complete, so the start is moved to 150ms. Use blur on six elements or fewer.

### Word flip-up (Warm, from Family)

Each word tips up from below on a 600px perspective, like a card hinged at its baseline.

```html
<section class="hero" data-hero="flip">
  <h1 class="flip">
    <span class="flip-line" style="--base:150ms"><span class="w" style="--i:0">Fresh</span> <span class="w" style="--i:1">bread,</span></span>
    <span class="flip-line" style="--base:450ms"><span class="w" style="--i:0">every</span> <span class="w" style="--i:1">morning.</span></span>
  </h1>
  <p class="hero-lead">…</p>
  <div class="hero-actions">…</div>
</section>
```

The 50ms word stagger, 300ms line offset, 937ms duration and 32px rise are Family's. Every start is 150ms earlier than Family's, so the hero finishes at about 1.9s.

### Line mask (Editorial, from By-Kin)

Lines rise out of invisible masks. Type stays crisp throughout: no blur, no fade.

```html
<section class="hero" data-hero="lines">
  <h1 class="lines">
    <span class="line" style="--i:0"><span>Interiors with</span></span>
    <span class="line" style="--i:1"><span>a quiet point of view.</span></span>
  </h1>
  <figure class="hero-media"><img src="/assets/source-hero.jpg" alt="…"></figure>
</section>
```

The 108% offset keeps descenders hidden at the start. By-Kin settles its images from 1.2 over 3.5s or more. That was shortened to 1.08 over 1.7s to fit the 2s hero budget.

### Quiet resolve (Quiet, from Aman)

The page arrives finished. Only the hero image resolves, as it loads, and the image sits inside a mat instead of running full-bleed.

```html
<figure class="hero-film"><img data-resolve src="/assets/source-hero.jpg" alt="…"></figure>
```

The runtime styles `.hero-film`: a raised mat of `clamp(16px, 2vw, 24px)` around a 16:9 cover image. The resolve behaviour comes from recipe 6, "Resolve on load". Headline and copy do not move.

### Option b entrances

Each register's second entrance reuses the option-a markup, so switching is one attribute. Their timings are ours, built from the measured curves, and each settles within the 2.0s hero budget.

- **Scale-rise (Product, `data-hero="scale"`, blur-rise markup):** each `.rise` fades up from `scale: .96` and 12px below, 900ms `--ease-out-quart`, 80ms apart from 150ms. No blur, so it reads crisper and more architectural than the lens rack.
- **Word pop (Warm, `data-hero="pop"`, flip-up markup):** each word pops from `scale: .6` on `--spring-pop` (750ms, 4% overshoot), 40ms apart; the lead and actions rise at 750ms and 850ms on Family's word rise.
- **Line wipe (Editorial, `data-hero="wipe"`, line-mask markup):** each line is uncovered left to right with `clip-path`, 1000ms `--ease-out-cubic`, 120ms apart, and the media settles as in the line mask. Like a print being pulled, not a line rising.
- **Mat (Quiet, `data-hero="mat"`):** the hero photo in `<figure class="hero-media">` opens from a 4% mat with 24px corners to its full frame, 1400ms `--ease-calm`. Text stays still.

---

## 3. Product frame lands second (Product, from Linear and the Framer hero)

A product screenshot lands after the headline: a quick ramp to 85% opacity, then a long settle. Pair it with the blur-rise hero by giving the screenshot's wrapper the class `hero-frame`.

Linear uses 1500ms starting at 1300ms. That was compressed so the frame settles at 2.0s. The 24px rise comes from the Framer hero. With a tray stage (recipe 4), put this class on the stage's pin, so the tray and the screenshot land together.

---

## 4. Scroll stages

At most one per site, placed in the home hero. Both stages use the page's own scroll from the top (`scroll(root)`), which is predictable because the stage starts in the first viewport. At scroll position 0 both show a composed start state, which is what the engine's full-page screenshot captures.

### Tray reveal (Product, from the Framer hero)

The product image starts recessed in a translucent tray, tilted back with its lower part behind the tray's lip. Over the first 70% of a viewport of scrolling it rises out, straightens and grows to full size. It then holds briefly under the header before scrolling on. Use it only with a real product screenshot.

```html
<div class="stage" data-stage="tray">
  <div class="stage-pin hero-frame">
    <div class="stage-tray" aria-hidden="true"></div>
    <img class="stage-object" src="/assets/source-dashboard.png" alt="…" width="1600" height="1000">
  </div>
</div>
```

The hold needs a spacer inside the stage, because a sticky element cannot travel into its parent's padding. The final state is the plain screenshot with no tray, which is also what visitors without support or with reduced motion see. `--surface`, `--ink` and `--bg` are the site's own colour tokens. Keep the image's displayed height under about 70svh, so the pinned hold never crops it.

### Inset expand (Quiet and Editorial, from Aman's mat and Apple's settle)

A large photograph starts inside a mat, like a framed print. As the visitor scrolls, the mat opens to full-bleed while the image settles from a slight zoom.

```html
<div class="stage" data-stage="inset">
  <div class="stage-pin"><figure class="inset-media"><img src="/assets/source-terrace.jpg" alt="…"></figure></div>
</div>
```

Motion maps to scroll 1:1. Do not add smoothing.

---

## 5. Section reveals

Choose one per site, following the register, and apply it with `data-reveal` on section intros and media blocks. The base layer numbers each direct child (`--i`, capped at 3).

### Summon (Editorial, from Apple)

Each direct child rises 30px. The fade outlasts the movement, so text arrives first and then sharpens. The curve is ease-in-out, which makes text feel summoned rather than thrown. Children step 150ms apart.

```html
<div class="section-intro" data-reveal="summon"><p class="eyebrow">…</p><h2>…</h2><p>…</p></div>
```

### Settle (Product and Warm, from Mercury)

The block fades in on a near-linear curve, and its 50px rise starts 150ms later with about 1% overshoot. It reads as weight. The block moves as one unit, with no stagger.

```html
<div class="section-intro" data-reveal="settle">…</div>
```

Mercury triggers at 65% of the viewport. The shared observer uses 88%, so the reveal completes while the block is still low on screen.

### Resolve (Quiet, from Aman)

Opacity only, over 700ms. Nothing slides into place. Markup: `data-reveal="resolve"`.

Aman resolves images over 500ms with CSS `ease-in-out` (`--ease-calm`) as they load. Whole sections use 700ms.

### Statement lines (any register, at most one per page, from By-Kin)

This is the line-mask hero, triggered on entry instead of on load. Use it for one short statement (five lines or fewer) between sections. It replaces the site's reveal for that element.

```html
<p class="lines statement" data-reveal="lines"><span class="line"><span>We cook what the</span></span><span class="line"><span>market gives us.</span></span></p>
```

It uses the line-mask hero's `.lines` and `.line` classes.

### Option b reveals

The same hooks and observer as option a, with one attribute value changed. Each finishes within 1.2s of its trigger.

- **Veil (Quiet, `data-reveal="veil"`):** the block fades in while rising only 12px, 900ms `--ease-calm`. Calmer than a slide, livelier than a pure resolve.
- **Cut (Editorial, `data-reveal="cut"`):** each direct child is uncovered top to bottom with `clip-path` while rising 16px, 900ms `--ease-out-cubic`, 120ms apart (up to the third child). The settled clip leaves a 20% margin, so focus rings and descenders are never cut.
- **Stagger (Product, `data-reveal="stagger"`):** each direct child rises 24px and fades in, 600ms `--ease-out-quart`, 80ms apart, like Linear's lists. Use it on intros with three or four short children.
- **Bloom (Warm, `data-reveal="bloom"`):** the block grows from `scale: .96` and fades in, 500ms `--spring-ui`, no overshoot on content.

---

## 6. Media

### Resolve on load (Quiet and Warm, from Aman)

Works on `<img>` (resolves when loaded) and on inline SVG or CSS art (resolves on the next frame).

```html
<img data-resolve src="/assets/source-room.jpg" alt="…" loading="lazy" decoding="async">
```

### Mask wipe (Product, from Linear)

Screenshots and product images fade in through a soft left-to-right gradient mask over 800ms (`--ease-lens`) when they enter the viewport. Markup: `<img data-wipe …>` or `data-wipe` on the media's wrapper.

### Dissolve gallery (Quiet and Editorial, from Aman)

A simultaneous 500ms linear crossfade, which is film grammar. It never uses a sliding push, and it advances only on request. Keyboard activation swaps instantly. The runtime places the two buttons over the images' lower corners.

```html
<div class="dissolve" role="group" aria-roledescription="gallery" aria-label="Rooms">
  <img src="/assets/source-1.jpg" alt="…" class="is-active"><img src="/assets/source-2.jpg" alt="…"><img src="/assets/source-3.jpg" alt="…">
  <button type="button" data-step="-1" aria-label="Previous image">‹</button>
  <button type="button" data-step="1" aria-label="Next image">›</button>
</div>
```

### Drift (Editorial, from Apple; at most two images per page)

Large images drift 30px as they pass, spread over more than a viewport of scrolling. That is about 2.5% of scroll speed, close to subliminal. Markup: `<figure class="drift"><img …></figure>`; the image is scaled to 1.06 inside the clipped frame.

---

## 7. Chrome

### Header compaction (Quiet and Editorial, from Aman)

Past 100px of scroll the header tightens over 350ms (`--ease-calm`): the logo scales to .8 and the bar gains its surface colour. The compact state turns off only below 50px, so it never flickers at the threshold. Markup: `data-header="compact"` on the component library's header, which is already sticky, with the logo inside `.c-brand`.

Aman also shrinks the bar from 88px to 56px. That is a layout animation, so this recipe keeps the height fixed and changes only transform and colour.

### Hide-on-scroll header (long pages only, from Nothing)

Scrolling down slides the header up by its height plus its gap, over 300ms (`--ease-plain`). Any upward scroll or keyboard focus brings it back. Markup: `data-header="hide"` on the sticky header.

Use either compaction or hide-on-scroll, never both.

### Delayed underline (Quiet, from Aman)

Navigation underlines wait 300ms before drawing, so a cursor passing across the nav never flashes them. They leave quickly, and keyboard focus and `aria-current="page"` show them at once. Markup: `data-nav="delayed"` on the nav; it styles every link inside.

Aman transitions `border-color .3s .3s`. The draw replaces the colour fade, and the 150ms exit applies "exits are quicker".

---

## 8. Asset hover

Photos, generated images, custom SVG assets, clickable cards and links respond to the pointer. Mark each item with `data-hover`. The value is a space-separated list, so a card can carry `lift draw` or `spotlight draw`. The runtime's observer gives each item `is-in` once, for the touch reveal. Every recipe here follows the same four rules:

- **Hover is for fine pointers.** The runtime's hover states sit inside `@media (hover: hover) and (pointer: fine)`, and its pointer-driven scripts ignore touch input.
- **Touch gets a one-time reveal instead.** The exact complement, `@media not all and (hover: hover) and (pointer: fine)`, plays a matching reveal once as the item scrolls into view, with the same distance and curve as the hover. Depth effects (tilt, zoom, lift, grow) start in their hovered state and settle to rest. Affordances (underline, arrow, draw) draw in and stay drawn, because a touch visitor has no hover to discover them. These start states wait for `html.motion-ready` rather than the failsafe: if the script never runs, the item sits in its final state. Each finishes within 1.2s. Effects that only change light or colour (brighten, spotlight, invert, wake, sibling dim) and the preview have no touch reveal.
- **Reduced motion removes every transform, the spotlight, the preview and every touch reveal.** Underlines, arrows, invert, wake and sibling dim still change on hover and focus, instantly.
- **Keyboard focus shows underlines, arrows and the invert at once.** Focus never tilts, zooms or lifts.

### Hover map

Where hover goes, section by section. Every page gets the chrome rows. Choose at most one card hover per grid, and do not stack more than two hovers on one element.

| Where | Quiet | Editorial | Product | Warm |
|---|---|---|---|---|
| Header nav | delayed underline | underline grow | underline grow | underline grow |
| Hero CTAs | none | arrow nudge | arrow nudge | grow on the secondary button |
| Hero media (home, real photo or product frame) | tilt | tilt | tilt | tilt |
| Service or product cards that link: `cards` option a | none (sibling dim only) | lift | brighten, plus spotlight on dark cards | grow |
| Service or product cards that link: `cards` option b | brighten | invert on text cards, else lift | lift | lift |
| Feature or proof cards, fine pointers only (section 11) | none | tilt card | spotlight card | tilt card |
| Cards with a stroked icon | draw | draw | draw | draw |
| A grid or list of 3+ cards or rows | sibling dim | sibling dim | sibling dim | none |
| A list of 3+ items that each have a photo (services, rooms, projects, menu) | none | preview | preview | none |
| Photo cards that link | none | zoom | none | lift |
| Team or staff portraits, client logo strip | wake | wake | wake | none |
| AI showcase | tilt (voice card), spotlight (inset) | same | same | same |
| Contact links, "learn more" links, list links | underline grow | arrow slide-in | arrow slide-in | arrow slide-in |
| Footer links | underline grow | underline grow | underline grow | underline grow |

Amperos, Wealthsimple, Tines and Milanote never scale an image on hover. Zoom only photo cards that link somewhere, and only on Editorial sites.

### Depth tilt (any register, up to two blocks per site, from Amperos)

The block leans a few degrees toward the pointer while its layers slide by different amounts, so the photo or card and its SVG shapes separate in depth. A small hand-written spring (stiffness 65, damping 22, mass 0.9) smooths the pointer and settles back when it leaves. Perspective 1100px, ±3° on Y and ∓2° on X.

**Two blocks at most.** The AI showcase's voice card (`.ai-voice-tilt`, already marked up) always tilts. The page score may add one hero-level media block on the home page: a hero photo, a hero card or a product frame. They are never on screen together. Never tilt cards in a grid, text, forms or navigation.

The block holds 2–4 layers: the photo or card, plus up to three inline-SVG shapes drawn under `visual-system`'s decoration rules. Each layer's `--depth` is its travel in pixels at the edge of the block. Amperos uses 14, −14, 7 and 3. The layer that holds content or controls takes the smallest value (3), so text and buttons barely move under the cursor. Shapes sit behind the main layer; give one shape `--z: 1` to pin it in front, as Amperos pins a torn-paper asset. Place each shape with `--inset` (the `inset` value, for example `-28px -28px auto auto` for the top-right corner).

```html
<figure class="tilt" data-hover="tilt">
  <div class="tilt__stage">
    <img class="tilt__layer" style="--depth: 3" src="/assets/source-hero.jpg" alt="…" width="1200" height="900">
    <svg class="tilt__layer tilt__shape" style="--depth: 14; --inset: -28px -28px auto auto" width="112" height="112" viewBox="0 0 112 112" aria-hidden="true" focusable="false">
      <circle cx="56" cy="56" r="46" fill="none" stroke="currentColor" stroke-width="14" opacity=".12"/>
    </svg>
    <svg class="tilt__layer tilt__shape" style="--depth: -14; --inset: auto auto -24px -24px" width="96" height="96" viewBox="0 0 96 96" aria-hidden="true" focusable="false">
      <path d="M8 88a80 80 0 0 1 80-80" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".2"/>
    </svg>
  </div>
</figure>
```

The spring is overdamped, so the block glides without overshoot: it covers 98% of the way back within 1.2s of the pointer leaving, and the loop stops at about 2.4s. The tilt follows the pointer continuously, so it is exempt from the 100–300ms feedback rule and from "exits are quicker". The touch reveal starts leaning toward the top-right and settles on `--spring-tilt`, the same spring sampled into `linear()`, in 1.2s. These are Amperos's full values; the design reference record suggested halving them, and the full amplitude was kept because the content layer moves only 3px. Amperos's scroll parallax on the layers is skipped, because scroll position never drives this block.

An entrance on the same image composes with the tilt as long as it animates a different property. For example, the line-mask hero's `media-settle` animates `scale` while the tilt uses `translate`. Do not put `data-reveal` on the tilt block or its layers, because a finished reveal holds `translate: none` and would cancel the tilt.

### Image zoom (Editorial, from Nothing)

The photo pushes in 5% inside its frame, which clips it, over 500ms on `--ease-plain`, and leaves in 300ms.

```html
<a class="media-card" data-hover="zoom" href="/rooms/terrace">
  <div class="zoom-frame"><img src="/assets/source-terrace.jpg" alt="…" width="1200" height="800"></div>
  <h3>Terrace Room</h3>
</a>
```

Lassie zooms 2.5% in 150ms, which the other four design references avoid. Do not combine zoom with drift on the same image, because both set `scale`.

### Card lift and grow (lift: Editorial and Product; grow: Warm)

`data-hover="lift"`: a clickable card rises 4px. Cards that are only read do not move. The 250ms `--ease-plain` timing is Amperos's button transition, and the 4px distance is ours. The exit is 150ms.

`data-hover="grow"`: Family's tactile grow, `scale: 1.02` on Family's 100ms `ease` both ways, for Warm sites' clickable cards and secondary controls. The primary button changes colour only.

Put `lift` or `grow` on the card itself, never on an element that also carries `data-reveal`. A finished reveal animation holds its `translate` and would cancel the lift, so reveal the grid's section intro instead.

### Underline grow (any register, from Amperos)

A 1px line draws from the left under a link over 250ms (`--ease-plain`) and leaves in 150ms. Use it for links whose role is clear from where they sit, such as footer links, link lists and card titles. Links inside body text keep their normal underline. Quiet navigation keeps the delayed underline from recipe 7. The line is a single box, so use it only on links that fit on one line.

```html
<a data-hover="underline" href="/visit">Plan your visit</a>
```

### Arrow slide-in (Editorial, Product and Warm, from Amperos)

An arrow slides out of a fixed 18px slot after the label of a link or button, in 200ms `ease-out`, and leaves in 150ms. Amperos widens the slot from 0 to 18px; the slot is reserved here instead, so neighbouring links never shift. On touch, the arrow draws in once and stays visible.

```html
<a class="arrow-link" data-hover="arrow-in" href="/services">Services<span class="arrow-slot" aria-hidden="true">
  <svg width="12" height="12" viewBox="0 0 12 12"><path d="M1 6h9M6.5 2.5 10 6 6.5 9.5" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></span></a>
```

### Arrow nudge (Product and Editorial CTAs, from Stripe)

On CTAs whose arrow is always visible, the arrow gains a shaft and moves 3px in 300ms, and leaves in 150ms. Stripe moves its arrow 6px; that was scaled for a 10px icon. Touch has no nudge.

```html
<a class="button" data-hover="nudge" href="/contact">Book a table <svg class="arrow" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
  <path class="shaft" d="M0 5h7" stroke="currentColor" stroke-width="1.5"/><path class="head" d="M1 1l4 4-4 4" stroke="currentColor" stroke-width="1.5" fill="none"/></svg></a>
```

### Card brighten (Product, from Linear)

`data-hover="brighten"`: cards brighten by 3% in 160ms (`--ease-ui`) instead of lifting. Tines brightens image cards by 4% and story cards by 3%.

### Sibling dim (Quiet, Editorial and Product, from movin.design's hover-preview lists and Linear's dimming)

`data-hover-group` on a grid or list: hovering one child dims its siblings to .6 opacity in 200ms (`--ease-ui`), so the hovered card reads as lit rather than raised. This is the "depth comes from dimming" principle. Leaving restores them in 150ms after a 100ms hover-intent wait (Stripe's), so crossing a gap between cards never flickers. Use it on a grid or list of three or more items, on its direct parent only. Pairs well with brighten, lift and preview.

```html
<ul class="services" data-hover-group> <li>…</li> <li>…</li> <li>…</li> </ul>
```

### Spotlight (Product and Editorial dark surfaces, from movin.design's flashlight cursor)

`data-hover="spotlight"`: a soft radial light, 360px across, in the element's own text colour at 10%, sits under the pointer and fades in over 200ms. It follows the pointer 1:1, as direct manipulation does. Use it on dark surfaces only: the AI showcase inset (already marked up), dark inset cards, dark bento tiles. On light cards it is invisible. Tune with `--spot-size` and `--spot-strength` on the element if a check needs it. The element must not rely on its own `::before`.

### Invert (Editorial and Warm text cards, from movin.design's architecture-studio value cards)

`data-hover="invert"`: the card fills with ink from its lower edge (`clip-path` wipe) in 300ms `--ease-out-quart`, and its text turns to the page background colour; it drains in 200ms. Keyboard focus inverts at once. Use it on clickable cards that are mostly text, such as values, services or process steps. Everything inside must take `currentColor` (no fixed text colours inside the card), and the card's own `::before` stays free. Override `--invert-bg` and `--invert-ink` on the card for a brand-accent fill that passes contrast.

### Hover preview (Editorial and Product, from movin.design's portfolio lists)

`data-hover="preview"` on a list whose rows each hold a photo: while the pointer moves over a row, one floating card (280px wide, 4:3) shows that row's photo beside the cursor, flipping to the left near the right edge. It pops from .92 scale in 300ms (`--ease-out-quart`), leaves in 150ms, and follows the pointer on a stiffer spring than the tilt (stiffness 170, damping 26, mass 1: react-spring's default). Scrolling hides it. The row thumbnails stay visible at every size, so the photo is never only behind a hover, and touch shows just the rows. One preview list per site. Combine with `data-hover-group` on the same list.

```html
<ul class="rooms" data-hover="preview" data-hover-group>
  <li><a href="/rooms#terrace"><img src="/assets/source-2.jpg" alt="Terrace Room" width="96" height="72"> Terrace Room <span>€320</span></a></li>
</ul>
```

### Colour wake (Quiet, Editorial and Product, from movin.design's team silhouettes filling in)

`data-hover="wake"` on a portrait card, a logo, or an `<img>`: on fine pointers its images rest in greyscale and wake to full colour in 500ms (`--ease-calm`), fading back in 300ms. Touch visitors always see colour; under reduced motion the change is instant. Use it only on team or staff portraits and client or partner logo strips, never on product photos, the hero or a gallery, where colour is the point.

### Draw (any register, from movin.design's feature cards that animate on hover)

`data-hover="draw"` on a card holding a stroked inline-SVG icon: each `path`, `line`, `circle` or `polyline` that has `pathLength="1"` redraws from its start in 600ms (`--ease-out-cubic`), stepping 80ms per `--i`. The icon rests fully drawn; only the hover replays it. On touch it draws once on entry. Use it on icon cards (services, process steps, proof points); filled icons cannot draw. Like the image zoom, it is a 600ms decorative replay rather than control feedback.

```html
<a class="card" data-hover="lift draw" href="/services#tax">
  <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true"><path pathLength="1" d="M6 26V6h14l6 6v14z" fill="none" stroke="currentColor" stroke-width="1.5"/><path pathLength="1" style="--i:1" d="M11 16h10M11 21h7" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>
  <h3>Tax returns</h3>
</a>
```

---

## 9. Warm decoration pop (Warm, from Family)

Small decorative illustrations, such as inline SVG shapes around the hero, pop in once on load with a slight overshoot: 750ms `--spring-pop` from 40px below at .5 scale, 50ms apart by `--i`. Markup: class `deco` on each shape's inner `<g>`. Use this for decoration only, never for content or controls, and never with a looping idle drift.

Family pops from `scale(0)`. The recipe starts at .5, because nothing should appear from nothing.

A CSS `transform` replaces an SVG element's `transform` attribute. Position each shape with an attribute on an outer `<g>` and animate an inner `<g class="deco">`, or draw the shape at its final coordinates.

---

## 10. Signature moments

The user input's `motionVariant.signature` names this site's signature: `ambient` or `story` here, or `scene`, the motion-scenes WebGL hero. Put it in the hero or the first scroll, and name it on the score's hero line (the story goes on the stage line). It is the site's one signature; everything else stays calm. Each moment has a desktop version and a touch version, which plays from scroll or time, so nothing waits for a cursor. Under reduced motion each one shows its final state and nothing moves. The runtime animates only transform, opacity, clip-path and mask here.

Budget: one sticky story or one ambient loop (blobs or a shimmer word, not both) per site. No marquees, preloaders or intro curtains, because they delay first paint.

### Sticky scroll story (any register; a "how it works" or process section)

The panel sticks beside the steps (above them on phones) while the steps scroll past. Each step draws its accent marker as it reaches the middle of the screen, and the panel builds up by one layer per step: the first layer is always there, and each later layer fades and rises into place as its step arrives. Scroll-driven CSS does the work; browsers without it get a small observer that does the same per step. The section is about two viewports tall, and with reduced motion it collapses to a normal list beside a finished panel.

```html
<section class="story" data-story>
  <div class="section-intro" data-reveal="settle"><h2>How a visit works</h2></div>
  <ol class="story__steps">
    <li class="story__step"><h3>Book</h3><p>…</p></li>
    <li class="story__step"><h3>Visit</h3><p>…</p></li>
    <li class="story__step"><h3>Result</h3><p>…</p></li>
  </ol>
  <div class="story__panel">
    <img class="story__layer" src="/assets/source-room.jpg" alt="…" width="1200" height="900">
    <div class="story__layer story-card">…booking summary…</div>
    <div class="story__layer story-card">…result…</div>
  </div>
</section>
```

Write two to four steps, then the panel, in that order. Layers stack in one grid cell: the runtime puts the later ones, as `.story-card`s on the surface, in the first layer's lower corner, and clips the panel to about 40svh on a phone background. Each layer is real content from the site, never an empty frame.

### Ambient loop (Warm, Product; behind the hero)

Two or three soft blobs in the brand hue drift slowly behind the hero, over 22–34s, alternating, never in step. They pause while off-screen. Put the container first inside the hero section; the runtime positions it and isolates the hero.

```html
<section class="hero" data-hero="rise">
  <div data-ambient aria-hidden="true"><span></span><span></span><span></span></div>
  …
</section>
```

The blobs take `--ambient` (default `--accent`). On a dark hero, set `--ambient` to a lighter brand tint that still keeps the hero text above 4.5:1.

The quieter alternative is one shimmer word in the headline: a soft band of light passes across it every 6s. Use it on a single short phrase.

```html
<h1>Fresh bread, <span data-shimmer>every morning</span>.</h1>
```

### Handoff (every signature; no markup)

The signature flows into the next section instead of stopping at its section's edge. The host runtime does it from the signature's own markup, so write nothing for it and give it no motion inventory row: it is part of the signature's one moment. It runs from the moment the next section enters until the signature's section ends 40% down the screen, with Lenis on desktop and native scrolling on touch, in the theme and Customise accent.

- **WebGL scene:** the scene's lower part docks into the page background, then the scene pauses.
- **Ambient loop:** the blobs spill into the top of the next section and fade there; a next section with its own `data-surface` covers them. A shimmer word has no handoff.
- **Sticky story:** after the last step the panel lifts and shrinks slightly as it unpins, fading where it sits beside the steps.

The signature's section and the next must be sibling top-level sections. Under reduced motion there is no handoff: the section ends normally and nothing keeps animating.

## 11. Reference presets

Rebuilt from the Worksmith v1 reference without GSAP: each is one attribute on markup the site already writes, and the runtime drives it from an IntersectionObserver or the scroll position. Each preset used is one of the site's eight motion moments, so pick the two to four that serve the content. Content is visible before the runtime starts and stays visible if it never does. Under reduced motion no preset runs and everything sits in its final state.

### Split heading

`data-split` on a section heading: each word rises out of its own mask, line after line (1150ms `--ease-out-quart`, 90ms per line), once, as the heading enters. Inline markup inside it (`<em>`, a link) is kept. Do not nest it inside a `[data-reveal]` block, which would move it twice.

```html
<h2 data-split>Built line by line for the people of Acme</h2>
```

### Words lit by scroll (one statement per site)

`data-words` on the one statement that carries the key message, a sentence or two: its words start at 13% opacity and light up in reading order while it scrolls from 82% to 48% of the viewport, then stay lit. Touch scrolling drives it the same way.

```html
<p class="statement" data-words>We fix what others call unfixable, and we still answer the phone.</p>
```

### Scroll-scrubbed cards

`data-scrub-in` on each card of a grid below the first view: the card rises 70px and fades in step with the scroll while its top travels from 98% to 62% of the viewport, then stays. Cards in one grid arrive as a wave, each starting 4% of the viewport after the one before it (up to the sixth), and every card eases toward its scroll position (about 0.6s), with Lenis on desktop and native scroll on touch. Cards already in the first view are left alone. The wave is part of this moment.

```html
<ul class="services">
  <li class="card" data-scrub-in>…</li>
  <li class="card" data-scrub-in>…</li>
</ul>
```

### Spotlight and tilt cards (fine pointers only)

`data-spotlight`: a soft accent light (420px, 16% `--accent`) and a 1px accent rim follow the pointer across the card and fade in over 400ms. Unlike `data-hover="spotlight"` it reads on light surfaces too. The card's `::before` and `::after` belong to it.

`data-tilt`: a flat card leans up to 3.5° toward the pointer (perspective 900px, 450ms `--ease-out`) and settles on leave. The layered depth tilt stays for the voice card and hero media.

Touch screens and reduced motion get neither; the card sits still. Each is a card hover in the hover map, one per grid, and either may sit on a `data-scrub-in` card.

```html
<li class="card" data-scrub-in data-spotlight>…</li>
<li class="card" data-tilt>…</li>
```

### Count-up numbers

`data-count` on the number alone, written in full as its final text: when it enters the viewport it counts up from zero over 1.4s (ease-out cubic) and ends on exactly that text, holding its width so nothing shifts. Commas, decimals and any sign or unit around the number (`$`, `+`, `%`) are kept.

```html
<p class="stat"><span data-count>1,250</span>+ projects since 1998</p>
```

### Fanned plan row (one per site)

`data-cards="fan"` on a row of two to four plan or package cards, such as the `cards` component: the cards start stacked toward the middle, offset and turned 5° per card from the centre, and spread into their row as it scrolls from 95% to 42% of the viewport, then stay. Where the row wraps onto two lines (a phone, a narrow column) its cards scrub in as a wave instead. Put no `data-scrub-in` on its cards.

```html
<div data-component="cards" data-variant="grid" data-cards="fan"><article>…</article><article>…</article><article>…</article></div>
```

### Process steps (one per site)

`data-steps` on an `<ol>` of three to six steps: the host draws a marker beside each step and a line from each marker to the next. The line draws in step with the scroll, and each marker pops in with a small overshoot as the line reaches it. `data-steps="row"` lays the steps side by side from 768px, the line running across the top; below that they stack. Keep each step to a heading and a sentence. It stays drawn once drawn.

```html
<ol data-steps><li><h3>Send your list</h3><p>Email or call with sizes and grades.</p></li>…</ol>
```

### Closing wordmark (one per site)

`data-wordmark`, empty, on the footer or the closing contact section: the host appends the business name from the header's `.c-brand` (or the page title) as large as fits the width, on two balanced lines when the name is long, in the accent and heading face. It rises out of a mask as the page reaches its end. Screen readers skip it, and the footer still counts as one line.

```html
<footer data-component="footer" data-variant="bar" data-wordmark><p>Acme Steel · © 2026 · concept by Worksmith</p></footer>
```

### Hero exit (every hero; no markup)

As the hero scrolls out, the host drifts its `.c-head` up 80px and fades it, and slides the lines of a two- or three-phrase `h1` slightly apart sideways. It reverses on the way back up and runs beside the signature's handoff, which carries the scene or ambient loop on. It is part of the hero entrance: write nothing for it and give it no inventory row.
