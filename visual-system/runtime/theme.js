// Theme runtime, served at /assets/runtime/theme.js. Load it in <head> after the site's
// stylesheet, without defer, so a saved theme and accent apply before first paint. The site's
// :root tokens are the light theme; the dark theme is derived from them here. It also runs the
// Customise panel behind the host's concept notice ([data-customise]): accent swatches, light/dark
// and reset. Choices stay in this browser's storage; nothing is read from the URL or sent anywhere.
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const KEY = 'site-theme', ACCENT = 'site-accent';
  // Colour tokens of the visual system's token block, plus --surface, which motion.css reads. --inset-bg and --shadow are set for dark by theme.css.
  const TOKENS = ['--bg', '--surface', '--raised', '--raised-2', '--line', '--ink', '--muted', '--faint', '--accent', '--on-accent', '--btn-bg', '--btn-fg'];
  // Lightness is flipped through luminance (about L³) with a reciprocal, so every pair of
  // tokens keeps its light-theme contrast ratio; white lands at L .145, the old Ink surface.
  const K = 0.0557;
  const flip = (l) => Math.cbrt(Math.min(1, Math.max(0, K / (l ** 3 + 0.05) - 0.05)));
  // Storage can throw (opaque origins, blocked storage); choices then last for this page only.
  const read = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
  const write = (key, value) => { try { value === null ? localStorage.removeItem(key) : localStorage.setItem(key, value); } catch {} };

  // A colour as the browser resolves it, in OKLCH: { l, c, h, a }, with c, h and a as it writes them (h may be 'none').
  const lch = (value) => {
    if (!value) return null;
    const probe = root.appendChild(document.createElement('i'));
    probe.style.color = `oklch(from ${value} l c h / alpha)`;
    const m = probe.style.color && /oklch\(([\d.e-]+) ([\d.e-]+) ([\d.e-]+|none)(?: \/ ([\d.e-]+))?\)/.exec(getComputedStyle(probe).color);
    probe.remove();
    return m ? { l: Number(m[1]), c: m[2], h: m[3], a: m[4] } : null;
  };
  // Chroma and hue read from the browser stay exactly as it wrote them.
  const css = ({ l, c, h, a }) => `oklch(${l.toFixed(4)} ${typeof c === 'string' ? c : c.toFixed(4)} ${typeof h === 'string' ? h : h.toFixed(2)}${a ? ' / ' + a : ''})`;

  // The visitor's accent swatch as its light-theme colour, or null for the site's own.
  let accent = null;
  // The Customise panel, built on first open, and the control that opened it.
  let panel = null, opener = null;
  const clear = () => {
    [...TOKENS, '--h'].forEach((name) => root.style.removeProperty(name));
    delete root.dataset.accent;
  };
  // Each colour token as it now resolves, in OKLCH (null where unset).
  const resolved = () => {
    const style = getComputedStyle(root);
    return TOKENS.map((name) => [name, lch(style.getPropertyValue(name).trim())]);
  };
  // The site's own light tokens, read with every override briefly lifted.
  const siteTokens = () => {
    const kept = TOKENS.map((name) => [name, root.style.getPropertyValue(name)]);
    const mark = root.dataset.accent;
    clear();
    const tokens = Object.fromEntries(resolved());
    kept.forEach(([name, value]) => value && root.style.setProperty(name, value));
    if (mark !== undefined) root.dataset.accent = mark;
    return tokens;
  };
  const label = () => document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
    if (!button.hasAttribute('aria-label') && !button.textContent.trim()) button.setAttribute('aria-label', 'Dark theme');
    button.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
  });
  // The accent and its palette first, so the dark theme is derived from them; html[data-accent]
  // flags a visitor's colour for scenes and for theme.css, which gives it the page's small roles.
  const set = (theme) => {
    clear();
    if (accent) {
      const swatch = lch(accent), tinted = palette(Object.fromEntries(resolved()), swatch);
      for (const [name, value] of Object.entries(tinted)) root.style.setProperty(name, css(value));
      root.style.setProperty('--h', String(swatch.h === 'none' ? 0 : Number(swatch.h)));
      root.style.setProperty('--accent', accent);
      root.style.setProperty('--btn-bg', accent);
      root.style.setProperty('--btn-fg', 'var(--on-accent)');
      root.dataset.accent = '';
    }
    if (theme === 'dark')
      for (const [name, value] of resolved()) if (value) root.style.setProperty(name, css({ ...value, l: flip(value.l) }));
    root.dataset.theme = theme;
    label();
    sync();
  };

  // An OKLCH colour as linear sRGB, unclipped.
  const linear = ({ l, c, h }) => {
    const hue = h === 'none' ? 0 : (h * Math.PI) / 180, a = c * Math.cos(hue), b = c * Math.sin(hue);
    const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3, M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3, S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S, -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S, -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S];
  };
  // Text contrast (WCAG) between two OKLCH colours, after clipping to sRGB.
  const luminance = (colour) => {
    const rgb = linear(colour);
    const [r, g, bl] = rgb.map((v) => Math.min(1, Math.max(0, v)));
    return { y: 0.2126 * r + 0.7152 * g + 0.0722 * bl, inGamut: rgb.every((v) => v > -0.0005 && v < 1.0005) };
  };
  const ratio = (x, y) => {
    const [a, b] = [luminance(x).y, luminance(y).y];
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  };
  // A visitor's swatch recolours the whole page, not one button: each neutral takes the swatch's hue
  // at a visible chroma, cut back until it fits sRGB. Lightness is kept (surfaces at most a step
  // darker, so the tint shows), so text keeps its contrast.
  const NEUTRALS = { '--bg': [0.983, 0.014], '--surface': [0.983, 0.014], '--raised': [0.962, 0.024], '--raised-2': [0.94, 0.032], '--ink': [1, 0.035], '--muted': [1, 0.045], '--faint': [1, 0.035] };
  const palette = (tokens, swatch) => {
    const hue = swatch.h === 'none' ? 0 : Number(swatch.h), out = {};
    for (const [name, [top, chroma]] of Object.entries(NEUTRALS)) {
      if (!tokens[name]) continue;
      const tone = { l: Math.min(tokens[name].l, top), c: Number(swatch.c) < 0.04 ? 0.004 : chroma, h: hue };
      while (tone.c > 0.002 && !luminance(tone).inGamut) tone.c -= 0.002;
      out[name] = tone;
    }
    return out;
  };
  // A swatch must keep 4.5:1 as text on each surface, and under --on-accent text, in both themes.
  const readable = (swatch, tokens) => [(t) => t, (t) => ({ ...t, l: flip(t.l) })].every((theme) => {
    const colour = theme(swatch);
    const surfaces = ['--bg', '--surface', '--raised'].map((name) => tokens[name]).filter(Boolean);
    return surfaces.every((surface) => ratio(colour, theme(surface)) >= 4.5)
      && (!tokens['--on-accent'] || ratio(colour, theme(tokens['--on-accent'])) >= 4.5);
  });
  // The brand accent if it passes, then its two neighbours and safe alternatives. Each candidate
  // keeps the brand's chroma, reduced until it fits sRGB, at the lightness nearest the brand's that
  // passes; a candidate with none, or too close in hue to one offered, is dropped.
  const NAMES = [[0, 'Pink'], [25, 'Red'], [55, 'Orange'], [85, 'Gold'], [120, 'Olive'], [145, 'Green'], [185, 'Teal'], [225, 'Sky'], [255, 'Blue'], [285, 'Indigo'], [315, 'Violet'], [345, 'Pink']];
  const apart = (x, y) => Math.min(Math.abs(x - y), 360 - Math.abs(x - y));
  const named = (h) => NAMES.reduce((best, entry) => (apart(h, entry[0]) < apart(h, best[0]) ? entry : best))[1];
  const swatches = () => {
    const tokens = siteTokens();
    const brand = tokens['--accent'];
    if (!brand) return [];
    const offered = readable(brand, tokens) ? [{ value: null, name: 'Original', ...brand }] : [];
    const hue = brand.h === 'none' ? 0 : Number(brand.h), neutral = Number(brand.c) < 0.04;
    const chroma = Math.min(0.2, Math.max(0.1, Number(brand.c)));
    for (const h of [...(neutral ? [] : [hue, hue + 35, hue - 35]), 25, 145, 255, 315, 55, 185]) {
      if (offered.length >= 6) break;
      const at = ((h % 360) + 360) % 360;
      if (offered.some((s) => (s.value || !neutral) && apart(Number(s.h), at) < 30)) continue;
      for (let step = 0; step <= 40; step++) {
        const l = brand.l + (step % 2 ? 1 : -1) * Math.ceil(step / 2) * 0.01;
        if (l < 0.05 || l > 0.95) continue;
        const candidate = { l, c: chroma, h: at };
        while (candidate.c > 0.02 && !luminance(candidate).inGamut) candidate.c -= 0.005;
        if (!readable(candidate, { ...tokens, ...palette(tokens, candidate) })) continue;
        offered.push({ value: css(candidate), name: named(at), ...candidate });
        break;
      }
    }
    return offered;
  };

  // Light unless this browser saved dark; a saved accent applies at once and is checked once parsed.
  const saved = read(ACCENT);
  accent = saved && lch(saved) ? saved : null;
  set(read(KEY) === 'dark' ? 'dark' : 'light');
  // Again once parsed: labels the toggle, catches a stylesheet linked after this script, drops a
  // saved accent this site no longer offers, and reveals the notice's Customise control.
  document.addEventListener('DOMContentLoaded', () => {
    if (accent && !swatches().some((s) => s.value === accent)) {
      accent = null;
      write(ACCENT, null);
    }
    set(root.dataset.theme);
    document.querySelectorAll('[data-customise-part]').forEach((part) => { part.hidden = false; });
  }, { once: true });

  // A circular reveal from the click point (the button's centre from the keyboard). Reduced
  // motion is read on every switch and never stored, so an OS change applies without reload.
  let running = null;
  reduce.addEventListener('change', () => { if (reduce.matches) running?.skipTransition(); });
  const switchTo = (next, event, button) => {
    write(KEY, next === 'dark' ? next : null);
    if (!document.startViewTransition || reduce.matches || next === root.dataset.theme) return set(next);
    const box = button.getBoundingClientRect();
    const x = event.detail ? event.clientX : box.left + box.width / 2;
    const y = event.detail ? event.clientY : box.top + box.height / 2;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const transition = running = document.startViewTransition(() => set(next));
    transition.ready.then(() => root.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 520, easing: 'cubic-bezier(.2, 0, 0, 1)', pseudoElement: '::view-transition-new(root)' },
    )).catch(() => {});
    transition.finished.finally(() => { if (running === transition) running = null; });
  };

  // The Customise panel: a modal dialog built from DOM nodes (no markup strings).
  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  };
  const button = (text, data) => {
    const node = el('button', { type: 'button', textContent: text });
    Object.assign(node.dataset, data);
    return node;
  };
  function sync() {
    if (!panel) return;
    panel.querySelectorAll('[data-swatch]').forEach((node) => node.setAttribute('aria-pressed', String((node.dataset.swatch || null) === accent)));
    panel.querySelectorAll('[data-theme-choice]').forEach((node) => node.setAttribute('aria-pressed', String(node.dataset.themeChoice === root.dataset.theme)));
  }
  const build = () => {
    const offered = swatches();
    const colours = el('div', { className: 'customise-swatches' });
    colours.setAttribute('role', 'group');
    colours.setAttribute('aria-label', 'Accent colour');
    for (const swatch of offered) {
      const node = button('', { swatch: swatch.value ?? '' });
      node.setAttribute('aria-label', `${swatch.name} accent`);
      node.style.setProperty('--swatch', css(swatch));
      colours.append(node);
    }
    const themes = el('div', { className: 'customise-themes' }, button('Light', { themeChoice: 'light' }), button('Dark', { themeChoice: 'dark' }));
    themes.setAttribute('role', 'group');
    themes.setAttribute('aria-label', 'Theme');
    panel = el('dialog', {},
      el('p', { className: 'customise-title', id: 'customise-title', textContent: 'Customise this concept' }),
      ...(offered.length ? [el('p', { className: 'customise-label', textContent: 'Accent' }), colours] : []),
      el('p', { className: 'customise-label', textContent: 'Theme' }), themes,
      el('div', { className: 'customise-actions' }, button('Reset to original', { customiseReset: '' }), button('Done', { customiseClose: '' })),
      el('p', { className: 'customise-note', textContent: 'Your choices stay in this browser.' }));
    panel.dataset.customisePanel = '';
    panel.setAttribute('aria-labelledby', 'customise-title');
    panel.addEventListener('close', () => opener?.focus());
    panel.addEventListener('click', (event) => {
      const target = event.target.closest?.('button');
      if (!target) return;
      if ('swatch' in target.dataset) {
        accent = target.dataset.swatch || null;
        write(ACCENT, accent);
        set(root.dataset.theme);
      } else if (target.dataset.themeChoice) switchTo(target.dataset.themeChoice, event, target);
      else if ('customiseReset' in target.dataset) {
        accent = null;
        write(ACCENT, null);
        switchTo('light', event, target);
      } else if ('customiseClose' in target.dataset) panel.close();
    });
    document.body.append(panel);
  };

  document.addEventListener('click', (event) => {
    const toggle = event.target.closest?.('[data-theme-toggle]');
    if (toggle) return switchTo(root.dataset.theme === 'dark' ? 'light' : 'dark', event, toggle);
    const control = event.target.closest?.('[data-customise]');
    if (!control || panel?.open) return;
    if (!panel) build();
    opener = control;
    sync();
    panel.showModal();
    (panel.querySelector('[aria-pressed="true"]') ?? panel.querySelector('button')).focus();
  });
})();
