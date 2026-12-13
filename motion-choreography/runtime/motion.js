// Motion choreography runtime, served at /assets/runtime/motion.js. Load it with
// <script src="/assets/runtime/motion.js" defer>. The page's <head> sets html.motion
// first (RECIPES.md, base layer); everything here reads markup only.
(() => {
  const root = document.documentElement;
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (n, lo = -1, hi = 1) => Math.max(lo, Math.min(hi, n));

  // Base layer: one-time reveals, touch reveals for asset hovers, media resolve.
  if (root.classList.contains('motion')) {
    const reveal = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        reveal.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -12% 0px' });
    document.querySelectorAll('[data-reveal], [data-wipe]').forEach((el) => {
      [...el.children].forEach((child, i) => child.style.setProperty('--i', String(Math.min(i, 3))));
      reveal.observe(el);
    });
    document.querySelectorAll('[data-hover]').forEach((el) => reveal.observe(el));
    document.querySelectorAll('[data-resolve]').forEach((media) => {
      const done = () => media.classList.add('is-loaded');
      if (media.tagName !== 'IMG') requestAnimationFrame(done);
      else if (media.complete) done();
      else { media.addEventListener('load', done, { once: true }); media.addEventListener('error', done, { once: true }); }
    });
    root.classList.add('motion-ready');
  }

  // Smooth scrolling (the reference's Lenis: 1.15s, expo ease) on a fine pointer only. Touch and
  // reduced motion keep native scroll, and a change to either takes effect without a reload.
  // The host's build loads only when first needed; if it fails, scroll stays native for the
  // rest of the visit.
  let lenis = null, lenisLoad = null;
  const smooth = () => fine.matches && !reduce.matches;
  // Wheel inside a dialog or a scrollable box scrolls that box natively.
  const nested = (node) => node !== document.body && (node.matches('dialog, [aria-modal="true"]') ||
    (node.scrollHeight > node.clientHeight && /auto|scroll/.test(getComputedStyle(node).overflowY)));
  const syncSmooth = () => {
    if (!smooth()) { lenis?.destroy(); lenis = null; return; }
    lenisLoad ||= new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = '/assets/runtime/lenis.js';
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
    lenisLoad.then(() => {
      if (lenis || !smooth() || !window.Lenis) return;
      lenis = new window.Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)), autoRaf: true, prevent: nested });
    }, () => {});
  };
  fine.addEventListener('change', syncSmooth);
  reduce.addEventListener('change', syncSmooth);
  syncSmooth();
  // In-page anchors (href="#id"): Lenis eases to the section where it runs, the browser
  // smooths the jump on touch and makes it instant under reduced motion, and either way
  // keyboard focus moves to the section.
  document.addEventListener('click', (event) => {
    const link = event.target.closest?.('a[href^="#"]');
    if (!link || (link.target && link.target !== '_self') || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const hash = link.getAttribute('href');
    let target = null;
    try { target = document.getElementById(decodeURIComponent(hash.slice(1))); } catch {}
    if (!target) return;
    event.preventDefault();
    if (lenis) lenis.scrollTo(target, { offset: -(parseFloat(getComputedStyle(target).scrollMarginTop) || 0) });
    else target.scrollIntoView({ behavior: reduce.matches ? 'instant' : 'smooth' });
    if (location.hash !== hash) try { history.pushState(null, '', hash); } catch {}
    if (!target.matches('a[href], button, input, select, textarea, summary, [tabindex]')) {
      target.setAttribute('tabindex', '-1');
      target.dataset.anchorFocus = '';
    }
    target.focus({ preventScroll: true });
  });

  // Header compaction (Aman) or hide-on-scroll (Nothing).
  const header = document.querySelector('[data-header]');
  if (header?.dataset.header === 'compact') {
    let compact = false;
    const update = () => {
      const y = scrollY;
      if (!compact && y > 100) { compact = true; document.body.classList.add('is-compact'); }
      else if (compact && y < 50) { compact = false; document.body.classList.remove('is-compact'); }
    };
    addEventListener('scroll', update, { passive: true });
    update();
  } else if (header?.dataset.header === 'hide') {
    let last = scrollY;
    addEventListener('scroll', () => {
      const y = scrollY, delta = y - last;
      if (Math.abs(delta) > 4) { header.classList.toggle('is-hidden', delta > 0 && y > 120 && !header.matches(':focus-within')); last = y; }
    }, { passive: true });
    header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
  }

  // Dissolve gallery (Aman): advances only on request; keyboard swaps instantly.
  document.querySelectorAll('.dissolve').forEach((gallery) => {
    const images = [...gallery.querySelectorAll(':scope > img')];
    let current = Math.max(0, images.findIndex((img) => img.classList.contains('is-active')));
    images[current]?.classList.add('is-active');
    gallery.addEventListener('click', (event) => {
      const button = event.target.closest('[data-step]');
      if (!button || !images.length) return;
      gallery.classList.toggle('instant', event.detail === 0);
      images[current].classList.remove('is-active');
      current = (current + Number(button.dataset.step) + images.length) % images.length;
      images[current].classList.add('is-active');
    });
  });

  // A small hand-written spring for pointer-driven hovers. It stops at rest, so nothing loops.
  const spring = ({ stiffness, damping, mass }, apply) => {
    const pos = { x: 0, y: 0 }, vel = { x: 0, y: 0 }, goal = { x: 0, y: 0 };
    let frame = 0, last = 0;
    const step = (now) => {
      const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
      last = now;
      let moving = false;
      for (const axis of ['x', 'y']) {
        vel[axis] += ((-stiffness * (pos[axis] - goal[axis]) - damping * vel[axis]) / mass) * dt;
        pos[axis] += vel[axis] * dt;
        if (Math.abs(vel[axis]) > 1e-3 || Math.abs(pos[axis] - goal[axis]) > 1e-3) moving = true;
      }
      if (!moving) { pos.x = goal.x; pos.y = goal.y; vel.x = vel.y = 0; }
      apply(pos.x, pos.y);
      frame = moving ? requestAnimationFrame(step) : 0;
    };
    return {
      aim(x, y) { goal.x = x; goal.y = y; if (!frame) { last = 0; frame = requestAnimationFrame(step); } },
      jump(x, y) { cancelAnimationFrame(frame); frame = 0; pos.x = goal.x = x; pos.y = goal.y = y; vel.x = vel.y = 0; apply(x, y); },
    };
  };
  const pointerHover = (event) => event.pointerType !== 'touch' && fine.matches && !reduce.matches;

  // Depth tilt (Amperos): stiffness 65, damping 22, mass 0.9.
  document.querySelectorAll('[data-hover~="tilt"]').forEach((block) => {
    const tilt = spring({ stiffness: 65, damping: 22, mass: 0.9 }, (x, y) => {
      block.style.setProperty('--tilt-x', x.toFixed(4));
      block.style.setProperty('--tilt-y', y.toFixed(4));
    });
    block.addEventListener('pointermove', (event) => {
      if (!pointerHover(event)) return;
      const box = block.getBoundingClientRect();
      tilt.aim(clamp(((event.clientX - box.left) / box.width) * 2 - 1), clamp(((event.clientY - box.top) / box.height) * 2 - 1));
    });
    block.addEventListener('pointerleave', (event) => { if (event.pointerType !== 'touch') tilt.aim(0, 0); });
  });

  // Spotlight: the light sits under the pointer 1:1, as direct manipulation does.
  let spotFrame = 0, spotEvent = null;
  document.addEventListener('pointermove', (event) => {
    if (!pointerHover(event)) return;
    spotEvent = event;
    spotFrame ||= requestAnimationFrame(() => {
      spotFrame = 0;
      const card = spotEvent.target.closest?.('[data-hover~="spotlight"], [data-spotlight]');
      if (!card) return;
      const box = card.getBoundingClientRect(), [x, y] = card.matches('[data-spotlight]') ? ['--mx', '--my'] : ['--spot-x', '--spot-y'];
      card.style.setProperty(x, `${Math.round(spotEvent.clientX - box.left)}px`);
      card.style.setProperty(y, `${Math.round(spotEvent.clientY - box.top)}px`);
    });
  }, { passive: true });

  // Tilt cards: a flat card leans up to 3.5deg toward a fine pointer and settles on leave.
  document.querySelectorAll('[data-tilt]').forEach((card) => {
    let frame = 0, last = null;
    card.addEventListener('pointermove', (event) => {
      if (!pointerHover(event)) return;
      last = event;
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        const box = card.getBoundingClientRect();
        card.style.setProperty('--ry', `${(((last.clientX - box.left) / box.width - 0.5) * 7).toFixed(2)}deg`);
        card.style.setProperty('--rx', `${((0.5 - (last.clientY - box.top) / box.height) * 7).toFixed(2)}deg`);
      });
    });
    card.addEventListener('pointerleave', () => { cancelAnimationFrame(frame); frame = 0; card.style.removeProperty('--rx'); card.style.removeProperty('--ry'); });
  });

  // Hover preview: one floating card follows the pointer beside a list whose rows hold an image.
  const lists = document.querySelectorAll('[data-hover~="preview"]');
  if (lists.length) {
    const card = document.createElement('figure');
    card.className = 'hover-preview';
    card.setAttribute('aria-hidden', 'true');
    const image = document.createElement('img');
    image.alt = '';
    card.append(image);
    document.body.append(card);
    const width = () => card.offsetWidth || 280;
    const follow = spring({ stiffness: 170, damping: 26, mass: 1 }, (x, y) => { card.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`; });
    const place = (event) => {
      const gap = 24, w = width(), h = card.offsetHeight || w * 0.75;
      const x = event.clientX + gap + w > innerWidth ? event.clientX - gap - w : event.clientX + gap;
      return [clamp(x, 8, innerWidth - w - 8), clamp(event.clientY - h / 2, 8, innerHeight - h - 8)];
    };
    let shown = null;
    const hide = () => { shown = null; card.classList.remove('is-on'); };
    lists.forEach((list) => {
      list.addEventListener('pointermove', (event) => {
        if (!pointerHover(event)) return;
        const row = [...list.children].find((child) => child.contains(event.target));
        const thumb = row?.querySelector('img');
        if (!thumb) { hide(); return; }
        const [x, y] = place(event);
        if (shown !== row) {
          if (!shown) follow.jump(x, y);
          image.src = thumb.currentSrc || thumb.src;
          shown = row;
          card.classList.add('is-on');
        }
        follow.aim(x, y);
      });
      list.addEventListener('pointerleave', hide);
    });
    addEventListener('scroll', hide, { passive: true });
  }

  // Closing wordmark: data-wordmark on the footer or closing section shows the page's own name,
  // the header's brand or else the title, as large as fits its width on one line, or two
  // balanced lines when one would be small. It is decoration, so screen readers skip it.
  const brandName = (document.querySelector('header .c-brand')?.textContent || document.title.split(/\s+[|·–—-]\s+/)[0] || '').replace(/\s+/g, ' ').trim();
  const wordmarks = brandName ? [...document.querySelectorAll('[data-wordmark]')].map((host) => {
    const mark = document.createElement('div'), text = document.createElement('span');
    mark.className = 'wordmark';
    mark.setAttribute('aria-hidden', 'true');
    mark.append(text);
    host.append(mark);
    return { mark, text };
  }) : [];
  const fit = () => wordmarks.forEach(({ mark, text }) => {
    text.style.fontSize = '100px';
    const wide = (line) => { text.textContent = line; return text.offsetWidth || 1; };
    const room = mark.clientWidth, words = brandName.split(' ');
    let lines = [brandName], longest = wide(brandName);
    if (room / longest * 100 < room * 0.08) for (let i = 1; i < words.length; i++) {
      const pair = [words.slice(0, i).join(' '), words.slice(i).join(' ')], w = Math.max(...pair.map(wide));
      if (w < longest) { lines = pair; longest = w; }
    }
    text.textContent = lines.join('\n');
    text.style.fontSize = `${Math.min(room / longest * 98, room * 0.25, innerHeight * 0.4).toFixed(1)}px`;
  });
  if (wordmarks.length) {
    fit();
    document.fonts?.ready.then(fit);
    addEventListener('resize', fit);
  }

  // Signature moments (RECIPES.md section 10) and the reference presets run only under html.motion.
  if (!root.classList.contains('motion')) return;
  // Sticky story without scroll-driven CSS: the step crossing the middle builds the panel up to it.
  if (!CSS.supports('animation-timeline: view()')) document.querySelectorAll('[data-story]').forEach((story) => {
    const steps = [...story.querySelectorAll('.story__step')], layers = [...story.querySelectorAll('.story__layer')];
    const middle = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const at = steps.indexOf(entry.target);
        for (const list of [steps, layers]) list.forEach((el, i) => el.classList.toggle('is-on', i <= at));
      }
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach((step) => middle.observe(step));
  });
  // The ambient loop pauses while it is off-screen.
  const ambient = new IntersectionObserver((entries) => {
    for (const entry of entries) entry.target.classList.toggle('is-paused', !entry.isIntersecting);
  });
  document.querySelectorAll('[data-ambient], [data-shimmer]').forEach((el) => ambient.observe(el));
  // Handoff: the signature's section flows into the next. --handoff runs 0 to 1 on both as its
  // foot rises from the viewport's foot to 40% down; data-handoff-done then pauses a scene.
  const [kind, signature] = [
    ['scene', [...document.querySelectorAll('[data-scene]')].find((el) => el.getClientRects().length)],
    ['story', document.querySelector('[data-story]')],
    ['ambient', document.querySelector('[data-ambient]')],
  ].find(([, el]) => el) || [];
  const source = signature?.closest('section, [data-section]'), next = source?.nextElementSibling;
  if (next?.matches('section, [data-section]')) {
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!source.dataset.handoff) return;
      // Rounded once, so CSS and the done flag agree at Lenis's sub-pixel positions.
      const p = Math.round(clamp((innerHeight - source.getBoundingClientRect().bottom) / (innerHeight * 0.6), 0, 1) * 1000) / 1000;
      for (const el of [source, next]) el.style.setProperty('--handoff', String(p));
      if (source.hasAttribute('data-handoff-done') !== (p >= 1)) source.toggleAttribute('data-handoff-done', p >= 1);
    };
    const sync = () => {
      for (const el of [source, next]) el.style.removeProperty('--handoff');
      delete source.dataset.handoff;
      delete next.dataset.handoffTo;
      source.removeAttribute('data-handoff-done');
      if (reduce.matches) return;
      source.dataset.handoff = next.dataset.handoffTo = kind;
      update();
    };
    const queue = () => { frame ||= requestAnimationFrame(update); };
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    reduce.addEventListener('change', sync);
    sync();
  }

  // Reference presets (RECIPES.md section 11). An element gets its start state only once this
  // script has taken it over, so an error anywhere before leaves it visible and in place.
  const splitWords = (el, make) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [], words = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) node.replaceWith(...node.textContent.split(/(\s+)/).filter(Boolean).map((part, i, parts) => {
      // Text glued to markup (the comma in "<em>Acme</em>,") stays text: no new line breaks.
      const glued = (i === 0 && node.previousSibling) || (i === parts.length - 1 && node.nextSibling);
      if (/^\s+$/.test(part) || glued) return part;
      const word = make(part);
      words.push(word);
      return word;
    }));
    return words;
  };
  // Split heading: each word rises out of its own mask; words on one line share its delay.
  const splitIn = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      let line = -1, top = -Infinity;
      for (const mask of entry.target.querySelectorAll('.split-mask')) {
        const y = mask.getBoundingClientRect().top;
        if (y > top + 2) { line++; top = y; }
        mask.style.setProperty('--line', String(Math.min(line, 5)));
      }
      entry.target.classList.add('is-in');
      splitIn.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('[data-split]').forEach((heading) => {
    // One accessible name, so screen readers do not read word by word.
    if (!heading.querySelector('a, button')) heading.setAttribute('aria-label', heading.textContent.replace(/\s+/g, ' ').trim());
    splitWords(heading, (text) => {
      const mask = document.createElement('span'), word = document.createElement('span');
      mask.className = 'split-mask';
      word.textContent = text;
      mask.append(word);
      return mask;
    });
    heading.classList.add('is-split');
    splitIn.observe(heading);
  });
  // Scroll-driven presets. Both only move forward: once lit or entered they stay, even when
  // the visitor scrolls back up or jumps past them through an anchor.
  const statements = [...document.querySelectorAll('[data-words]')].map((el) => {
    const words = splitWords(el, (text) => { const word = document.createElement('span'); word.className = 'word'; word.textContent = text; return word; });
    words.forEach((word, i) => word.style.setProperty('--i', String(i)));
    el.style.setProperty('--n', String(words.length));
    el.classList.add('is-lit');
    return { el, p: 0 };
  });
  // Scrubbed cards (data-scrub-in, and a fan row's cards once the row wraps) arrive as a wave:
  // within one grid each starts 4% of the viewport after the scrubbed card before it. A fan row (data-cards="fan")
  // spreads from a stack. Both ease toward their scroll position (the reference's scrub lag), so
  // touch settles as Lenis does on desktop; `shown` follows `goal`, which only falls.
  const cards = [], fans = [], scrubbed = new WeakMap();
  const enter = (el) => {
    // Its place in the grid among earlier scrubbed siblings, entered or not.
    let lead = 0;
    for (let s = el.previousElementSibling; s; s = s.previousElementSibling) if (scrubbed.has(s)) lead++;
    scrubbed.set(el, true);
    if (el.getBoundingClientRect().top < innerHeight) el.classList.add('is-in');
    else { cards.push({ el, goal: 1, shown: 1, lead: Math.min(lead, 5) }); el.style.setProperty('--enter', '1'); }
  };
  const sameRow = (a, b) => Math.abs(a.offsetTop - b.offsetTop) <= 2;
  const wraps = (row) => [...row.children].some((card) => !sameRow(card, row.firstElementChild));
  document.querySelectorAll('[data-cards="fan"]').forEach((row) => {
    const kids = [...row.children];
    if (row.getBoundingClientRect().top < innerHeight || kids.length < 2) return;
    if (wraps(row)) { kids.forEach(enter); return; }
    const mid = (kids.length - 1) / 2;
    kids.forEach((card, i) => { card.style.setProperty('--fan-i', String(i - mid)); card.style.setProperty('--fan-a', String(Math.abs(i - mid))); });
    row.classList.add('is-fan');
    row.style.setProperty('--fan', '1');
    fans.push({ el: row, goal: 1, shown: 1 });
  });
  document.querySelectorAll('[data-scrub-in]').forEach((el) => { if (!el.closest('.is-fan')) enter(el); });
  // Process steps: a line draws through them and each marker pops in as it arrives. --t counts
  // steps reached (-1 before the first), from a tip 62% down a vertical list or across a row.
  const steps = [...document.querySelectorAll('[data-steps]')].map((el) => {
    const items = [...el.children];
    items.forEach((item, i) => item.style.setProperty('--i', String(i)));
    el.classList.add('is-steps');
    return { el, items, t: -1 };
  });
  const reach = ({ el, items }) => {
    const n = items.length - 1, row = n > 0 && sameRow(items[0], items[1]);
    if (row) {
      const r = (innerHeight * 0.8 - el.getBoundingClientRect().top) / (innerHeight * 0.45);
      return r < 0 ? -1 : Math.min(r, 1) * n;
    }
    const tip = innerHeight * 0.62, tops = items.map((item) => item.getBoundingClientRect().top);
    if (tip < tops[0]) return -1;
    const k = tops.findLastIndex((top) => top <= tip);
    return k >= n ? n : k + (tip - tops[k]) / (tops[k + 1] - tops[k]);
  };
  // Hero exit: as the hero scrolls out its head drifts up and fades and the lines of its display
  // heading slide apart; it reverses on the way back. The hero's signature carries on through
  // the handoff, so only the head moves.
  const hero = document.querySelector('[data-hero]');
  if (hero) {
    hero.querySelectorAll('h1 > .rise, h1 .line, h1 .flip-line').forEach((line, i, lines) => {
      if (lines.length > 1) line.style.setProperty('--exit-x', String([-70, 60, -40][i % 3]));
    });
    hero.toggleAttribute('data-hero-exit', true);
  }
  const marks = [...document.querySelectorAll('.wordmark')];
  let scrubFrame = 0, easeFrame = 0, last = 0;
  // Eases each card and fan toward its goal; it stops once all have settled, so nothing loops.
  const ease = (now) => {
    const k = last ? 1 - Math.exp(-Math.min(now - last, 64) / 160) : 0.1;
    last = now;
    let moving = false;
    for (const item of [...cards, ...fans]) {
      if (!item.shown) continue;
      item.shown += (item.goal - item.shown) * k;
      if (item.shown - item.goal < 0.002) item.shown = item.goal;
      else moving = true;
      if (item.el.classList.contains('is-fan')) item.el.style.setProperty('--fan', (item.shown ** 2).toFixed(4));
      else item.el.style.setProperty('--enter', item.shown.toFixed(3));
      if (!item.shown) item.el.classList.add('is-in');
    }
    easeFrame = moving ? requestAnimationFrame(ease) : 0;
    if (!moving) last = 0;
  };
  const scrub = () => {
    scrubFrame = 0;
    const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    for (const item of statements) {
      if (item.p >= 1) continue;
      const box = item.el.getBoundingClientRect();
      item.p = end ? 1 : Math.max(item.p, clamp((innerHeight * 0.82 - box.top) / (innerHeight * 0.34 + box.height), 0, 1));
      item.el.style.setProperty('--p', item.p.toFixed(3));
    }
    let eased = false;
    for (const item of cards) {
      if (!item.goal) continue;
      const top = item.el.getBoundingClientRect().top - item.shown * 70;
      item.goal = end ? 0 : Math.min(item.goal, 1 - clamp((innerHeight * (0.98 - item.lead * 0.04) - top) / (innerHeight * 0.36), 0, 1));
      eased = true;
    }
    for (const item of fans) {
      if (!item.goal) continue;
      item.goal = end ? 0 : Math.min(item.goal, 1 - clamp((innerHeight * 0.95 - item.el.getBoundingClientRect().top) / (innerHeight * 0.53), 0, 1));
      eased = true;
    }
    if (eased) easeFrame ||= requestAnimationFrame(ease);
    for (const item of steps) {
      const t = end ? item.items.length - 1 : Math.max(item.t, reach(item));
      if (t === item.t) continue;
      item.t = t;
      item.el.style.setProperty('--t', t.toFixed(3));
      item.items.forEach((step, i) => step.classList.toggle('is-lit', i <= t + 0.001));
    }
    // A head that holds beside a pinned scene (sticky) exits from the hero's foot, once the pin ends.
    if (hero) {
      const box = hero.getBoundingClientRect(), head = hero.querySelector('.c-head');
      const exit = head && getComputedStyle(head).position === 'sticky' ? 1 - box.bottom / Math.min(innerHeight, box.height) : -box.top / box.height;
      hero.style.setProperty('--exit', (Math.round(clamp(exit, 0, 1) * 1000) / 1000).toString());
    }
    // The wordmark rises out of its own mask as it reaches the foot of the page.
    for (const mark of marks) {
      const box = mark.getBoundingClientRect();
      mark.style.setProperty('--rise', end ? '1' : clamp((innerHeight - box.top) / box.height, 0, 1).toFixed(3));
    }
  };
  addEventListener('scroll', () => { scrubFrame ||= requestAnimationFrame(scrub); }, { passive: true });
  addEventListener('resize', () => {
    // A fan row that wraps on a narrower screen scrubs its cards in as a wave instead.
    for (const item of fans) if (item.goal && wraps(item.el)) {
      item.goal = item.shown = 0;
      item.el.classList.remove('is-fan');
      [...item.el.children].forEach(enter);
    }
    scrubFrame ||= requestAnimationFrame(scrub);
  });
  scrub();
  // Count-up: the authored number is the final text; it counts from zero once on entry.
  const counter = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      counter.unobserve(entry.target);
      const el = entry.target, text = el.textContent, raw = (el.dataset.count || text.match(/\d[\d,]*(?:\.\d+)?/)?.[0] || '').replace(/,/g, '');
      const target = Number.parseFloat(raw), decimals = (raw.split('.')[1] || '').length, group = text.includes(',');
      if (!Number.isFinite(target) || el.children.length || reduce.matches) continue;
      const show = (value) => {
        const [whole, part] = value.toFixed(decimals).split('.');
        return (group ? whole.replace(/\B(?=(\d{3})+$)/g, ',') : whole) + (part ? '.' + part : '');
      };
      el.style.minInlineSize = `${el.getBoundingClientRect().width}px`;
      const start = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - start) / 1400);
        if (t < 1) { el.textContent = text.replace(/\d[\d,]*(?:\.\d+)?/, show(target * (1 - (1 - t) ** 3))); requestAnimationFrame(step); }
        else { el.textContent = text; el.style.removeProperty('min-inline-size'); }
      };
      requestAnimationFrame(step);
    }
  }, { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('[data-count]').forEach((el) => counter.observe(el));
})();
