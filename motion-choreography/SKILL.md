---
name: motion-choreography
description: Page-level motion for marketing websites, reverse-engineered from Apple, Linear, Nothing, Family, Emil Kowalski, Stripe, Mercury, Aman, By-Kin and movin.design's landing-page collection. Choose a motion register for the business, score the page, and mark up hero entrances, scroll stages, section reveals, media, asset hovers, signature moments and header behaviour for the host runtime, which owns all motion code.
disable-model-invocation: true
---

# Motion choreography

This skill decides **where motion lives on a page and how it is paced**. The host runtime (`/assets/runtime/motion.css` and `motion.js`, plus the component library's own menus, tabs and gallery) owns every animation; the site chooses recipes by writing their markup. The values were measured on the reference sites in October 2026.

The lesson that runs through every reference is **restraint**. Each spends its motion budget on one signature moment, repeats a single reveal everywhere so that it reads as part of the brand, and keeps controls fast. Aman's photography carries its motion; Family spends its playfulness once, in the first viewport. A page that moves everywhere reads as a template; one that moves in one deliberate place reads as designed.

## Step 1: choose the register

Choose one register from the business, its audience and its source material, and name it in `design-brief.md` with a one-line reason. The register fixes the tempo, the curves and which recipes are eligible. Do not mix registers.

Then take the options the engine picked for this lead: the user input's `motionVariant` gives `hero`, `reveal` and `cards` as `a` or `b` (the rows below and the hover map's card options) and `signature`, the signature moment from RECIPES.md section 10, or `scene`, the motion-scenes WebGL hero. Prospects in one industry share a register, so these picks are what keep their sites from reading as one template. Use them unless the business plainly suits the other option, and then say why in the brief. Make the signature, the one thing a visitor remembers, specific to this business: its own photograph, wordmark, process or words, never a generic shape.

| | **Quiet** | **Editorial** | **Product** | **Warm** |
|---|---|---|---|---|
| Fits | hotels, spas, wellness, law, wealth, premium clinics, architecture | fine dining, interiors, studios, boutiques, galleries, real estate | SaaS, fintech, tech and B2B services, agencies, clinics with online booking | cafés, bakeries, family services, kids, pets, fitness, consumer retail |
| Reference | Aman, Nothing | By-Kin, Apple | Linear, Stripe, Mercury | Family |
| Hero entrance, option a | quiet resolve: the page arrives finished, hero media resolves | line mask, then media settles | blur-rise, then the product frame lands second | word flip-up, then sub and CTAs rise |
| Hero entrance, option b | mat: the hero photo's mat opens | line wipe, then media settles | scale-rise, then the product frame lands second | word pop |
| Scroll stage | inset expand (optional) | inset expand (optional) | tray reveal when there is a real product image | none |
| Section reveal, option a | resolve | summon | settle | settle |
| Section reveal, option b | veil | cut | stagger | bloom |
| Media | resolve on load, linear dissolve galleries, no hover zoom | resolve, image zoom on photo cards, hover preview, invert | mask wipe, card brighten, spotlight, hover preview | resolve, card grow |
| Chrome | header compaction, delayed underline, underline grow | header compaction, arrow nudge, arrow slide-in, underline grow | arrow nudge, arrow slide-in, underline grow | Family's grow on interactive cards and secondary controls, arrow slide-in, underline grow |
| Depth tilt | the AI showcase voice card, plus optionally one home hero media block | same | same | same |
| Card hovers | sibling dim, colour wake, draw | sibling dim, colour wake, draw | sibling dim, colour wake, draw | draw |
| Chrome tempo | 300–500ms, calm curves, no overshoot | 300–600ms | 100–300ms | 100ms; overshoot only on decoration |

The runtime applies the register's tempo to page chrome: header, navigation underlines and galleries. The asset hovers keep their measured timings in every register. RECIPES.md's hover map says which hover goes on which kind of section in each register.

## Step 2: write the page score

Before writing markup, write the score into `design-brief.md` as five lines: hero, stage, reveal, media, chrome. Each line names its recipe from [RECIPES.md](RECIPES.md), or says "none" with the reason. The Warm decoration pop belongs on the hero line. The media line names the depth tilt's targets and the card hovers from the hover map, and the chrome line names the link hovers. A line may be "none" when the page has nothing for it, for example no photographs for media. The score must respect this budget:

- **One hero moment per page.** Everything in the hero, text and media, has settled within 2.0s of first paint.
- **At most eight motion moments per site**, which the engine counts: the hero entrance, the reveal, the signature and the AI showcase, plus up to four of section 11's presets (among them `data-cards="fan"` for a plan row, `data-steps` for a process list, `data-wordmark` on the footer), a stage, media effects and card hovers. Link and button hovers do not count.
- **One signature moment per site**, in the hero or first scroll. No marquees, preloaders or intro curtains.
- **At most one scroll stage, on the home or landing page only, and only with a real hero object.** That means a product screenshot or a strong original or generated photograph. Never build a stage around an empty frame or a placeholder.
- **One section-reveal recipe for the whole site.** Apply it to section intros (eyebrow, heading, lead) and to media blocks. Body copy, lists, forms, navigation and the footer appear without a reveal. A reveal, including its stagger, finishes within 1.2s of its trigger.
- **Text moves only on load (the hero) or once on entry (a reveal).** Scroll drives text only in the one `data-words` statement and the story panel.
- **At most two depth tilts per site.** The AI showcase's voice card always tilts; the score may add one home hero media block with a real photo or product frame. Every other asset gets the cheaper hovers from the hover map.
- **One card hover per grid, two hovers per element at most, one preview list per site.** Hovers follow the hover map, so the same kind of element behaves the same way on every page.

## Step 3: build from the recipes

Every recipe's CSS and JavaScript already exists in host files that every site links. **The site writes no CSS rules and no JavaScript**, only markup and tokens; the engine fails anything else. Open [RECIPES.md](RECIPES.md) and write the markup each recipe in the score names: its classes and `data-*` attributes on the hero, sections, cards and links. The runtime reads the site's tokens (`--bg`, `--ink`, `--accent`, the radii and `--header-h`), so the brand stylesheet's tokens are all it needs. The exact runtime source is at `/workspace/inputs/skills/motion-choreography/runtime/` when a check names a selector.

## Step 4: what the runtime guarantees

These rules keep motion readable for every visitor. The runtime keeps them; the markup must not work against them.

1. **The authored state is the final state.** With JavaScript off, with reduced motion, or without CSS scroll-timeline support, every element sits in its final position at full opacity. A failsafe reveals everything if the observer never starts, and content inside a reveal shows the moment it receives keyboard focus.
2. **Reduced motion means no page choreography.** Hero entrances, stages, reveals, presets, scenes and media effects do not run, and stage sections collapse to normal height. The setting is read live and never stored.
3. **The runtime owns scrolling.** It runs Lenis on fine pointers and focuses in-page anchor targets; touch and reduced motion stay native. Add no smooth-scroll library, and no pinning beyond one stage and one story.
4. **Only the ambient loop or the scene loops**, once per site, paused off-screen. No marquees or autoplaying carousels; galleries advance only when the visitor asks.
5. **The stage's start state is presentable.** The engine's full-page screenshots are taken at scroll position 0 after a scroll pass, so a stage needs a real hero object, never an empty frame.

## The motion inventory

The engine requires a `## Motion inventory` table in `design-brief.md`, with `Page` and `Selector` columns, covering every implemented animation. Every selector must match an element on its page. Give each asset hover its own row, because each has two triggers:

- **Depth tilt:** each block's selector, for example `.ai-voice-tilt`. Trigger: fine-pointer move over the block. Values: perspective, rotation, layer depths and spring from RECIPES.md. Exit: settles back on pointer leave. Touch: settles once from the top-right lean over 1200ms `--spring-tilt`. Reduced motion: none.
- **Image zoom, card lift, grow, draw:** the card selector, for example `.media-card`. Give the hover values with their enter and exit durations, then the touch settle or draw-in. Reduced motion: none.
- **Underline grow, arrow slide-in, arrow nudge:** one row per link group, for example `.site-footer a[data-hover]`. Give the hover values, the exit and the touch draw-in. Reduced motion: an instant opacity change, no transform.
- **Signature moments and presets:** the root (`[data-story]`, `[data-ambient]`, `[data-split]`…), its desktop trigger and its touch version. Reduced motion: final state, nothing moves.
- **Card brighten, spotlight, invert, colour wake, sibling dim, hover preview:** the element or group selector, the values and durations from RECIPES.md. Touch: none. Reduced motion: instant colour or opacity change; spotlight and preview off.

## Step 5: self-check before returning files

The work is complete when every line below is true. Fix any that is not.

- [ ] `design-brief.md` names the register, gives its reason, records the `motionVariant` options used (or why one was switched), and contains the five-line page score.
- [ ] The page links `/assets/runtime/motion.css` and loads `/assets/runtime/motion.js` deferred, as COMPONENTS.md shows. The site has no script, no CSS rule and no style attribute beyond custom properties.
- [ ] The score names `motionVariant.signature` (or why another fits). At most eight moments and one loop; no scroll hijacking.
- [ ] The whole site uses one reveal recipe. Reveals finish within 1.2s of their trigger, the hero within 2.0s of first paint.
- [ ] Any stage has a real hero object and a composed start state.
- [ ] Hovers follow the hover map: one card hover per grid, at most two per element, one preview list per site, wake only on portraits and logos, spotlight only on dark surfaces, and every `draw` icon path has `pathLength="1"`.
- [ ] At most two elements have `data-hover` containing `tilt` (the voice card and optionally one home hero media block), each with 2–4 layers.
- [ ] The motion inventory in `design-brief.md` lists each recipe, including every asset hover, with its trigger, values, touch behaviour and reduced-motion behaviour.
