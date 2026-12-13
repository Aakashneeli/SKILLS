// Component runtime, served at /assets/runtime/components.js. Load it in <head> after the site's
// brand stylesheet, without defer. Before first paint it turns the brand tokens --font-pairing,
// --type-scale and --signature into html[data-font-pairing], [data-type-scale] and [data-signature],
// and starts page motion (html.motion) unless reduced motion is preferred. When parsing ends, before
// deferred runtime scripts measure anything, it runs the components' controls: the header menu, tabs,
// keyboard-scrollable strips and the gallery viewer. Every form on a concept is a demonstration, so
// it stops every submission. It never reads the URL or sends anything.
(() => {
  const root = document.documentElement;
  const style = getComputedStyle(root);
  for (const [name, key] of [['--font-pairing', 'fontPairing'], ['--type-scale', 'typeScale'], ['--signature', 'signature']]) {
    const value = style.getPropertyValue(name).trim().replace(/^(["'])(.*)\1$/, '$2');
    if (/^[a-z-]+$/.test(value) && !root.dataset[key]) root.dataset[key] = value;
  }
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) root.classList.add('motion');
  document.addEventListener('submit', (event) => event.preventDefault(), true);

  const button = (text, className) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.textContent = text;
    if (className) el.className = className;
    return el;
  };

  // A disclosure for the header nav: the button shows on narrow screens (always for the minimal
  // variant); Escape closes it and returns focus, and so does choosing a link or clicking outside.
  const menus = () => document.querySelectorAll('[data-component="header"]').forEach((header, n) => {
    const nav = header.querySelector('nav');
    if (!nav || header.querySelector('.c-menu')) return;
    nav.id ||= 'site-nav-' + n;
    const toggle = button('Menu', 'c-menu');
    toggle.setAttribute('aria-controls', nav.id);
    toggle.setAttribute('aria-expanded', 'false');
    nav.before(toggle);
    header.classList.add('has-menu');
    const set = (open, refocus) => {
      header.toggleAttribute('data-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      if (refocus) toggle.focus();
    };
    toggle.addEventListener('click', () => set(!header.hasAttribute('data-open')));
    header.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && header.hasAttribute('data-open')) set(false, nav.contains(document.activeElement) || document.activeElement === toggle);
    });
    nav.addEventListener('click', (event) => { if (event.target.closest('a')) set(false); });
    document.addEventListener('pointerdown', (event) => {
      if (header.hasAttribute('data-open') && !header.contains(event.target)) set(false);
    });
  });

  // Tabs from panels: each child of [data-component="tabs"] names its tab with its first heading,
  // which then stays for screen readers only. Arrow keys move between tabs, with Home and End; the
  // selected tab is the only tab stop. "side" tabs stand in a column from 48rem, and say so.
  const column = matchMedia('(min-width: 48rem)');
  const tabs = () => document.querySelectorAll('[data-component="tabs"]:not(.has-tabs)').forEach((box, n) => {
    const panels = [...box.children];
    if (panels.length < 2) return;
    const list = document.createElement('div');
    list.className = 'c-tablist';
    list.setAttribute('role', 'tablist');
    const orient = () => list.setAttribute('aria-orientation', box.dataset.variant === 'side' && column.matches ? 'vertical' : 'horizontal');
    orient();
    column.addEventListener('change', orient);
    const label = box.getAttribute('aria-label');
    if (label) list.setAttribute('aria-label', label);
    const items = panels.map((panel, i) => {
      const title = panel.querySelector('h2, h3, h4, h5, h6');
      const tab = button(title?.textContent.trim() || `Tab ${i + 1}`);
      tab.setAttribute('role', 'tab');
      tab.id = `c-tab-${n}-${i}`;
      panel.id ||= `c-panel-${n}-${i}`;
      tab.setAttribute('aria-controls', panel.id);
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      panel.tabIndex = 0;
      title?.classList.add('c-visually-hidden');
      list.append(tab);
      return tab;
    });
    const select = (index, focus) => {
      items.forEach((tab, i) => {
        tab.setAttribute('aria-selected', String(i === index));
        tab.tabIndex = i === index ? 0 : -1;
        panels[i].hidden = i !== index;
      });
      if (focus) items[index].focus();
    };
    list.addEventListener('click', (event) => {
      const index = items.indexOf(event.target.closest('[role="tab"]'));
      if (index >= 0) select(index);
    });
    list.addEventListener('keydown', (event) => {
      const at = items.indexOf(document.activeElement);
      const next = { ArrowLeft: at - 1, ArrowUp: at - 1, ArrowRight: at + 1, ArrowDown: at + 1, Home: 0, End: items.length - 1 }[event.key];
      if (at < 0 || next === undefined) return;
      event.preventDefault();
      select((next + items.length) % items.length, true);
    });
    box.prepend(list);
    box.classList.add('has-tabs');
    select(0);
  });

  // A strip scrolls sideways, so it takes keyboard focus and a name.
  const strips = () => document.querySelectorAll('[data-component][data-variant="strip"]').forEach((strip) => {
    strip.tabIndex = 0;
    if (!strip.hasAttribute('role')) strip.setAttribute('role', 'region');
    if (!strip.hasAttribute('aria-label')) strip.setAttribute('aria-label', { gallery: 'Gallery', quotes: 'Testimonials' }[strip.dataset.component] ?? 'Scrolling list');
  });

  // Gallery viewer: each image becomes a button that opens a modal dialog with the larger image,
  // its caption, previous/next (also the arrow keys) and close. Escape closes it and focus returns.
  const galleries = () => document.querySelectorAll('[data-component="gallery"]').forEach((gallery) => {
    const images = [...gallery.querySelectorAll('img')].filter((img) => !img.closest('.c-zoom'));
    if (!images.length) return;
    const dialog = document.createElement('dialog');
    dialog.className = 'c-lightbox';
    dialog.setAttribute('aria-label', 'Image viewer');
    const big = document.createElement('img');
    const bar = document.createElement('div');
    bar.className = 'c-lightbox__bar';
    const caption = document.createElement('p');
    const prev = button('Previous'), next = button('Next'), close = button('Close');
    bar.append(caption, ...(images.length > 1 ? [prev, next] : []), close);
    dialog.append(big, bar);
    let at = 0, opener = null;
    const show = (index) => {
      at = (index + images.length) % images.length;
      const img = images[at];
      big.src = img.currentSrc || img.src;
      big.alt = img.alt;
      caption.textContent = img.closest('figure')?.querySelector('figcaption')?.textContent.trim() || img.alt;
    };
    images.forEach((img, i) => {
      const zoom = button('', 'c-zoom');
      zoom.setAttribute('aria-label', img.alt ? `View larger: ${img.alt}` : 'View larger image');
      img.replaceWith(zoom);
      zoom.append(img);
      zoom.addEventListener('click', () => {
        opener = zoom;
        show(i);
        dialog.showModal();
        close.focus();
      });
    });
    prev.addEventListener('click', () => show(at - 1));
    next.addEventListener('click', () => show(at + 1));
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener('keydown', (event) => {
      if (images.length < 2 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      show(at + (event.key === 'ArrowLeft' ? -1 : 1));
    });
    dialog.addEventListener('close', () => opener?.focus());
    document.body.append(dialog);
  });

  // A long heading would run to many lines at display or statement size, so it takes the section size.
  const headings = () => document.querySelectorAll('.c-head > :is(h1, h2)').forEach((heading) => {
    if (heading.textContent.replace(/\s+/g, ' ').trim().length > 64) heading.dataset.long = '';
  });

  const start = () => { headings(); menus(); tabs(); strips(); galleries(); };
  // "interactive" comes before deferred scripts run, so the motion runtime sees the final layout.
  if (document.readyState === 'loading')
    document.addEventListener('readystatechange', start, { once: true });
  else start();
})();
