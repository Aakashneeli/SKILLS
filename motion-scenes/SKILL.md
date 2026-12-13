---
name: motion-scenes
description: One runtime-owned WebGL hero scene per site, declared in markup: photo gallery, particle name, name morph, or a constellation or dot-grid field.
disable-model-invocation: true
---

# Motion scenes

When `motionVariant.signature` is `scene`, give the homepage hero one scene, declared in data attributes: the kind `motionVariant.scene` names (`morph`, `constellation` or `dotgrid`), or for `pick` the one that suits the business. It is the site's signature and its one loop: no `[data-ambient]` loop or sticky story beside it. The host runtime owns every canvas and shader; write none.

- `data-scene="gallery"`: 3–8 retained photos as child `<img>`s, curved in 3D and turned by scrolling.
- `data-scene="wordmark"`: one child holding the business name, formed from particles.
- `data-scene="morph"`: one child holding the business name, which morphs into shapes and back as the page scrolls. Optional `data-short`: a short form of a long name.
- `data-scene="constellation"` or `"dotgrid"`: an empty `aria-hidden` element, the hero's first child; a field behind the hero's text.
- `data-intensity` (0–1, default 0.5).

The runtime sizes and places every scene; write no CSS for it. A strong hero photo goes in `.c-media`. On that page only, link `/assets/runtime/scenes.css` and `/assets/runtime/scenes.js` (`defer`). The poster shows first and stays under reduced motion; the hero entrance still runs. Add a motion inventory row for `[data-scene]`. Markup: [RECIPES.md](RECIPES.md).
