# Motion scenes recipes

The runtime in `runtime/` is served at `/assets/runtime/scenes.css` and `/assets/runtime/scenes.js`. Morph, constellation and dot grid are raw WebGL. Gallery and wordmark also need three.js, which the host serves and the runtime loads by itself after first paint, only for those two scenes; never link it. The runtime draws the scene into a canvas it creates inside the scene element and fades it in over the poster once a frame is ready. As the hero scrolls out, the scene docks into the page background (motion-choreography RECIPES.md, Handoff), and it pauses then, off-screen and in background tabs, caps the pixel ratio at 1.5 on phones, draws lighter on low-end devices, and returns to the poster without WebGL, under reduced motion or after a lost context. The element reports `data-scene-state="poster"` or `"running"`; the engine's verification reads it.

Pick the scene from the business:

- **Gallery** suits businesses with several good photos of a menu, projects, rooms or a product range. The first three sit side by side as the poster.
- **Wordmark** suits a short, distinctive business name and a business without strong photos. The name stays real text: the poster, and what screen readers read.
- **Morph**, **constellation** and **dot grid** are assigned by `motionVariant.scene`. The morph's name, drawn in points, becomes one or two shapes (sphere, torus, cube) and returns to the name: on desktop while the visitor scrolls past its short pin, on touch every few seconds. The name stays real text, as for the wordmark. The constellation (drifting points linked by fine lines) and the dot grid (a perspective floor of dots in slow waves) fill the hero behind its text, which they dim around so it stays readable; the pointer nudges them on desktop and scrolling stirs them on touch.

There is no photo scene: a strong hero photo goes in the hero's `.c-media`, where the motion runtime gives it a slow zoom on scroll.

The runtime lays the hero out around its scene: at 60rem and wider a morph or wordmark sits in a column beside the hero's head (a `statement` hero's headline drops to display size and aligns left there), with the head held beside the morph's pinned stage; a field hero gets a near-full-screen height with its content centred over the field.

Link the runtime on the page that holds the scene, and nowhere else:

```html
<link rel="stylesheet" href="/assets/runtime/scenes.css">
<!-- at the end of <body> -->
<script src="/assets/runtime/scenes.js" defer></script>
```

## Gallery hero

Three to eight retained photos, each a direct child `<img>`; the runtime crops them to 4:3 cards.

```html
<section data-section="hero" data-compose="statement" data-hero="rise" id="top">
  <div class="c-head"><h1 class="rise">Rooms and suites by the backwaters</h1></div>
  <div class="c-media" data-scene="gallery" data-intensity="0.5">
    <img src="/assets/source-1.jpg" alt="Lake-view suite with a wooden deck" width="1600" height="1067">
    <img src="/assets/source-2.jpg" alt="Garden cottage at dusk" width="1600" height="1067">
    <img src="/assets/source-3.jpg" alt="Breakfast on the terrace" width="1600" height="1067">
    <img src="/assets/source-4.jpg" alt="Houseboat moored at the jetty" width="1600" height="1067">
  </div>
</section>
```

## Wordmark hero

The runtime sets the name in the heading face and the accent, at a size that fits, and samples it as drawn; write no CSS for it.

```html
<section data-section="hero" data-compose="split" data-hero="rise" id="top">
  <div class="c-head"><h1 class="rise">Single-origin coffee, roasted every morning</h1></div>
  <div class="c-media" data-scene="wordmark" data-intensity="0.6"><p>Kochi Roasters</p></div>
</section>
```

## Morph hero

The name child is the poster, centred on a stage the runtime sizes (`--morph-stage`, `min(70svh, 38rem)` beside the head, `min(52svh, 26rem)` below it on narrow screens; on desktop the scene adds a short scroll track). The runtime styles the name in the heading face and the accent, and a long name may wrap to two lines; write no CSS for it. For a name over about 30 characters, give `data-short` a short form (its initials or one word) for screens too narrow for two readable lines; without it the runtime uses the initials. A name in a script the fonts cannot draw falls back the same way, or to the shapes alone.

```html
<section data-section="hero" data-compose="statement" data-hero="rise" id="top">
  <div class="c-head">
    <h1 class="rise">Single-origin coffee, roasted every morning</h1>
    <p class="lead rise">From our Kochi roastery to your door.</p>
  </div>
  <div data-scene="morph" data-short="KR" data-intensity="0.6"><p>Kochi Roasters</p></div>
</section>
```

## Field hero

The constellation or dot grid is an empty element, the hero's first child; the runtime stretches it behind the whole hero. Any composition works; keep the hero's own media and actions.

```html
<section data-section="hero" data-compose="statement" data-hero="rise" id="top">
  <div data-scene="dotgrid" data-intensity="0.5" aria-hidden="true"></div>
  <div class="c-head">
    <h1 class="rise">Steel tube for every build</h1>
    <p class="lead rise">Cut to length and delivered across the state.</p>
  </div>
</section>
```

## Check

- One `[data-scene]` element on the whole site, on the homepage hero.
- The page links both runtime files, and the site has no script or CSS rule of its own.
- A gallery's children are retained source `<img>`s; a field scene has no children.
- A wordmark's or morph's child holds only the business name, never the page's only `<h1>`.
- A morph scene sets no height, overflow or position of its own; the runtime pins its stage.
