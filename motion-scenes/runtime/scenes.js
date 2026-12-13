// Motion scenes runtime, served at /assets/runtime/scenes.js. Load it with
// <script src="/assets/runtime/scenes.js" defer> only on a page that declares a scene.
// It runs the first rendered [data-scene] element and never asks the site for code. The element keeps
// data-scene-state="poster" until a WebGL frame is drawn, then "running"; any failure
// returns it to the poster, with the reason in data-scene-fallback; data-scene-detail names the
// particles or segments drawn, which phones reduce; data-scene-tint holds the colours last read
// from the theme, read again whenever html[data-theme] or [data-accent] changes. Morph and the two
// fields (constellation, dotgrid) are raw WebGL; gallery and wordmark load the host's three.js build
// (/assets/runtime/three.js) first. A photo scene is retired: its photo stays as a still poster.
// A morph also reports data-scene-name (how its name is drawn) and data-scene-step (the shape it shows).
(() => {
  const scenes = document.querySelectorAll('[data-scene]');
  if (!scenes.length) return;
  const el = [...scenes].find((scene) => scene.getClientRects().length) ?? scenes[0];
  scenes.forEach((scene) => {
    scene.dataset.sceneState = 'poster';
    if (scene !== el) scene.dataset.sceneFallback = 'extra-scene';
  });
  const kind = el.dataset.scene;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const coarse = matchMedia('(pointer: coarse)');
  const nav = navigator;
  const low = (nav.hardwareConcurrency || 8) <= 4 || (nav.deviceMemory || 8) <= 4 || !!nav.connection?.saveData;
  // Phones (touch or a narrow window) and low-end devices draw fewer particles, coarser
  // geometry and smaller textures, at a capped pixel ratio.
  const phone = coarse.matches || matchMedia('(max-width: 600px)').matches;
  const lean = low || phone;
  const clamp = (n, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
  const intensity = clamp(Number.parseFloat(el.dataset.intensity ?? '0.5') || 0.5);

  // Fields draw behind the hero's text and dim inside its box (hole, canvas pixels from the bottom
  // left) with a soft edge of fade pixels, so the copy stays readable over them.
  // Constellation: points and the lines between near pairs, both laid out on the CPU as x, y, alpha.
  const FIELD_VERTEX = `attribute vec3 v;uniform vec2 r;uniform vec4 hole;uniform float fade;uniform float size;varying float a;
void main(){vec2 q=max(max(hole.xy-v.xy,v.xy-hole.zw),0.);a=v.z*mix(.12,1.,smoothstep(0.,fade,length(q)));
gl_Position=vec4(v.xy/r*2.-1.,0.,1.);gl_PointSize=size;}`;
  const FIELD_FRAGMENT = `precision mediump float;uniform vec3 col;uniform float pt;varying float a;
void main(){float k=a;if(pt>.5){float l=length(gl_PointCoord-.5);if(l>.5)discard;k*=smoothstep(.5,.2,l);}gl_FragColor=vec4(col*k,k);}`;
  // Dot grid: a floor of dots seen in perspective from just above it (camera height .6, focal 1.7,
  // depth 1 to 7, rows a little closer together near the camera so they do not crowd at the horizon), swelling in slow waves and rippling out from the pointer's spot on the floor (ms).
  const GRID_VERTEX = `attribute vec2 g;uniform vec2 r;uniform float t;uniform vec2 ms;uniform float push;uniform float swell;uniform vec4 hole;uniform float fade;uniform float size;uniform vec3 ink;uniform vec3 acc;varying vec4 c;
void main(){float asp=r.x/r.y,z=1.+pow(g.y,1.35)*6.,x=(g.x-.5)*2.3*z*asp/1.7;
float y=(sin(x*1.4+t*.6)*.06+sin(z*1.2-t*.8+x*.5)*.08)*swell;float k=length(vec2(x,z)-ms);y+=sin(k*4.-t*3.5)*exp(-k*.9)*.14*push;
vec2 s=vec2(x*1.7/(z*asp),(y-.6)*1.7/z+.05);gl_Position=vec4(s,0.,1.);gl_PointSize=size*(.5+1.6/z);
vec2 q=max(max(hole.xy-(s*.5+.5)*r,(s*.5+.5)*r-hole.zw),0.);
float a=smoothstep(1.,.4,g.y)*mix(.12,1.,smoothstep(0.,fade,length(q)))*.9;c=vec4(mix(acc,ink,smoothstep(.15,.9,g.y)*.75)*a,a);}`;
  const GRID_FRAGMENT = 'precision mediump float;varying vec4 c;void main(){float l=length(gl_PointCoord-.5);if(l>.5)discard;gl_FragColor=c*smoothstep(.5,.25,l);}';
  // Wordmark: each particle eases from a scattered seed to its letter, wobbles, and is pushed
  // away from the pointer (s) or scattered by scrolling on touch (sc).
  const PARTICLE_VERTEX = `attribute vec3 seed;uniform float t;uniform float form;uniform float sc;uniform vec2 m;uniform float push;uniform float rad;uniform float size;
void main(){vec3 p=position;vec2 away=(seed.xy-.5)*vec2(rad*9.,rad*6.);float f=smoothstep(0.,1.,clamp(form*1.4-seed.z*.4,0.,1.));
p.xy+=away*(1.-f)+away*sc*(.6+seed.z);p.xy+=vec2(sin(t*1.3+seed.x*40.),cos(t*1.1+seed.y*40.))*(.6+sc*4.);
vec2 d=p.xy-m;float l=length(d);p.xy+=d/(l+1.)*rad*exp(-l*l/(rad*rad))*push;
gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=size;}`;
  const PARTICLE_FRAGMENT = 'uniform vec3 color;void main(){float l=length(gl_PointCoord-.5);if(l>.5)discard;float a=smoothstep(.5,.15,l);gl_FragColor=vec4(color*a,a);}';
  // Morph: one draw call of points whose shader blends the business name, sampled from its glyphs (a),
  // with a sphere, torus or cube computed from each point's seeds (s), through a swirl staggered by
  // seed. Shapes m0 and m1 (0 name, 1 sphere, 2 torus, 3 cube) blend by mx; the pointer (ms) pushes.
  const MORPH_VERTEX = `attribute vec3 a;attribute vec3 s;uniform vec2 r;uniform float t;uniform float m0;uniform float m1;uniform float mx;uniform vec2 ms;uniform float push;uniform vec2 size;uniform vec3 ink;uniform vec3 acc;varying vec3 col;
vec3 shape(float k){if(k<.5)return a;float u=s.x*6.2832,v=s.y;vec3 p;
if(k<1.5){float z=v*2.-1.,q=sqrt(1.-z*z);p=vec3(cos(u)*q,z,sin(u)*q);}
else if(k<2.5){float w=v*6.2832;p=vec3((.7+.3*cos(w))*cos(u),.3*sin(w),(.7+.3*cos(w))*sin(u));}
else{float q=floor(s.z*6.);p=vec3(s.x*2.-1.,v*2.-1.,q<3.?1.:-1.)*.62;q=mod(q,3.);p=q<.5?p:q<1.5?p.zxy:p.yzx;}
float c=cos(t*.3),n=sin(t*.3);p.xz=mat2(c,-n,n,c)*p.xz;p.yz=mat2(.94,-.34,.34,.94)*p.yz;return p*min(r.x/r.y,1.)*.78;}
void main(){float st=clamp(mx*1.6-s.z*.6,0.,1.),e=st*st*(3.-2.*st);vec3 p=mix(shape(m0),shape(m1),e);
p+=vec3(sin(p.y*2.3+t*.9+s.z*6.),sin(p.z*2.1+t*1.1+s.x*6.),sin(p.x*2.5+t*.7))*sin(st*3.1416)*.3;
p.xy+=vec2(sin(t*1.3+s.x*40.),cos(t*1.1+s.y*40.))*.003;vec2 d=p.xy-ms;float l=length(d);p.xy+=d/(l+1e-3)*exp(-l*l*12.)*push*.2;
float z=2.6/(2.6-p.z);gl_Position=vec4(p.x*z*r.y/r.x,p.y*z,0.,1.);gl_PointSize=mix(m0<.5?size.x:size.y,m1<.5?size.x:size.y,e)*z*(.7+s.z*.6);col=mix(ink,acc,step(.55,fract(s.z*13.)));}`;
  const MORPH_FRAGMENT = 'precision mediump float;varying vec3 col;void main(){float l=length(gl_PointCoord-.5);if(l>.5)discard;float a=smoothstep(.5,.3,l)*.92;gl_FragColor=vec4(col*a,a);}';
  const SHAPES = { name: 0, sphere: 1, torus: 2, cube: 3 };

  const fallback = (reason) => {
    el.dataset.sceneState = 'poster';
    el.dataset.sceneFallback = reason;
  };
  const usesThree = kind === 'gallery' || kind === 'wordmark';
  if (!usesThree && !['morph', 'constellation', 'dotgrid'].includes(kind)) return fallback('unknown-scene');
  if (reduce.matches) return fallback('reduced-motion');

  // A same-origin image or text drawn into a 2D canvas; a sandboxed (opaque-origin) page
  // taints it, and getImageData then throws.
  const raster = (w, h) => {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w));
    canvas.height = Math.max(1, Math.round(h));
    return [canvas, canvas.getContext('2d', { willReadFrequently: true })];
  };
  // Any CSS colour as sRGB 0–1, through the 2D canvas.
  const rgb = (css) => {
    const [, ctx] = raster(1, 1);
    ctx.fillStyle = css;
    ctx.fillRect(0, 0, 1, 1);
    return [...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((c) => c / 255);
  };
  const cased = (style) => ({ uppercase: (s) => s.toUpperCase(), lowercase: (s) => s.toLowerCase(), capitalize: (s) => s.replace(/(^|\s)(\S)/g, (m) => m.toUpperCase()) })[style.textTransform] ?? ((s) => s);
  const loadThree = () => window.SceneThree ? Promise.resolve(window.SceneThree) : new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = '/assets/runtime/three.js';
    script.onload = () => (window.SceneThree ? resolve(window.SceneThree) : reject(new Error('three')));
    script.onerror = reject;
    document.head.append(script);
  });

  // A raw-WebGL program in use, or the fallback reason when it does not link.
  const link = (gl, vertex, fragment) => {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return gl.isContextLost() ? 'context-lost' : 'shader-error';
    gl.useProgram(program);
    return program;
  };

  // The theme's ink and accent as the canvas resolves them, for the raw-WebGL scenes.
  const tones = (canvas) => {
    const read = (value) => { canvas.style.color = value; return getComputedStyle(canvas).color; };
    const ink = read('var(--ink)'), accent = read('var(--accent)');
    canvas.style.color = '';
    el.dataset.sceneTint = `${ink} ${accent}`;
    return [rgb(ink), rgb(accent)];
  };
  // The hero's text block (.c-head beside the field) in canvas pixels from the bottom left, or an
  // empty box that dims nothing.
  const textBox = (canvas, ratio) => {
    const head = el.parentElement?.querySelector(':scope > .c-head');
    if (!head) return [0, 0, 0, 0];
    const a = canvas.getBoundingClientRect(), b = head.getBoundingClientRect(), d = ratio();
    return [(b.left - a.left) * d, (a.bottom - b.bottom) * d, (b.right - a.left) * d, (a.bottom - b.top) * d];
  };
  // A field's canvas fills the scene, which fills the hero behind its text.
  const fit = (canvas, gl, ratio, u) => {
    const box = canvas.getBoundingClientRect(), d = ratio();
    canvas.width = Math.max(1, Math.round(box.width * d));
    canvas.height = Math.max(1, Math.round(box.height * d));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(u('r'), canvas.width, canvas.height);
    gl.uniform1f(u('fade'), 56 * d);
    return [canvas.width, canvas.height, d];
  };

  // Constellation: drifting points joined by fine lines to their near neighbours. On desktop the
  // pointer nudges points aside and links to those around it; on touch, scrolling speeds the drift.
  const constellation = async (canvas, gl, ratio) => {
    const program = link(gl, FIELD_VERTEX, FIELD_FRAGMENT);
    if (typeof program === 'string') return program;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const u = (n) => gl.getUniformLocation(program, n);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    const at = gl.getAttribLocation(program, 'v');
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 3, gl.FLOAT, false, 0, 0);
    let w = 1, h = 1, d = 1, reach = 120, points = [], lines = new Float32Array(0), dots = new Float32Array(0), prev = 0, ink, accent;
    // About one point per 9000 CSS px² (14000 on phones and low-end devices), within fixed caps.
    const seed = () => {
      const n = Math.round(clamp((w * h) / (d * d) / (lean ? 14000 : 9000), 24, lean ? 70 : 150));
      const speed = 14 * d * (0.6 + intensity);
      points = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * speed, vy: (Math.random() - 0.5) * speed }));
      lines = new Float32Array(n * 8 * 6);
      dots = new Float32Array(n * 3);
      el.dataset.sceneDetail = `${n} points`;
    };
    const recolor = () => { [ink, accent] = tones(canvas); };
    el.prepend(canvas);
    recolor();
    return {
      resize() {
        const before = w;
        [w, h, d] = fit(canvas, gl, ratio, u);
        reach = clamp(Math.min(w, h) * 0.2, 90 * d, 170 * d);
        if (!points.length || Math.abs(w - before) > before * 0.2) seed();
      },
      draw(time, input) {
        const dt = Math.min(0.05, time - prev);
        prev = time;
        const over = input.over && fine.matches, mx = input.x * w, my = input.y * h, pull = reach * 1.3, margin = reach * 0.5;
        const pace = 1 + input.energy * (fine.matches ? 0.5 : 3);
        let n = 0;
        for (const p of points) {
          p.x += p.vx * dt * pace;
          p.y += p.vy * dt * pace;
          if (over) {
            const dx = p.x - mx, dy = p.y - my, l = Math.hypot(dx, dy);
            if (l < pull && l > 1) {
              const nudge = (1 - l / pull) * 40 * d * dt * (0.5 + intensity);
              p.x += (dx / l) * nudge;
              p.y += (dy / l) * nudge;
            }
          }
          // Points leave one edge and come back at the other.
          if (p.x < -margin) p.x += w + 2 * margin; else if (p.x > w + margin) p.x -= w + 2 * margin;
          if (p.y < -margin) p.y += h + 2 * margin; else if (p.y > h + margin) p.y -= h + 2 * margin;
        }
        const join = (ax, ay, bx, by, alpha) => {
          if (n + 6 > lines.length) return;
          lines.set([ax, ay, alpha, bx, by, alpha], n);
          n += 6;
        };
        for (let i = 0; i < points.length; i++) {
          const a = points[i];
          for (let j = i + 1; j < points.length; j++) {
            const b = points[j], l = Math.hypot(a.x - b.x, a.y - b.y);
            if (l < reach) join(a.x, a.y, b.x, b.y, (1 - l / reach) ** 1.5 * 0.55);
          }
          if (over) {
            const l = Math.hypot(a.x - mx, a.y - my);
            if (l < pull) join(a.x, a.y, mx, my, (1 - l / pull) * 0.7);
          }
          dots.set([a.x, a.y, 0.85], i * 3);
        }
        gl.uniform4f(u('hole'), ...textBox(canvas, ratio));
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.bufferData(gl.ARRAY_BUFFER, lines.subarray(0, n), gl.DYNAMIC_DRAW);
        gl.uniform3f(u('col'), ...ink.map((c, i) => c * 0.35 + accent[i] * 0.65));
        gl.uniform1f(u('pt'), 0);
        gl.drawArrays(gl.LINES, 0, n / 3);
        gl.bufferData(gl.ARRAY_BUFFER, dots, gl.DYNAMIC_DRAW);
        gl.uniform3f(u('col'), ...accent);
        gl.uniform1f(u('pt'), 1);
        gl.uniform1f(u('size'), 3.2 * d);
        gl.drawArrays(gl.POINTS, 0, points.length);
      },
      recolor,
      dispose() {},
    };
  };

  // Dot grid: a perspective floor of dots across the lower half of the hero, in slow waves. On
  // desktop the pointer drops a ripple where it points on the floor; on touch, scrolling swells it.
  const dotgrid = async (canvas, gl, ratio) => {
    const program = link(gl, GRID_VERTEX, GRID_FRAGMENT);
    if (typeof program === 'string') return program;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const u = (n) => gl.getUniformLocation(program, n);
    const [cols, rows] = lean ? [56, 26] : [92, 40];
    const grid = new Float32Array(cols * rows * 2);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) grid.set([x / (cols - 1), y / (rows - 1)], (y * cols + x) * 2);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, grid, gl.STATIC_DRAW);
    const at = gl.getAttribLocation(program, 'g');
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    el.dataset.sceneDetail = `${cols * rows} dots`;
    let w = 1, h = 1, d = 1, push = 0, swell = 1, prev = 0;
    const spot = { x: 0, z: 0 };
    const recolor = () => {
      const [ink, accent] = tones(canvas);
      gl.uniform3fv(u('ink'), ink);
      gl.uniform3fv(u('acc'), accent);
    };
    el.prepend(canvas);
    recolor();
    return {
      resize() {
        [w, h, d] = fit(canvas, gl, ratio, u);
        gl.uniform1f(u('size'), 2.2 * d);
      },
      draw(time, input) {
        const ease = 1 - Math.exp(-Math.min(0.1, time - prev) * 4);
        prev = time;
        // The pointer's spot on the floor: the inverse of the shader's projection, below its horizon.
        const sy = input.y * 2 - 1, aim = input.over && fine.matches && sy < 0;
        if (aim) {
          const z = (0.6 * 1.7) / (0.05 - sy);
          spot.x = ((input.x * 2 - 1) * z * (w / h)) / 1.7;
          spot.z = z;
        }
        push += ((aim ? 0.6 + intensity : 0) - push) * ease;
        swell += ((0.8 + intensity * 0.6) * (1 + input.energy * (fine.matches ? 0.4 : 1.5)) - swell) * ease;
        gl.uniform2f(u('ms'), spot.x, spot.z);
        gl.uniform1f(u('push'), push);
        gl.uniform1f(u('swell'), swell);
        gl.uniform1f(u('t'), time);
        gl.uniform4f(u('hole'), ...textBox(canvas, ratio));
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.POINTS, 0, cols * rows);
      },
      recolor,
      dispose() {},
    };
  };

  // Curved gallery: the scene's photos on the inside of a cylinder around the camera, turned by
  // scrolling through the page (and drifting slowly), tilted toward the pointer on desktop.
  const gallery = async (T, renderer) => {
    const photos = [...el.querySelectorAll(':scope > img')];
    if (!photos.length) return 'no-poster';
    const max = Math.min(renderer.capabilities.maxTextureSize, lean ? 512 : 1024);
    const textures = [];
    const fail = (reason) => { textures.forEach((t) => t.dispose()); return reason; };
    for (const photo of photos) {
      // Hidden poster photos may be lazy and never load by themselves; a photo that does not
      // decode within 4s is left out.
      photo.loading = 'eager';
      try { await Promise.race([photo.decode(), new Promise((_, no) => setTimeout(no, 4000))]); } catch { continue; }
      // Cover-cropped to the card shape before upload.
      const ratio = photo.naturalWidth / photo.naturalHeight, card = 4 / 3;
      const sw = ratio > card ? photo.naturalHeight * card : photo.naturalWidth;
      const sh = ratio > card ? photo.naturalHeight : photo.naturalWidth / card;
      const [canvas, ctx] = raster(max, max / card);
      ctx.drawImage(photo, (photo.naturalWidth - sw) / 2, (photo.naturalHeight - sh) / 2, sw, sh, 0, 0, canvas.width, canvas.height);
      try { ctx.getImageData(0, 0, 1, 1); } catch { return fail('poster-unavailable'); }
      const texture = new T.CanvasTexture(canvas);
      texture.colorSpace = T.SRGBColorSpace;
      textures.push(texture);
    }
    if (!textures.length) return 'poster-unavailable';
    const R = 5, W = 2.4, H = W * 3 / 4, step = (W + 0.3) / R;
    const slots = Math.max(textures.length, Math.floor((Math.PI * 2) / step));
    const segments = lean ? 10 : 32;
    const scene = new T.Scene(), ring = new T.Group(), camera = new T.PerspectiveCamera(50, 1, 0.1, 30);
    // One bent plane, shared by every card.
    const geometry = new T.PlaneGeometry(W, H, segments, 1);
    const p = geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const a = p.getX(i) / R;
      p.setXYZ(i, Math.sin(a) * R, p.getY(i), -Math.cos(a) * R);
    }
    const materials = textures.map((map) => new T.MeshBasicMaterial({ map, side: T.DoubleSide }));
    for (let i = 0; i < slots; i++) {
      const card = new T.Mesh(geometry, materials[i % materials.length]);
      card.rotation.y = -i * Math.PI * 2 / slots;
      ring.add(card);
    }
    scene.add(ring);
    el.dataset.sceneDetail = `${segments} segments, ${slots} cards, ${max}px photos`;
    // The canvas covers the poster photos with the colour behind them.
    const recolor = () => {
      let back = el;
      while (back && /^(?:transparent|rgba\(0, 0, 0, 0\))$/.test(getComputedStyle(back).backgroundColor)) back = back.parentElement;
      const color = back ? getComputedStyle(back).backgroundColor : '#fff';
      renderer.setClearColor(new T.Color().setRGB(...rgb(color), T.SRGBColorSpace), 1);
      el.dataset.sceneTint = color;
    };
    recolor();
    const span = Math.PI * (0.4 + intensity * 0.8);
    let tilt = 0;
    return {
      resize(w, h) {
        camera.aspect = w / h;
        // The front card fills about 60% of the height; narrow screens widen the view so a card
        // and a half stay in frame.
        const fit = Math.max(H / (1.2 * R), Math.tan((22 * Math.PI) / 180) / camera.aspect);
        camera.fov = Math.min(80, (Math.atan(fit) * 360) / Math.PI);
        camera.updateProjectionMatrix();
      },
      draw(time, input) {
        tilt += ((fine.matches ? input.x - 0.5 : 0) - tilt) * 0.06;
        ring.rotation.y = time * 0.03 + input.progress * span + tilt * 0.5;
        camera.rotation.x = (fine.matches ? input.y - 0.5 : 0) * 0.12;
        renderer.render(scene, camera);
      },
      recolor,
      dispose() {
        geometry.dispose();
        materials.forEach((m) => m.dispose());
        textures.forEach((t) => t.dispose());
      },
    };
  };

  // Particle wordmark: the business name, sampled from the scene's text as the site renders it,
  // forms from particles in the text's own colour.
  const wordmark = async (T, renderer) => {
    const text = [...el.children].find((child) => child.textContent.trim());
    if (!text) return 'no-poster';
    // Sampled where the text settles: after web fonts and the hero entrance (at most 1.5s).
    await document.fonts?.ready;
    await Promise.race([Promise.allSettled(el.getAnimations({ subtree: true }).map((a) => a.finished)), new Promise((done) => setTimeout(done, 1500))]);
    const style = getComputedStyle(text);
    const scene = new T.Scene(), camera = new T.OrthographicCamera(0, 1, 0, -1, -10, 10);
    const material = new T.ShaderMaterial({
      vertexShader: PARTICLE_VERTEX,
      fragmentShader: PARTICLE_FRAGMENT,
      transparent: true,
      premultipliedAlpha: true,
      depthTest: false,
      uniforms: {
        t: { value: 0 }, form: { value: 0 }, sc: { value: 0 }, m: { value: { x: -1e4, y: -1e4 } }, push: { value: 0 },
        rad: { value: 60 }, size: { value: 2 }, color: { value: new T.Color() },
      },
    });
    // The particles take the text's colour, which the theme sets (style is live).
    const recolor = () => {
      material.uniforms.color.value.setRGB(...rgb(style.color), T.SRGBColorSpace);
      el.dataset.sceneTint = style.color;
    };
    recolor();
    const toCase = cased(style);
    let points = null, born = 0, gap = 1, sampled = 0;
    // Each word drawn where the site laid it out, then sampled on a grid; a phone samples a
    // coarser grid, so it draws fewer, larger particles.
    const sample = (w, h) => {
      const box = el.getBoundingClientRect();
      sampled = w;
      const [canvas, ctx] = raster(w, h);
      ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      if ('letterSpacing' in ctx) ctx.letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing;
      ctx.textBaseline = 'middle';
      const walker = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      for (let node = walker.nextNode(); node; node = walker.nextNode())
        for (const match of node.data.matchAll(/\S+/g)) {
          range.setStart(node, match.index);
          range.setEnd(node, match.index + match[0].length);
          const word = range.getBoundingClientRect();
          ctx.fillText(toCase(match[0]), word.left - box.left, word.top - box.top + word.height / 2);
        }
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      const cap = low ? 2500 : phone ? 4500 : 12000;
      const fontSize = Number.parseFloat(style.fontSize) || 48;
      let found;
      for (gap = Math.max(2, Math.round(fontSize / (lean ? 28 : 40))); ; gap++) {
        found = [];
        for (let y = 0; y < canvas.height; y += gap)
          for (let x = 0; x < canvas.width; x += gap)
            if (data[(y * canvas.width + x) * 4 + 3] > 128) found.push(x, -y);
        if (found.length / 2 <= cap) break;
      }
      const count = found.length / 2, position = new Float32Array(count * 3), seed = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        position.set([found[i * 2], found[i * 2 + 1], 0], i * 3);
        seed.set([Math.random(), Math.random(), Math.random()], i * 3);
      }
      const geometry = new T.BufferGeometry();
      geometry.setAttribute('position', new T.BufferAttribute(position, 3));
      geometry.setAttribute('seed', new T.BufferAttribute(seed, 3));
      if (points) {
        points.geometry.dispose();
        points.geometry = geometry;
      } else scene.add(points = new T.Points(geometry, material));
      el.dataset.sceneDetail = `${count} particles`;
      return count;
    };
    // Sampling throws on a tainted canvas, as the gallery's check does.
    const box = el.getBoundingClientRect();
    try { if (!sample(Math.max(1, Math.round(box.width)), Math.max(1, Math.round(box.height)))) return 'no-poster'; } catch { return 'poster-unavailable'; }
    return {
      resize(w, h) {
        camera.right = w;
        camera.bottom = -h;
        camera.updateProjectionMatrix();
        material.uniforms.rad.value = Math.min(w, h) * (0.12 + intensity * 0.12);
        // A new width can rewrap the words, so it samples again; a phone's toolbar changing the height does not.
        if (w !== sampled) sample(w, h);
        material.uniforms.size.value = gap * renderer.getPixelRatio() * 1.15;
      },
      draw(time, input) {
        if (!born) born = time;
        const u = material.uniforms, box = el.getBoundingClientRect();
        u.t.value = time;
        u.form.value = Math.min(1, (time - born) / 1.6);
        // Scroll scatters: by how far the scene has left the top, and with recent scroll energy on touch.
        u.sc.value = clamp(-box.top / box.height * 1.5 + (fine.matches ? 0 : input.energy * 0.8));
        // The pointer pushes only while it is over the scene, and eases off after it leaves.
        u.push.value += ((input.over ? (0.5 + input.energy) * (0.6 + intensity) : 0) - u.push.value) * 0.1;
        u.m.value.x = input.x * box.width;
        u.m.value.y = (input.y - 1) * box.height;
        renderer.render(scene, camera);
      },
      recolor,
      dispose() {
        points?.geometry.dispose();
        material.dispose();
      },
    };
  };

  // Point-cloud morph. It stands alone rather than extending the wordmark's sampling: the wordmark
  // needs three.js (133 KB more) and samples the site's own text layout at a density that varies with
  // the name, while the morph draws a fixed point count in one raw-WebGL call and lays out its own
  // name (two lines, a short form, a missing-glyph check). The two share raster(), rgb() and cased().
  const morph = async (canvas, gl, ratio) => {
    const text = [...el.children].find((child) => child.textContent.trim());
    if (!text) return 'no-poster';
    await document.fonts?.ready;
    const style = getComputedStyle(text);
    const font = (px) => `${style.fontStyle} ${style.fontWeight} ${px}px ${style.fontFamily}`;
    const name = cased(style)(text.textContent.trim().replace(/\s+/g, ' ')), words = name.split(' ');
    const [, probe] = raster(40, 40);
    probe.textAlign = 'center';
    probe.textBaseline = 'middle';
    // A glyph the fonts lack draws nothing, or the same box as an unassigned code point (U+0378).
    const shot = (c) => {
      probe.clearRect(0, 0, 40, 40);
      probe.font = font(28);
      probe.fillText(c, 20, 20);
      return probe.getImageData(0, 0, 40, 40).data.filter((_, i) => i % 4 === 3);
    };
    const box = String(shot('\u0378')), drawn = new Map();
    const glyph = (c) => {
      if (!drawn.has(c)) {
        const alpha = shot(c);
        drawn.set(c, alpha.some((a) => a) && String(alpha) !== box);
      }
      return drawn.get(c);
    };
    const renders = (s) => [...new Set(s.replace(/\s/g, ''))].every(glyph);
    const width = (line) => { probe.font = font(100); return probe.measureText(line).width / 100; };
    const halves = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')])
      .sort((x, y) => Math.max(...x.map(width)) - Math.max(...y.map(width)))[0];
    const initials = words.map((word) => [...word].find((c) => /[\p{L}\p{N}]/u.test(c)) ?? '').join('');
    const short = el.dataset.short?.trim();
    // The name on one line, else two balanced lines, else the declared short form, else the initials,
    // each at a readable size for the stage and only from glyphs the fonts render; null leaves the
    // shapes alone. The size follows the stage, not the poster's own.
    const layout = (w, h) => {
      const min = Math.max(26, h * 0.05);
      const fit = (lines) => Math.min((h * 0.28) / lines.length, ...lines.map((line) => (w * 0.88) / width(line)));
      const options = [['name', [name]], ['lines', halves], ['short', short && [short]], ['initials', [[...initials].slice(0, 4).join('').toUpperCase()]]]
        .filter(([, lines]) => lines?.[0] && renders(lines.join('')))
        .map(([form, lines]) => ({ form, lines, size: Math.floor(fit(lines)) }))
        .filter((option) => option.size >= min);
      // Two lines only when they draw the name much larger than one.
      return options[0]?.form === 'name' && options[1]?.form === 'lines' && options[0].size < options[1].size * 0.75 ? options[1] : options[0] ?? null;
    };
    // A shape for each content section after the scene's own (not the AI showcase, nor the last, the
    // contact), at most two so the short track holds each; which two, and in what order, follows the
    // name, so neighbouring sites differ.
    const after = [...document.querySelectorAll('section, [data-section]')].filter((s) => !s.contains(el) && !s.matches('.ai-showcase') && el.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING);
    const turn = [...name].reduce((sum, c) => sum + c.codePointAt(0), 0) % 3;
    const shapes = [0, 1, 2].map((i) => ['sphere', 'torus', 'cube'][(i + turn) % 3]).slice(0, clamp(after.length - 1, 1, 2));

    const program = link(gl, MORPH_VERTEX, MORPH_FRAGMENT);
    if (typeof program === 'string') return program;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const u = (n) => gl.getUniformLocation(program, n);
    const count = lean ? 5600 : 9600;
    const attribute = (n, data) => {
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      const at = gl.getAttribLocation(program, n);
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, 3, gl.FLOAT, false, 0, 0);
      return buffer;
    };
    attribute('s', Float32Array.from({ length: count * 3 }, Math.random));
    const glyphs = attribute('a', new Float32Array(count * 3));

    let steps = [], m = 0, target = 0, last = 0, w = 0, h = 0, push = 0, prev = 0;
    // The name's glyphs drawn centred on the stage, and a point placed at random on their ink.
    const sample = () => {
      const fitted = layout(w, h), position = new Float32Array(count * 3);
      let size = 2.4;
      if (fitted) {
        const [raster2d, ctx] = raster(w, h);
        ctx.font = font(fitted.size);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        fitted.lines.forEach((line, i) => ctx.fillText(line, w / 2, h / 2 + (i - (fitted.lines.length - 1) / 2) * fitted.size * 1.05));
        const data = ctx.getImageData(0, 0, raster2d.width, raster2d.height).data, ink = [];
        for (let i = 3; i < data.length; i += 4) if (data[i] > 128) ink.push(i >> 2);
        for (let i = 0; i < count && ink.length; i++) {
          const px = ink[Math.floor(Math.random() * ink.length)];
          position.set([((px % raster2d.width) + Math.random() - w / 2) / (h / 2), (h / 2 - Math.floor(px / raster2d.width) - Math.random()) / (h / 2), (Math.random() - 0.5) * 0.03], i * 3);
        }
        size = clamp(Math.sqrt(ink.length / count) * 1.3, 2, 4.5);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, glyphs);
      gl.bufferData(gl.ARRAY_BUFFER, position, gl.STATIC_DRAW);
      // Points on the name are sized to cover its ink; on the shapes, a fixed 2.6px.
      gl.uniform2f(u('size'), size * ratio(), 2.6 * ratio());
      steps = fitted ? ['name', ...shapes, 'name'] : ['sphere', 'torus', 'cube', 'sphere'];
      m = target = Math.min(m, steps.length - 1);
      el.dataset.sceneName = fitted ? fitted.form : 'primitives';
      el.dataset.sceneStep = steps[Math.round(m)];
      el.dataset.sceneDetail = `${count} points` + (fitted ? `, ${fitted.lines.length === 2 ? 'two lines' : 'one line'} at ${fitted.size}px` : '');
    };
    const recolor = () => {
      const [ink, accent] = tones(canvas);
      gl.uniform3fv(u('ink'), ink);
      gl.uniform3fv(u('acc'), accent);
    };
    el.prepend(canvas);
    recolor();
    return {
      // The canvas is the pinned stage, not the whole track.
      resize() {
        const stage = canvas.getBoundingClientRect(), dpr = ratio();
        canvas.width = Math.max(1, Math.round(stage.width * dpr));
        canvas.height = Math.max(1, Math.round(stage.height * dpr));
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(u('r'), canvas.width, canvas.height);
        if (Math.round(stage.width) !== w || Math.round(stage.height) !== h) {
          w = Math.max(1, Math.round(stage.width));
          h = Math.max(1, Math.round(stage.height));
          sample();
        }
      },
      draw(time, input) {
        const n = steps.length, box = el.getBoundingClientRect(), stage = canvas.getBoundingClientRect(), travel = box.height - stage.height;
        // Desktop steps through the track as it scrolls under the pinned stage, holding on each
        // shape; elsewhere, or without a track, a new step every 3.2s, after 5s on the name.
        if (fine.matches && travel > 1) {
          const seg = clamp((stage.top - box.top) / travel) * (n - 1), i = Math.min(Math.floor(seg), n - 2), f = clamp((seg - i - 0.2) / 0.6);
          target = i + f * f * (3 - 2 * f);
        } else if (time - last > (steps[Math.round(target)] === 'name' ? 5 : 3.2)) {
          last = time;
          if (target >= n - 1) m = target = 0;
          target++;
        }
        // Eased by elapsed time, so a throttled frame rate does not lag behind the scroll.
        const ease = 1 - Math.exp(-Math.min(0.1, time - prev) * 4);
        prev = time;
        m += (target - m) * ease;
        const i = Math.min(Math.floor(m), n - 2);
        gl.uniform1f(u('m0'), SHAPES[steps[i]]);
        gl.uniform1f(u('m1'), SHAPES[steps[i + 1]]);
        gl.uniform1f(u('mx'), m - i);
        const step = steps[Math.round(m)];
        if (el.dataset.sceneStep !== step) el.dataset.sceneStep = step;
        push += ((input.over && fine.matches ? 1 : 0) - push) * ease * 1.6;
        gl.uniform1f(u('push'), push * (0.5 + intensity));
        gl.uniform2f(u('ms'), (input.x * 2 - 1) * (w / h), input.y * 2 - 1);
        gl.uniform1f(u('t'), time);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.POINTS, 0, count);
      },
      recolor,
      dispose() {},
    };
  };

  const start = async () => {
    if (reduce.matches) return fallback('reduced-motion');
    const canvas = document.createElement('canvas');
    canvas.className = 'scene-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    // three.js needs WebGL 2. It is requested only once the context exists.
    const gl = usesThree
      ? canvas.getContext('webgl2', { alpha: kind === 'wordmark', antialias: false, depth: true, stencil: false, powerPreference: 'low-power' })
      : canvas.getContext('webgl', { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
    if (!gl) return fallback('no-webgl');

    let dead = false, frame = 0, visible = true, ticks = 0, scene = null, renderer = null, io = null, ro = null;
    const stop = (reason) => {
      if (dead) return;
      dead = true;
      cancelAnimationFrame(frame);
      io?.disconnect();
      ro?.disconnect();
      try { scene?.dispose(); renderer?.dispose(); } catch {}
      canvas.remove();
      fallback(reason);
    };
    canvas.addEventListener('webglcontextlost', () => stop('context-lost'));
    // Phones cap at 1.5x and low-end devices at 1x.
    const ratio = () => Math.min(devicePixelRatio || 1, low ? 1 : phone ? 1.5 : 2);

    if (usesThree) {
      let T;
      try { T = await loadThree(); } catch { return fallback('runtime-unavailable'); }
      if (dead) return;
      renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: kind === 'wordmark', antialias: false });
      const built = await (kind === 'gallery' ? gallery : wordmark)(T, renderer);
      if (typeof built === 'string') {
        renderer.dispose();
        return dead ? undefined : fallback(built);
      }
      if (dead) return built.dispose();
      scene = {
        resize(w, h) {
          renderer.setPixelRatio(ratio());
          renderer.setSize(w, h, false);
          // A wordmark samples its text again here, which can fail like its first sample.
          try { built.resize(w, h); } catch { stop('poster-unavailable'); }
        },
        draw: built.draw,
        recolor: built.recolor,
        dispose: built.dispose,
      };
      // After the gallery's photos, so a hero entrance that animates them stays under it.
      if (kind === 'gallery') el.append(canvas);
      else el.prepend(canvas);
    } else {
      const built = await ({ morph, constellation, dotgrid })[kind](canvas, gl, ratio);
      if (typeof built === 'string') return fallback(built);
      scene = built;
    }
    if (dead) return;

    const resize = () => {
      const box = el.getBoundingClientRect();
      scene.resize(Math.max(1, Math.round(box.width)), Math.max(1, Math.round(box.height)));
    };
    ro = new ResizeObserver(resize);
    io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      loop();
    });

    // Pointer on desktop, scroll on touch; both feed a decaying energy. progress is how far
    // the scene has moved through the viewport (0 entering at the bottom, 1 leaving at the top).
    const aim = { x: 0.5, y: 0.5 }, input = { x: 0.5, y: 0.5, energy: 0, progress: 0, over: false };
    let lastY = scrollY, progress = 0;
    addEventListener('pointermove', (event) => {
      if (dead || event.pointerType === 'touch' || !fine.matches) return;
      // A morph's pointer is over its pinned stage, not its whole track.
      const box = (kind === 'morph' ? canvas : el).getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width, y = 1 - (event.clientY - box.top) / box.height;
      input.energy = clamp(input.energy + Math.hypot(x - aim.x, y - aim.y) * 4);
      input.over = x >= 0 && x <= 1 && y >= 0 && y <= 1;
      aim.x = x; aim.y = y;
    }, { passive: true });
    const scrolled = () => {
      if (dead) return;
      input.energy = clamp(input.energy + Math.abs(scrollY - lastY) / 400);
      lastY = scrollY;
      const box = el.getBoundingClientRect();
      progress = clamp((innerHeight - box.top) / (innerHeight + box.height));
      if (fine.matches) return;
      aim.x = 0.5 + Math.sin(progress * Math.PI * 2) * 0.3;
      aim.y = 1 - progress;
    };
    addEventListener('scroll', scrolled, { passive: true });
    scrolled();
    input.progress = progress;

    const begin = performance.now();
    // Off-screen, background tabs and a finished handoff (motion.js) stop the loop; low-end
    // devices draw every other frame.
    // The section motion.js marks; keep the two selectors in step.
    const hero = el.closest('section, [data-section]') ?? el;
    const tick = (now) => {
      frame = 0;
      if (dead || !visible || document.hidden || hero.hasAttribute('data-handoff-done')) return;
      frame = requestAnimationFrame(tick);
      if (low && ticks++ % 2) return;
      input.x += (aim.x - input.x) * 0.08;
      input.y += (aim.y - input.y) * 0.08;
      input.progress += (progress - input.progress) * 0.08;
      input.energy *= 0.96;
      scene.draw((now - begin) / 1000, input);
      if (el.dataset.sceneState !== 'running') {
        el.dataset.sceneState = 'running';
        delete el.dataset.sceneFallback;
      }
    };
    const loop = () => { if (!frame && !dead) frame = requestAnimationFrame(tick); };
    document.addEventListener('visibilitychange', loop);
    new MutationObserver(loop).observe(hero, { attributes: true, attributeFilter: ['data-handoff-done'] });
    reduce.addEventListener('change', () => { if (reduce.matches) stop('reduced-motion'); });
    new MutationObserver(() => { if (!dead) { scene.recolor(); loop(); } })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-accent'] });

    resize();
    ro.observe(el);
    io.observe(el);
  };

  // After first paint: the poster is on screen before any WebGL work or three.js download starts.
  // The browser reports that paint; without paint timing, 2s after load stands in for it.
  const painted = new Promise((done) => {
    if (performance.getEntriesByType('paint').length) return done();
    setTimeout(done, 2000);
    try { new PerformanceObserver((_, observer) => { observer.disconnect(); done(); }).observe({ type: 'paint', buffered: true }); } catch { done(); }
  });
  const later = () => painted.then(() => requestAnimationFrame(() => setTimeout(() => start().catch(() => fallback('error')), 0)));
  if (document.readyState === 'complete') later();
  else addEventListener('load', later, { once: true });
})();
