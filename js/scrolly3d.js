/*
   TrackTrade: 9-scene scroll-driven 3D intro, "from one trade to the whole picture".
   One trade (the lit candle) is followed from the chart to the journal, its risk, its R multiple, the equity curve,
   the statistics, the portfolios and finally the real dashboard.

   Everything on screen is a pure function of the scroll progress p (0 to 100), so scrolling back always works.
   Models come from assets/intro.glb (source: assets/src/build_models.py). If anything fails to load, the dashboard opens.
*/
(function () {
  'use strict';

  const SEEN_KEY = 'tt_intro_seen_v2';
  const MODEL_URL = 'assets/intro.glb?v=1';
  const LOAD_LIMIT_MS = 20000;
  const CDN = {
    three:   ['https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', 'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js'],
    gltf:    ['https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js', 'https://unpkg.com/three@0.128.0/examples/js/loaders/GLTFLoader.js'],
    meshopt: ['https://cdn.jsdelivr.net/npm/meshoptimizer@0.18.1/meshopt_decoder.js', 'https://unpkg.com/meshoptimizer@0.18.1/meshopt_decoder.js'],
    lenis:   ['https://unpkg.com/lenis@1.1.18/dist/lenis.min.js', 'https://cdn.jsdelivr.net/npm/lenis@1.1.18/dist/lenis.min.js'],
  };

  // Brand palette (matches style.css tokens)
  const COL = { sunset: 0xff6129, vermillion: 0xfc3b00, green: 0x22c55e, red: 0xff4560, ink: 0x060403 };

  // Scene id, chapter name, scroll range in which its text is readable
  const SCENES = [
    { id: 'frame-1', name: 'intro.ch0Name', at: 0,  show: [-9, 5] },
    { id: 'frame-2', name: 'intro.ch1Name', at: 14, show: [11, 18] },
    { id: 'frame-3', name: 'intro.ch2Name', at: 26, show: [23, 30] },
    { id: 'frame-4', name: 'intro.ch3Name', at: 37, show: [34, 41] },
    { id: 'frame-5', name: 'intro.ch4Name', at: 50, show: [46, 54] },
    { id: 'frame-6', name: 'intro.ch5Name', at: 63, show: [60, 67] },
    { id: 'frame-7', name: 'intro.ch6Name', at: 75, show: [72, 79] },
    { id: 'frame-8', name: 'intro.ch7Name', at: 87, show: [84, 91] },
    { id: 'frame-9', name: null,            at: 97, show: [94, 99] },
  ];
  const OUTRO_AT = 98.6;

  const tr = (k, v) => (typeof window.t === 'function' ? window.t(k, v) : k);
  const $ = id => document.getElementById(id);
  const S = { phase: 'idle', finishing: false, skipping: false, run: null };
  const qs = new URLSearchParams(location.search);

  // ─── MATH ──────────────────────────────────────────────────────────────────
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const smooth = u => { u = clamp(u, 0, 1); return u * u * u * (u * (u * 6 - 15) + 10); };
  const seg = (p, a, b) => smooth((p - a) / (b - a));                        // 0 before a, 1 after b
  const within = (p, a, b, f = 2) => seg(p, a - f, a) * (1 - seg(p, b, b + f));   // fades in before a, out after b
  // piecewise track: [[p, value], ...]
  function track(p, keys) {
    if (p <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (p <= keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], seg(p, keys[i - 1][0], keys[i][0]));
    return keys[keys.length - 1][1];
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const markSeen = () => { try { localStorage.setItem(SEEN_KEY, '1'); } catch (_) {} };
  function shouldPlay() {
    const mm = q => window.matchMedia && window.matchMedia(q).matches;
    if (mm('(prefers-reduced-motion: reduce)')) return false;
    if (navigator.connection && navigator.connection.saveData) return false;
    if (qs.get('intro') === '1') return true;
    try { return localStorage.getItem(SEEN_KEY) !== '1'; } catch (_) { return true; }
  }

  // ─── LOADING (mirror fallback, real progress, Lenis optional) ──────────────
  function loadScript(src, timeout = 9000) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      const t = setTimeout(() => { s.remove(); reject(new Error('timeout: ' + src)); }, timeout);
      s.src = src; s.async = true;
      s.onload  = () => { clearTimeout(t); resolve(); };
      s.onerror = () => { clearTimeout(t); s.remove(); reject(new Error('failed: ' + src)); };
      document.head.appendChild(s);
    });
  }
  async function loadFirst(urls) {
    let last;
    for (const u of urls) { try { await loadScript(u); return; } catch (e) { last = e; } }
    throw last;
  }
  async function loadAssets(tick) {
    const need = (has, urls) => (has() ? Promise.resolve() : loadFirst(urls)).then(tick);
    const fonts = Promise.race([
      document.fonts && document.fonts.load ? Promise.all(['700 48px "Noto Sans Thai"', '700 48px Inter'].map(f => document.fonts.load(f, 'กA1'))).catch(() => {}) : Promise.resolve(),
      new Promise(r => setTimeout(r, 2500)),
    ]).then(tick);
    const model = () => fetch(MODEL_URL).then(r => { if (!r.ok) throw new Error('model ' + r.status); return r.arrayBuffer(); });
    const bytes = model().catch(model).then(b => { tick(); return b; });   // one retry
    bytes.catch(() => {});   // reported by the await below
    await Promise.all([
      need(() => window.THREE, CDN.three).then(() => need(() => THREE.GLTFLoader, CDN.gltf)),
      need(() => window.MeshoptDecoder, CDN.meshopt),
      // optional, so it never holds the intro back for long
      Promise.race([loadFirst(CDN.lenis), new Promise((_, rej) => setTimeout(() => rej(new Error('slow')), 3000))])
        .catch(() => console.warn('Lenis unavailable, using native scroll')).then(tick),
      fonts,
    ]);
    const loader = new THREE.GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
    const buf = await bytes;
    const gltf = await new Promise((res, rej) => loader.parse(buf, '', res, rej));
    return bakeModels(gltf.scene);
  }

  // The file stores compact integers plus a node transform. Turn each mesh into plain floats in model space.
  function bakeModels(root) {
    const out = {}, v = new THREE.Vector3();
    root.updateMatrixWorld(true);
    root.traverse(o => {
      if (!o.isMesh) return;
      const read = (attr, fn) => {
        const a = o.geometry.attributes[attr]; if (!a) return null;
        const arr = a.array || a.data.array;
        const k = a.normalized ? { Int8Array: 127, Uint8Array: 255, Int16Array: 32767, Uint16Array: 65535 }[arr.constructor.name] || 1 : 1;
        const n = a.itemSize, f = new Float32Array(a.count * n);
        for (let i = 0; i < a.count; i++) {
          v.set(a.getX(i) / k, a.getY(i) / k, n > 2 ? a.getZ(i) / k : 0); fn && fn(v);
          f[i * n] = v.x; f[i * n + 1] = v.y; if (n > 2) f[i * n + 2] = v.z;
        }
        return new THREE.BufferAttribute(f, n);
      };
      const nm = new THREE.Matrix3().getNormalMatrix(o.matrixWorld), g = new THREE.BufferGeometry();
      g.setAttribute('position', read('position', p => p.applyMatrix4(o.matrixWorld)));
      g.setAttribute('normal', read('normal', n => n.applyMatrix3(nm).normalize()));
      const uv = read('uv'); if (uv) g.setAttribute('uv', uv);
      if (o.geometry.index) g.setIndex(new THREE.BufferAttribute(new Uint32Array(o.geometry.index.array), 1));
      out[o.name] = { geometry: g, map: o.material && o.material.map };
    });
    ['coin_body', 'coin_edge', 'coin_face', 'coin_trim', 'coin_mark', 'coin_outline', 'candle_body', 'candle_wick', 'card']
      .forEach(n => { if (!out[n]) throw new Error('model part missing: ' + n); });
    out.candle_wick.geometry.rotateX(Math.PI / 2);
    return out;
  }

  // ─── TRADE DATA ────────────────────────────────────────────────────────────
  const BUCKETS = 27;   // candles available for the equity curve
  const SAMPLE_PNL = [180, -100, 140, -100, -90, 210, 160, -100, -110, 190, -100, 230, 150, -100, 170, -120, -100, -90, 220, 160, -100, 180, -100, 240, -80, 150, 190];

  // Live numbers when there are trades, sample numbers otherwise
  function getStoryMetrics() {
    const trades = typeof getActiveTrades === 'function' ? getActiveTrades() : [];
    const ports = typeof portfolios !== 'undefined' && Array.isArray(portfolios) ? portfolios : [];
    const sample = !trades.length || typeof pnl !== 'function';
    const money = n => `${n < 0 ? '-' : ''}${Math.round(Math.abs(n)).toLocaleString('en-US')}`;

    const list = sample ? SAMPLE_PNL : [...trades].sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).map(pnl);
    const winRate = list.filter(v => v > 0).length / list.length * 100;
    const grossW = list.reduce((s, v) => s + Math.max(0, v), 0), grossL = Math.abs(list.reduce((s, v) => s + Math.min(0, v), 0));
    const profitFactor = grossL ? (grossW / grossL).toFixed(2) : (grossW ? 'INF' : '0.00');
    let bal = 0, peak = 0, maxDD = 0;
    const curve = list.map(v => { bal += v; peak = Math.max(peak, bal); maxDD = Math.max(maxDD, peak - bal); return bal; });

    // balance after each bucket of consecutive trades, starting from 0
    const n = Math.min(BUCKETS, curve.length), equity = [0];
    for (let i = 1; i <= n; i++) equity.push(curve[Math.round(i * curve.length / n) - 1]);

    const fallback = [['Main', 11240, 12.4], ['Prop Firm', 102350, 2.4], ['Demo', 9870, -1.3]];
    const accounts = ports.length && typeof portfolioStats === 'function'
      ? [...ports].sort((a, b) => (b === activePort()) - (a === activePort())).slice(0, 3).map(p => {
          const st = portfolioStats(p); let b = 0;
          return { name: String(p.name || ''), bal: st.bal, ret: st.ret, line: [0, ...[...(p.trades || [])].sort((x, y) => String(x.date || '').localeCompare(String(y.date || ''))).map(t => (b += pnl(t)))] };
        })
      : fallback.map(([name, b, ret], k) => ({ name, bal: b, ret, line: SAMPLE_PNL.slice(k * 5, k * 5 + 14).reduce((a, v) => [...a, a[a.length - 1] + v * (k === 2 ? 0.2 : 1) - (k === 2 ? 20 : 0)], [0]) }));
    const winShare = grossW + grossL ? grossW / (grossW + grossL) : 0.5;
    return { sample, winRate: `${winRate.toFixed(1)}%`, winPct: winRate / 100, profitFactor, winShare, maxDD: maxDD >= 0.5 ? '-' + money(maxDD) : '0', equity, accounts };
  }
  function activePort() { return typeof getActivePortfolio === 'function' ? getActivePortfolio() : null; }

  // ─── LOOK: one studio shader ───────────────────────────────────────────────
  // Light comes from a few soft boxes evaluated in the shader, so there is no environment map to build or sample.
  // [colour, strength, width, height, position]
  const SOFT_BOXES = [
    [0xfff1e6, 7.0, 7, 1.3, [0, 6, 2.5]],       // overhead strip
    [0xff6a30, 8.0, 1.1, 8, [-6, 1, 0.5]],      // warm side
    [0xffffff, 4.6, 0.7, 6, [5.5, 1.5, 2.5]],   // neutral side
    [0xff4a10, 3.0, 9, 1.0, [0, 0.6, -6]],      // ember horizon
    [0xe6d3c6, 1.35, 13, 6, [0, 2.2, 8]],          // faint front fill
  ];
  const lin = hex => new THREE.Color(hex).convertSRGBToLinear();

  function studioGLSL() {
    const f = n => n.toFixed(4), v3 = a => `vec3(${a.map(f).join(',')})`;
    const lines = SOFT_BOXES.map(([hex, k, w, h, pos]) => {
      const n = new THREE.Vector3(...pos), d = n.length(); n.normalize();
      const u = new THREE.Vector3(0, 1, 0).cross(n).normalize(), v = n.clone().cross(u), c = lin(hex).multiplyScalar(k);
      return `c += ${v3(c.toArray())} * softBox(r, ${v3(n.toArray())}, ${v3(u.toArray())}, ${v3(v.toArray())}, vec2(${f(w / 2 / d)}, ${f(h / 2 / d)}), s);`;
    });
    return `
      float softBox(vec3 r, vec3 n, vec3 u, vec3 v, vec2 h, float s) {
        float t = dot(r, n); if (t < 0.05) return 0.0;
        vec2 p = abs(vec2(dot(r, u), dot(r, v))) / t;
        vec2 e = 1.0 - smoothstep(max(h - s, 0.0), h + s, p);
        vec2 k = h / (h + s * 0.38);
        return e.x * e.y * k.x * k.y;
      }
      vec3 studio(vec3 r, float rough) {
        float s = 0.015 + rough * 0.85;
        vec3 c = mix(vec3(0.045, 0.034, 0.029), vec3(0.200, 0.152, 0.130), smoothstep(-0.6, 1.0, r.y));
        ${lines.join('\n        ')}
        return c;
      }`;
  }

  const VERT = `
    varying vec3 vN, vW, vP, vLN; varying vec2 vUv2;
    #ifdef INSTANCED
      attribute vec4 aTint; varying vec4 vTint;      // rgb = base colour, a = glow
    #endif
    vec3 turn(mat4 m, vec3 n) { mat3 r = mat3(m); return r * (n / vec3(dot(r[0], r[0]), dot(r[1], r[1]), dot(r[2], r[2]))); }
    void main() {
      vec4 p = vec4(position, 1.0); vec3 n = normal; vP = position; vLN = normal; vUv2 = uv;
      #ifdef INSTANCED
        p = instanceMatrix * p; n = turn(instanceMatrix, n); vTint = aTint;
      #endif
      vec4 w = modelMatrix * p; vW = w.xyz; vN = turn(modelMatrix, n);
      gl_Position = projectionMatrix * viewMatrix * w;
    }`;
  const fragment = () => `
    varying vec3 vN, vW, vP, vLN; varying vec2 vUv2;
    #ifdef INSTANCED
      varying vec4 vTint;
    #endif
    uniform vec3 uCol, uEmi, uInk; uniform float uMetal, uRough, uOp, uMirror, uSink; uniform vec2 uFog;
    #ifdef SPUN
      uniform sampler2D uAO; uniform mat3 uSpin;
    #endif
    #ifdef CARD
      uniform sampler2D uMap; uniform vec2 uSize; uniform float uMapK, uReveal;
    #endif
    ${studioGLSL()}
    void main() {
      vec3 V = normalize(cameraPosition - vW), N = normalize(vN), R = reflect(-V, N);
      if (uMirror > 0.5) { R.y = -R.y; N.y = -N.y; V.y = -V.y; }
      vec3 col = uCol, emi = uEmi;
      #ifdef INSTANCED
        col = vTint.rgb; emi = vTint.rgb * vTint.a;
      #endif
      float nv = clamp(dot(N, V), 0.0, 1.0), fr = pow(1.0 - nv, 5.0) * (1.0 - uRough * 0.7);
      vec3 F0 = mix(vec3(0.04), col, uMetal);
      vec3 c = studio(R, uRough) * (F0 + (1.0 - F0) * fr);
      float key = max(dot(N, vec3(0.377, 0.754, 0.538)), 0.0), rim = max(dot(N, vec3(-0.768, 0.384, -0.512)), 0.0);
      c += col * (1.0 - uMetal) * (vec3(0.16, 0.13, 0.12) + vec3(0.62, 0.50, 0.43) * key + vec3(0.50, 0.12, 0.03) * rim);
      #ifdef SPUN
        // spun metal: highlights stretched across concentric grooves
        float ao = texture2D(uAO, vUv2).g;
        vec3 T = normalize(uSpin * vec3(-vP.y, vP.x, 0.0) + 1e-5);
        float a1 = dot(T, normalize(vec3(0.222, 0.888, 0.400) + V)), a2 = dot(T, normalize(vec3(-0.919, 0.230, 0.322) + V));
        c = c * ao + ao * ao * (vec3(0.34, 0.275, 0.235) * pow(1.0 - a1 * a1, 46.0) + vec3(0.37, 0.105, 0.03) * pow(1.0 - a2 * a2, 70.0));
      #endif
      c += emi;
      c = mix(c, uInk, smoothstep(uFog.x, uFog.y, distance(cameraPosition, vW)));
      gl_FragColor = vec4(c, uOp);
      #include <tonemapping_fragment>
      #include <encodings_fragment>
      #ifdef CARD
        if (vLN.z > 0.5) {
          vec2 q = vP.xy / uSize + 0.5; vec4 t = texture2D(uMap, q);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, t.rgb, t.a * uMapK * smoothstep(uReveal, uReveal - 0.06, 1.0 - q.y));
        }
      #endif
      if (uMirror > 0.5) gl_FragColor.a *= 0.40 * smoothstep(-uSink, 0.0, vW.y);
    }`;

  // ─── SMALL HELPERS ─────────────────────────────────────────────────────────
  function radialTexture(stops) {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    stops.forEach(s => r.addColorStop(s[0], s[1])); g.fillStyle = r; g.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }
  function roundRect(g, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  function cardTexture(w, h) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
  }
  // Card with rounded corners and a small bevel. Front faces +z. Used for dashboard tiles of any size.
  function slabGeometry(w, h, depth, corner, edge) {
    const d = depth / 2, prof = [[edge, -d], [0, -d + edge], [0, d - edge], [edge, d]], per = 7, pos = [], idx = [], ring = [];
    prof.forEach(([inset, z]) => [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]].forEach(([sx, sy, a0]) => {
      for (let i = 0; i <= per; i++) {
        const a = (a0 + 90 * i / per) * Math.PI / 180, r = corner - inset;
        pos.push(sx * (w / 2 - corner) + r * Math.cos(a), sy * (h / 2 - corner) + r * Math.sin(a), z);
      }
    }));
    const n = 4 * (per + 1);
    for (let k = 0; k < prof.length - 1; k++) for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, a = k * n, b = a + n; idx.push(a + i, a + j, b + j, a + i, b + j, b + i);
    }
    for (let i = 1; i < n - 1; i++) { ring.push((prof.length - 1) * n, (prof.length - 1) * n + i, (prof.length - 1) * n + i + 1); ring.push(0, i + 1, i); }
    let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx.concat(ring));
    g = g.toNonIndexed(); g.computeVertexNormals(); return g;
  }

  const fontOf = (px, weight = 700) => `${weight} ${px}px "Noto Sans Thai", Inter, system-ui, sans-serif`;

  // First layer of a computed background-image list
  function topLayer(v) {
    let depth = 0;
    for (let i = 0; i < v.length; i++) { if (v[i] === '(') depth++; else if (v[i] === ')' && --depth === 0) return v.slice(0, i + 1); }
    return v;
  }

  // CSS blends gradient colours premultiplied by alpha, canvas does not. Extra stops in between make both look the same.
  function addCssStops(gr, stops) {
    const parse = c => (/^rgb/.test(c) ? (c.match(/[\d.]+/g) || []).map(Number) : null);
    stops.forEach(([at, c], i) => {
      gr.addColorStop(at, c); if (!i) return;
      const a = parse(stops[i - 1][1]), b = parse(c), from = stops[i - 1][0]; if (!a || !b) return;
      const aa = a[3] ?? 1, ba = b[3] ?? 1; if (aa === ba) return;
      for (let k = 1; k < 8; k++) { const u = k / 8, al = lerp(aa, ba, u), ch = j => Math.round(lerp(a[j] * aa, b[j] * ba, u) / (al || 1)); gr.addColorStop(lerp(from, at, u), `rgba(${ch(0)},${ch(1)},${ch(2)},${al})`); }
    });
  }

  // Paints a real dashboard card (backgrounds, text, charts) so the 3D tile can hand over to it without a jump
  function paintDomCard(el, tex, scale) {
    const R = el.getBoundingClientRect(), cv = tex.image, g = cv.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(scale, 0, 0, scale, -R.left * scale, -R.top * scale);
    const visible = c => c && !/^transparent$|, 0\)$/.test(c);
    g.fillStyle = document.documentElement.classList.contains('light') ? '#f6f4f2' : '#07080c'; g.fillRect(R.left, R.top, R.width, R.height);
    const walk = (node, alpha) => {
      const cs = getComputedStyle(node); if (cs.display === 'none') return;
      const r = node.getBoundingClientRect(), a = alpha * parseFloat(cs.opacity || 1); if (!r.width || a < 0.03) return;
      g.globalAlpha = a;
      const rad = parseFloat(cs.borderTopLeftRadius) || 0, clip = (cs.webkitBackgroundClip || cs.backgroundClip) === 'text';
      const fills = [visible(cs.backgroundColor) && cs.backgroundColor], layer = topLayer(cs.backgroundImage), stops = /^linear-gradient/.test(layer) ? [...layer.matchAll(/((?:rgba?|color|oklab|oklch)\([^)]*\))(?:\s+([\d.]+)%)?/g)] : [];
      if (stops.length > 1) { const deg = parseFloat((/\(([\d.]+)deg/.exec(layer) || [0, 180])[1]) * Math.PI / 180, L = (Math.abs(r.width * Math.sin(deg)) + Math.abs(r.height * Math.cos(deg))) / 2;
        const mx = r.left + r.width / 2, my = r.top + r.height / 2, gr = g.createLinearGradient(mx - Math.sin(deg) * L, my + Math.cos(deg) * L, mx + Math.sin(deg) * L, my - Math.cos(deg) * L); addCssStops(gr, stops.map((c, i) => [c[2] ? clamp(c[2] / 100, 0, 1) : i / (stops.length - 1), c[1]])); fills.push(gr); }
      if (!clip) fills.forEach(c => { if (c) { roundRect(g, r.left, r.top, r.width, r.height, rad); g.fillStyle = c; g.fill(); } });
      const bw = parseFloat(cs.borderTopWidth);
      if (bw > 0 && cs.borderTopStyle !== 'none' && visible(cs.borderTopColor)) {
        g.strokeStyle = cs.borderTopColor; g.lineWidth = bw;
        if (parseFloat(cs.borderBottomWidth) > 0) roundRect(g, r.left + bw / 2, r.top + bw / 2, r.width - bw, r.height - bw, rad);
        else { g.beginPath(); g.moveTo(r.left, r.top + bw / 2); g.lineTo(r.right, r.top + bw / 2); }
        g.stroke();
      }
      if (node.tagName === 'CANVAS') { try { if (node.width) g.drawImage(node, r.left, r.top, r.width, r.height); } catch (_) {} return; }
      if (node.tagName.toLowerCase() === 'svg') {
        const copy = node.cloneNode(true), im = new Image(); copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); copy.setAttribute('width', r.width); copy.setAttribute('height', r.height); copy.style.color = cs.color;
        im.onload = () => { g.globalAlpha = a; g.drawImage(im, r.left, r.top, r.width, r.height); tex.needsUpdate = true; };
        im.src = 'data:image/svg+xml,' + encodeURIComponent(new XMLSerializer().serializeToString(copy)); return;
      }
      node.childNodes.forEach(ch => {
        if (ch.nodeType === 1) { walk(ch, a); return; }
        if (ch.nodeType !== 3 || !ch.data.trim()) return;
        g.globalAlpha = a; g.fillStyle = visible(cs.color) && !clip ? cs.color : '#ffffff'; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
        g.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        if ('letterSpacing' in g) g.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
        const range = document.createRange(), rows = []; let row = null;
        range.selectNodeContents(ch);
        const draw = (txt, x, y) => g.fillText(cs.textTransform === 'uppercase' ? txt.toUpperCase() : txt, x, y + g.measureText('Ag').fontBoundingBoxAscent);
        if (range.getClientRects().length < 2) { const q = range.getBoundingClientRect(); draw(ch.data.replace(/\s+/g, ' ').trim(), q.left, q.top); return; }
        for (let i = 0; i < ch.data.length; i++) {       // wrapped text: collect one string per visual line
          range.setStart(ch, i); range.setEnd(ch, i + 1); const q = range.getBoundingClientRect(); if (!q.height) continue;
          if (!row || Math.abs(q.top - row.y) > 4) rows.push(row = { x: q.left, y: q.top, s: '' });
          row.s += ch.data[i];
        }
        rows.forEach(o => draw(o.s.trim(), o.x, o.y));
      });
    };
    walk(el, 1); tex.needsUpdate = true;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  //  WORLD
  // ═══════════════════════════════════════════════════════════════════════════
  const R = 1.55;                                        // coin radius in the model file
  const LIT = 3, N = BUCKETS + LIT;                      // the followed trade is candle 3, which becomes the first bucket
  const X6 = 15, X7 = 24.5, X8 = 35, Y8 = 3.2, D8 = 10;  // where the later scenes stand
  const FOV = 26, TAN = Math.tan(FOV / 2 * Math.PI / 180);
  const TRADE = { entry: 1.3, exit: 2.2, sl: 0.8, tp: 2.3 };   // world heights, same proportions as the sample prices below
  const EXAMPLE = { entry: '2,640.00', exit: '2,658.00', sl: '2,630.00', tp: '2,660.00', size: '0.10 lot' };

  function buildWorld(run, models, dpr) {
    const { canvas } = run;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dpr));
    renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    renderer.autoClear = false; renderer.setClearColor(COL.ink, 1);
    const scene = new THREE.Scene(), world = new THREE.Group(), camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 120);
    scene.add(world);

    const shared = { uInk: { value: lin(COL.ink) }, uFog: { value: new THREE.Vector2(10, 26) }, uMirror: { value: 0 }, uSink: { value: 2.6 } };
    const frag = fragment(), studioMats = [];
    const studio = (hex, metal, rough, { emi = 0, defines = {}, uniforms = {} } = {}) => {
      const m = new THREE.ShaderMaterial({
        vertexShader: VERT, fragmentShader: frag, defines,
        uniforms: { ...shared, uCol: { value: lin(hex) }, uEmi: { value: lin(hex).multiplyScalar(emi) }, uMetal: { value: metal }, uRough: { value: rough }, uOp: { value: 1 }, ...uniforms },
      });
      studioMats.push(m); return m;
    };
    const reflect = o => { o.traverse(c => c.layers.enable(1)); return o; };   // layer 1 is drawn again, upside down, as the floor reflection
    const show = (o, mat, v) => { o.visible = v > 0.004; if (mat.uniforms) mat.uniforms.uOp.value = v; else mat.opacity = v; };

    // Backdrop: one full-screen pass with a horizon glow, dithered so the dark gradient does not band
    const bd = { uGlow: { value: new THREE.Vector3(0.7, 0.5, 1) }, uAsp: { value: 1 } };
    const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false, uniforms: bd,
      vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }',
      fragmentShader: `varying vec2 v; uniform vec3 uGlow; uniform float uAsp;
        float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main() {
          vec2 d = (v - uGlow.xy) * vec2(uAsp, 1.0);
          vec3 c = vec3(0.0235, 0.0157, 0.0118) + uGlow.z * (vec3(0.186, 0.053, 0.0136) * exp(-dot(d, d) * 5.5) + vec3(0.143, 0.041, 0.0102) * exp(-abs(d.y) * 9.0 - d.x * d.x * 0.9));
          gl_FragColor = vec4(c + (h(gl_FragCoord.xy) - 0.5) / 190.0, 1.0);
        }` }));
    backdrop.frustumCulled = false; backdrop.renderOrder = -10; scene.add(backdrop);

    // ── Coin ──
    const spin = { value: new THREE.Matrix3() };
    const mBody = studio(0x4a4340, 1, 0.24), mTrim = studio(0xff8a55, 1, 0.2);
    const coinMats = {
      coin_body: mBody, coin_edge: mBody, coin_trim: mTrim, coin_outline: mTrim,
      coin_face: studio(0x5a504b, 1, 0.5, { defines: { SPUN: 1 }, uniforms: { uAO: { value: models.coin_face.map }, uSpin: spin } }),
      coin_mark: studio(0xff4a14, 0.3, 0.3, { emi: 0.16 }),
    };
    const coin = new THREE.Group(), coinRoll = new THREE.Group(); coin.add(coinRoll); world.add(coin);
    let coinFace = null;
    Object.keys(coinMats).forEach(n => { const o = new THREE.Mesh(models[n].geometry, coinMats[n]); coinRoll.add(o); if (n === 'coin_face') coinFace = o; });
    reflect(coin);

    // ── Instanced blocks: candles (1 to 5) and the bars of scene 6 ──
    const m4 = new THREE.Matrix4(), vp = new THREE.Vector3(), q0 = new THREE.Quaternion(), vs = new THREE.Vector3();
    const blocks = (geo, count) => {
      const g = geo.clone(), tint = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4); g.setAttribute('aTint', tint);
      const o = new THREE.InstancedMesh(g, mBlock, count); o.frustumCulled = false; o.userData.tint = tint; world.add(reflect(o)); return o;
    };
    const mBlock = studio(0xffffff, 0.72, 0.36, { defines: { INSTANCED: 1 } });
    const put = (o, i, x, y, z, sx, sy, sz) => { m4.compose(vp.set(x, y, z), q0, vs.set(Math.max(sx, 1e-4), Math.max(sy, 1e-4), Math.max(sz, 1e-4))); o.setMatrixAt(i, m4); };
    const tintTo = (o, i, a, b, u, glow) => { o.userData.tint.setXYZW(i, lerp(a.r, b.r, u), lerp(a.g, b.g, u), lerp(a.b, b.b, u), glow); };
    const bodies = blocks(models.candle_body.geometry, N), wicks = blocks(models.candle_wick.geometry, N), bars = blocks(models.candle_body.geometry, 14);
    const cGraphite = lin(0x766c66), cHot = lin(0xff4a10), cLoss = lin(0x6b615b), cRed = lin(COL.red);

    // price history of scene 1
    const rnd = mulberry32(23), history = []; let price = 1.05;
    for (let i = 0; i < N; i++) {
      let o = price, c;
      if (i === LIT) { o = TRADE.entry; c = TRADE.exit; }
      else { const up = rnd() > 0.36, h = 0.16 + rnd() * 0.4; c = clamp(price + (up ? h : -h * 0.95), 0.6, 3.1); }
      price = c; history.push({ x: (i - LIT) * 0.47, z: -(i - LIT) * 0.16, y: (o + c) / 2, h: Math.max(0.1, Math.abs(c - o)), w: Math.abs(c - o) + (i === LIT ? 0.55 : 0.25 + rnd() * 0.5) });
    }

    // ── Equity line of scene 5 ──
    const cut = { value: 0 }, lineOp = { value: 1 };
    const glowMat = solid => new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uCut: cut, uOp: lineOp },
      vertexShader: 'attribute float aK; varying float vK, vX; void main() { vK = aK; vX = position.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying float vK, vX; uniform float uCut, uOp;
        void main() { if (vX > uCut) discard; float head = exp(-(uCut - vX) * 3.0);
          gl_FragColor = vec4(mix(vec3(1.0, 0.46, 0.22), vec3(1.0, 0.86, 0.74), head), uOp * ${solid ? '1.0' : 'vK * vK * 0.30'}); }` });
    const line = new THREE.Mesh(new THREE.BufferGeometry(), glowMat(true)), curtain = new THREE.Mesh(new THREE.BufferGeometry(), glowMat(false));
    line.frustumCulled = curtain.frustumCulled = false; line.renderOrder = 7; curtain.renderOrder = 6; world.add(line, curtain);

    // ── Scenes 3 and 4: risk and reward zones, then blocks of R ──
    const box = new THREE.BoxGeometry(1, 1, 1), edgeGeo = new THREE.EdgesGeometry(box);
    const zone = hex => {
      const g = new THREE.Group(), fill = new THREE.MeshBasicMaterial({ color: lin(hex), transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
      const edge = new THREE.LineBasicMaterial({ color: lin(hex), transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
      g.add(new THREE.Mesh(box, fill), new THREE.LineSegments(edgeGeo, edge)); g.renderOrder = 4; world.add(g); return { g, fill, edge };
    };
    const zRisk = zone(COL.red), zGain = zone(COL.green);
    const rBlock = (hex, emi) => { const m = studio(hex, 0.55, 0.3, { emi }), o = new THREE.Mesh(models.candle_body.geometry, m); world.add(reflect(o)); return { o, m }; };
    const rRisk = rBlock(0xd8344c, 0.16), rOne = rBlock(0x22a858, 0.16), rRest = rBlock(0x22a858, 0.16);

    // ── Scene 6: win rate ring around the coin ──
    const ring = new THREE.Group(); world.add(ring);
    const arcMesh = (r0, r1, hex) => { const m = new THREE.MeshBasicMaterial({ color: lin(hex), transparent: true, opacity: 0, side: THREE.DoubleSide, toneMapped: false }); const o = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 200, 1, Math.PI / 2, -Math.PI * 2), m); ring.add(o); return o; };
    const arcTrack = arcMesh(R + 0.17, R + 0.23, 0x4a3d36), arcFill = arcMesh(R + 0.13, R + 0.27, 0xff6a30); arcFill.position.z = 0.02;

    // ── Cards: the journal entry (2) and the portfolios (7) ──
    const CARD_W = 1.586, CARD_H = 1;
    const cardGeo = models.card.geometry;
    const makeCard = (geo, w, h, tex, hex) => {
      const m = studio(hex, 0.75, 0.34, { defines: { CARD: 1 }, uniforms: { uMap: { value: tex }, uSize: { value: new THREE.Vector2(w, h) }, uMapK: { value: 1 }, uReveal: { value: 1.1 } } });
      const o = new THREE.Mesh(geo, m); world.add(reflect(o)); return { o, m, tex };
    };
    const journal = makeCard(cardGeo, CARD_W, CARD_H, cardTexture(952, 600), 0x6a5f59);
    const accounts = [0, 1, 2].map(i => makeCard(cardGeo, CARD_W, CARD_H, cardTexture(952, 600), i ? 0x6a5f59 : 0xd2481a));

    function paintJournal() {
      const c = journal.tex.image, g = c.getContext('2d'), W = c.width; g.clearRect(0, 0, W, c.height);
      g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#fbf6f2'; g.font = fontOf(50); g.fillText('XAUUSD', 60, 82);
      g.font = fontOf(30); const lw = g.measureText('LONG').width; roundRect(g, W - 60 - lw - 40, 54, lw + 40, 56, 14); g.fillStyle = 'rgba(34,197,94,.18)'; g.fill(); g.fillStyle = '#4ade80'; g.fillText('LONG', W - 80 - lw, 84);
      [['Entry', EXAMPLE.entry], ['Exit', EXAMPLE.exit], ['Size', EXAMPLE.size], [tr('intro.cardReason'), tr('intro.cardReasonVal')]].forEach(([k, v], i) => {
        const y = 196 + i * 102; g.strokeStyle = 'rgba(255,255,255,.10)'; g.lineWidth = 2; g.beginPath(); g.moveTo(60, y - 50); g.lineTo(W - 60, y - 50); g.stroke();
        g.textAlign = 'left'; g.font = fontOf(34, 500); g.fillStyle = '#b3a69e'; g.fillText(k, 60, y);
        g.textAlign = 'right'; g.font = fontOf(38, 600); g.fillStyle = '#fbf6f2'; g.fillText(v, W - 60, y, W * 0.62);
      });
      journal.tex.needsUpdate = true;
    }
    function paintAccounts(list) {
      accounts.forEach((card, i) => {
        const a = list[i], c = card.tex.image, g = c.getContext('2d'), W = c.width, H = c.height; card.used = !!a; g.clearRect(0, 0, W, H); if (!a) return;
        g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#fbf6f2'; g.font = fontOf(46); g.fillText(a.name, 60, 84, W * 0.55);
        const up = a.ret >= 0, txt = `${up ? '+' : ''}${a.ret.toFixed(2)}%`; g.textAlign = 'right'; g.font = fontOf(36); g.fillStyle = up ? '#4ade80' : '#ff7a8c'; g.fillText(txt, W - 60, 86);
        g.textAlign = 'left'; g.font = fontOf(92); g.fillStyle = '#ffffff'; g.fillText(`${a.bal < 0 ? '-' : ''}$${Math.round(Math.abs(a.bal)).toLocaleString('en-US')}`, 56, 226, W - 120);
        const ys = a.line.length > 1 ? a.line : [0, 0], lo = Math.min(...ys), hi = Math.max(...ys), X = k => 60 + (W - 120) * k / (ys.length - 1), Y = v => 530 - 170 * (hi > lo ? (v - lo) / (hi - lo) : 0.5);
        g.beginPath(); ys.forEach((v, k) => (k ? g.lineTo(X(k), Y(v)) : g.moveTo(X(k), Y(v)))); g.strokeStyle = i ? '#cbbfb7' : '#ffffff'; g.lineWidth = 6; g.lineJoin = g.lineCap = 'round'; g.stroke();
        card.tex.needsUpdate = true;
      });
    }

    // ── Light on the floor, glow, dust ──
    const decal = (map, w, d, add) => {
      const m = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, toneMapped: false });
      const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); o.rotation.x = -Math.PI / 2; o.position.y = 0.004; o.renderOrder = -5; scene.add(o); return o;
    };
    const shadow = decal(radialTexture([[0, 'rgba(0,0,0,.95)'], [0.45, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,0)']]), 3.6, 0.9, false);
    const warm = radialTexture([[0, 'rgba(255,110,50,.55)'], [0.4, 'rgba(255,80,20,.16)'], [1, 'rgba(0,0,0,0)']]);
    const pool = decal(warm, 5, 2.6, true); pool.position.z = 0.4;
    const aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: warm, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false })); aura.scale.set(3.6, 4.6, 1); aura.position.set(0, 1.75, -0.2); scene.add(aura);
    const PN = 90, pp = new Float32Array(PN * 3), pr = mulberry32(77); for (let i = 0; i < PN; i++) pp.set([(pr() - 0.5) * 18, (pr() - 0.45) * 7, -6 + pr() * 11], i * 3);
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
    const dust = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.045, map: radialTexture([[0, 'rgba(255,220,195,1)'], [1, 'rgba(255,150,90,0)']]), transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending })); dust.frustumCulled = false; scene.add(dust);

    // ── Text that is attached to objects. Real HTML, so it stays sharp and follows the page language ──
    const host = $('scrolly-labels'), labels = {};
    const label = (id, cls, html, anchor = 'c') => { const e = document.createElement('div'); e.className = 'scrolly-label ' + cls; e.innerHTML = html; host.appendChild(e); labels[id] = { e, anchor, pos: new THREE.Vector3(), op: 0, last: -1 }; };
    label('tp', 'up', `<b>TP</b><span>${EXAMPLE.tp}</span>`, 'l'); label('entry', '', `<b>Entry</b><span>${EXAMPLE.entry}</span>`, 'l'); label('sl', 'down', `<b>SL</b><span>${EXAMPLE.sl}</span>`, 'l');
    label('r1', 'down big', '<b>1R</b><span data-i18n="intro.lblRisk"></span>'); label('r2', 'up big', '<b>+1.8R</b><span data-i18n="intro.lblGain"></span>');
    label('wr', 'stat', '<span>Win Rate</span><b id="sl-wr"></b>'); label('pf', 'stat', '<span>Profit Factor</span><b id="sl-pf"></b>'); label('dd', 'stat', '<span>Max Drawdown</span><b id="sl-dd"></b>');

    // ── Dashboard tiles of scenes 8 and 9 ──
    let tiles = [];
    const logo = { x: -1, y: 1, s: 0.1 };
    // where an element will be once the intro has scrolled away
    const finalRect = el => {
      const r = el.getBoundingClientRect(); let fixed = false;
      for (let n = el; n && n !== document.body; n = n.parentElement) if (getComputedStyle(n).position === 'fixed') { fixed = true; break; }
      const end = run.container.offsetHeight - canvas.clientHeight, c = run.container.getBoundingClientRect().top;
      return { x: r.left, y: fixed ? r.top : r.top - c - end, w: r.width, h: r.height };
    };
    const toWorld = (px, py) => { const W = canvas.clientWidth, H = canvas.clientHeight, k = 2 * D8 * TAN / H; return [(px - W / 2) * k, -(py - H / 2) * k, k]; };
    function buildTiles() {
      tiles.forEach(t => { world.remove(t.o); t.o.geometry.dispose(); t.m.dispose(); t.tex.dispose(); studioMats.splice(studioMats.indexOf(t.m), 1); }); tiles = [];
      const H = canvas.clientHeight, els = [...document.querySelectorAll('#metricsRow .stat-card, #bentoDashboardView .bento-card')];
      const found = els.map(el => ({ el, r: finalRect(el) })).filter(({ r }) => r.w > 60 && r.h > 40 && r.y < H - 24 && r.y + r.h > 24);
      const light = document.documentElement.classList.contains('light');
      found.slice(0, 9).forEach(({ el, r }, i) => {
        const [cx, cy, k] = toWorld(r.x + r.w / 2, r.y + r.h / 2), w = r.w * k, h = r.h * k, scale = Math.min(2, Math.max(1, window.devicePixelRatio || 1), 1600 / Math.max(r.w, r.h));
        const tex = cardTexture(Math.round(r.w * scale), Math.round(r.h * scale)); tex.generateMipmaps = true;
        try { paintDomCard(el, tex, scale); } catch (e) { console.warn('intro tile', e); }
        const t = makeCard(slabGeometry(w, h, 0.07, Math.min(0.12, h / 4), 0.012), w, h, tex, light ? 0xd8d2cc : 0x2c2a2e);
        t.home = [X8 + cx, Y8 + cy]; t.i = i; t.seed = mulberry32(i + 5)(); tiles.push(t);
      });
      const mark = [...document.querySelectorAll('.app-nav-rail .nav-logo, .logo-block .logo-mark')].find(e => e.getBoundingClientRect().width > 0);
      if (mark) { const r = finalRect(mark), [x, y, k] = toWorld(r.x + r.w / 2, r.y + r.h / 2); Object.assign(logo, { x: X8 + x, y: Y8 + y, s: Math.min(r.w, r.h) * k / (2 * R) }); }
      else { const [x, y, k] = toWorld(40, 40); Object.assign(logo, { x: X8 + x, y: Y8 + y, s: 32 * k / (2 * R) }); }
    }

    // ── Data that depends on the user's trades or the language ──
    let M = null, eqY = [];
    function refreshData() {
      M = getStoryMetrics();
      const lo = Math.min(...M.equity), hi = Math.max(...M.equity), span = hi - lo || 1; eqY = M.equity.map(v => (hi > lo ? 0.7 + 2.5 * (v - lo) / span : 1.9));
      const n = eqY.length - 1, x = i => bucketX(i, n), pts = [new THREE.Vector3(x(0) - 0.45, eqY[0], 0.24)];
      for (let i = 0; i < n; i++) pts.push(new THREE.Vector3(x(i), eqY[i + 1], 0.24));
      const path = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
      line.geometry.dispose(); curtain.geometry.dispose();
      line.geometry = new THREE.TubeGeometry(path, 200, 0.026, 6, false); line.geometry.setAttribute('aK', new THREE.BufferAttribute(new Float32Array(line.geometry.attributes.position.count).fill(1), 1));
      const P = path.getPoints(200), cp = [], ck = [], ci = []; P.forEach((v, i) => { cp.push(v.x, v.y, v.z, v.x, 0.02, v.z); ck.push(1, 0); if (i) { const a = i * 2; ci.push(a - 2, a - 1, a, a, a - 1, a + 1); } });
      const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(cp, 3)); cg.setAttribute('aK', new THREE.Float32BufferAttribute(ck, 1)); cg.setIndex(ci); curtain.geometry = cg;
      [['sl-wr', M.winRate], ['sl-pf', M.profitFactor], ['sl-dd', M.maxDD]].forEach(([id, v]) => { const e = $(id); if (e) e.textContent = v; });
      document.querySelectorAll('.scrolly-sample').forEach(e => { e.hidden = !M.sample; });
      paintJournal(); paintAccounts(M.accounts); host.querySelectorAll('[data-i18n]').forEach(e => { e.textContent = tr(e.dataset.i18n); });
      Object.values(labels).forEach(l => { l.w = 0; });
    }
    const bucketX = (i, n) => (n > 1 ? i * 8.6 / (n - 1) : 4.3);

    // ── Camera shots. d is solved so that a w × h box fills the free part of the screen, next to the text ──
    let shots = [], tall = false, coinHome = null;
    function layout() {
      const W = canvas.clientWidth || window.innerWidth, H = canvas.clientHeight || window.innerHeight, asp = W / H;
      renderer.setSize(W, H, false); bd.uAsp.value = asp; camera.aspect = asp; tall = asp < 0.95; shared.uSink.value = tall ? 1.5 : 2.6;
      const fit = (c, w, h, az, el, o = {}) => {
        const rw = tall ? 0.90 : (o.rw || 0.56), rh = tall ? 0.50 : 0.76;
        return { t: c, d: Math.max(w / 2 / (TAN * asp * rw), h / 2 / (TAN * rh)), az, el, ox: tall ? 0 : (o.ox ?? 0.36), oy: tall ? 0.36 : (o.oy ?? 0), gx: o.gx ?? (tall ? 0.5 : 0.68), gp: o.gp ?? 0.8 };
      };
      coinHome = tall ? [1.9, 3.08] : [2.36, 3.08];
      const s1 = tall ? { t: [1.78, 1.58, 3.08], d: 16.4, az: 0, el: 0.5, ox: 0, oy: 0.33, gx: 0.5, gp: 0.45 } : { t: [0.21 + Math.max(0, 1.5 - asp) * 0.5, 1.55, 3.08], d: 11.4 * Math.max(1, 1.62 / asp), az: 0, el: -1.6, ox: 0, oy: 0, gx: 0.7, gp: 1 };
      const s5 = fit([4.1, 1.85, 0], 9.8, 3.9, -15, 7, { ox: 0.27, rw: 0.62 }), s6 = tall ? fit([X6, 2.3, 0], 4.3, 6.8, 8, 3) : fit([X6, 1.35, 0], 8.0, 4.2, 10, 4, { ox: 0.24, rw: 0.56 });
      const gw = 2 * D8 * TAN * asp, gh = 2 * D8 * TAN;
      const hold = (s, p0, p1, daz, k = 0.97) => [{ p: p0, ...s }, { p: p1, ...s, az: s.az + daz, d: s.d * k }];
      shots = [
        ...hold(s1, 0, 5, 4, 0.95),
        ...hold(fit([1.45, 1.62, 0], 4.7, 2.9, 12, 3, { ox: 0.29, rw: 0.52 }), 12, 18, -7),
        ...hold(fit([1.45, 1.55, 0], 4.6, 2.6, -20, 9), 24, 30, 10),
        ...hold(fit([1.55, 1.2, 0], 4.6, 3.2, 14, 9), 35, 41, 8),
        ...hold(s5, 46, 55, 12),
        ...hold(s6, 60, 67, -14),
        ...hold(fit([X7 + 0.1, 1.55, 0], 5.6, 3.9, 20, 7), 72, 79, -10),
        ...hold(fit([X8, Y8, 0.3], gw, gh * (tall ? 1.28 : 1.04), -26, 9, { rw: 0.60, ox: 0.33, gx: 0.6, gp: 0.6 }), 84, 90, 8),
        { p: 97, t: [X8, Y8, 0], d: D8, az: 0, el: 0, ox: 0, oy: 0, gx: 0.5, gp: 0.35 },
      ];
    }

    const cam = {}, target = new THREE.Vector3(), rad = Math.PI / 180;
    function aim(p, mx, my, boot) {
      let i = shots.findIndex(s => s.p > p); if (i < 0) i = shots.length; const b = shots[Math.min(i, shots.length - 1)], a = shots[Math.max(0, i - 1)];
      const raw = a === b ? 1 : clamp((p - a.p) / (b.p - a.p), 0, 1), u = i % 2 ? raw : smooth(raw);     // drift inside a hold, ease between holds
      ['az', 'el', 'ox', 'oy', 'gx', 'gp'].forEach(k => { cam[k] = lerp(a[k], b[k], u); });
      cam.d = Math.exp(lerp(Math.log(a.d), Math.log(b.d), u)) + (1 - boot) * 1.6; target.set(lerp(a.t[0], b.t[0], u), lerp(a.t[1], b.t[1], u), lerp(a.t[2], b.t[2], u));
      const free = 1 - seg(p, 90, 96), az = (cam.az + mx * 4 * free) * rad, el = (cam.el - my * 2 * free + (1 - boot) * 4) * rad;
      camera.position.set(target.x + cam.d * Math.sin(az) * Math.cos(el), Math.max(0.12, target.y + cam.d * Math.sin(el)), target.z + cam.d * Math.cos(az) * Math.cos(el));
      camera.lookAt(target); camera.updateProjectionMatrix(); camera.projectionMatrix.elements[8] = -cam.ox; camera.projectionMatrix.elements[9] = -cam.oy;
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); camera.updateMatrixWorld();
      shared.uFog.value.set(cam.d - 0.5, cam.d + 16); bd.uGlow.value.set(cam.gx, 0.5 + cam.oy * 0.4, cam.gp);
    }

    // ── The story: every object as a function of p ──
    function pose(p, time, boot) {
      // candles: history (1), only the trade (2 to 4), equity waterfall (5)
      const nB = eqY.length - 1, toB = seg(p, 41, 47), gone5 = seg(p, 58, 62); cut.value = lerp(-1, 9.2, clamp((p - 44) / 8, 0, 1)); lineOp.value = 1 - gone5; line.visible = curtain.visible = p > 43 && p < 62;
      bodies.visible = wicks.visible = p < 62;
      if (bodies.visible) {
        for (let i = 0; i < N; i++) {
          const a = history[i], k = i - LIT, hot = i === LIT, inB = k >= 0 && k < nB;
          const out = i > LIT ? 1 - seg(p, 5 + k * 0.05, 9 + k * 0.05) : (hot ? 1 : 1 - seg(p, 20, 24));           // neighbours sink into the floor
          const rise = inB ? (hot ? toB : seg(p, 42 + k * 0.22, 45 + k * 0.22)) : 0, drop = 1 - gone5;
          let x = a.x, y = a.y, z = a.z, h = a.h, w = a.w, on = hot ? 1 : out, win = true;
          if (inB) {
            const e0 = eqY[k], e1 = eqY[k + 1]; win = e1 >= e0; const bx = bucketX(k, nB), by = (e0 + e1) / 2, bh = Math.max(0.06, Math.abs(e1 - e0));
            if (hot) { x = lerp(x, bx, toB); y = lerp(y, by, toB); h = lerp(h, bh, toB); w = lerp(w, bh, toB); }
            else if (p > 30) { x = bx; y = by; z = 0; h = bh; w = bh; on = rise; }
          } else if (p > 30) on = 0;
          on *= drop; const th = nB > 14 ? 0.27 : 0.34, yy = y * (0.25 + 0.75 * on);
          put(bodies, i, x, yy, z, th * (on > 0.01 ? 1 : 0), h * on, th * (on > 0.01 ? 1 : 0)); const wt = on > 0.01 ? 0.045 : 0; put(wicks, i, x, yy, z, wt, w * on * (1 - (p > 30 ? (hot ? toB : 1) : 0)), wt);
          const lit = hot ? 1 : (p > 30 && win ? rise : 0), from = p > 30 && !win ? cLoss : cGraphite, glow = lit * (hot ? 0.85 : 0.5);
          tintTo(bodies, i, from, cHot, lit, glow); tintTo(wicks, i, from, cHot, lit, glow);
        }
        [bodies, wicks].forEach(o => { o.instanceMatrix.needsUpdate = true; o.userData.tint.needsUpdate = true; });
      }
      const glowK = 1 - seg(p, 42, 47); aura.material.opacity = 0.5 * glowK; pool.material.opacity = 0.55 * glowK; aura.visible = pool.visible = glowK > 0.01;

      // 2: the journal entry writes itself
      const out2 = seg(p, 18.5, 23); show(journal.o, journal.m, out2 < 0.995 ? Math.min(1, seg(p, 8, 13) * 3) : 0);
      journal.o.scale.setScalar(Math.max(1e-3, 1.75 * (1 - out2))); journal.o.position.set(2.25 + (1 - seg(p, 8, 13)) * 2.6 - out2 * 0.9, 1.62, 0.35); journal.o.rotation.set(0, -0.16 - (1 - seg(p, 8, 13)) * 0.9, 0);
      journal.m.uniforms.uReveal.value = lerp(0, 1.1, clamp((p - 10.5) / 3.2, 0, 1));

      // 3: risk below the entry, reward above it
      const zx = seg(p, 20, 25), zf = 1 - seg(p, 31, 35), W3 = 2.5;
      [[zRisk, TRADE.sl, TRADE.entry], [zGain, TRADE.entry, TRADE.tp]].forEach(([z, y0, y1], i) => {
        const k = seg(p, 20 + i * 1.5, 24.5 + i * 1.5); z.g.visible = k * zf > 0.01; z.g.scale.set(Math.max(1e-3, W3 * k), y1 - y0, 0.62); z.g.position.set(-0.3 + W3 * k / 2, (y0 + y1) / 2, 0); z.fill.opacity = 0.13 * k * zf; z.edge.opacity = 0.75 * k * zf;
      });

      // 4: the same two distances, as blocks
      const U = 0.86, r4 = 1 - seg(p, 42, 45), b1 = seg(p, 30.5, 33.5), b2 = seg(p, 32, 35), b3 = seg(p, 33, 36);
      [[rRisk, 1.55, 0, U, b1], [rOne, 2.75, 0, U, b2], [rRest, 2.75, U + 0.03, U * 0.8, b3]].forEach(([b, x, y0, h, k]) => {
        b.o.visible = k * r4 > 0.01; b.o.scale.set(0.9, Math.max(1e-3, h * r4), 0.62); b.o.position.set(lerp(x === 1.55 ? 0.9 : 1.2, x, k), (y0 + h / 2) * r4 + (1 - k) * 2.2, 0); b.m.uniforms.uOp.value = Math.min(1, k * 2.5);
      });

      // 6: statistics
      const s6 = seg(p, 57, 61) * (1 - seg(p, 68, 71)), y6 = tall ? 3.55 : R + 0.02, k6 = tall ? 0.74 : 1;
      bars.visible = s6 > 0.01; ring.visible = s6 > 0.01;
      if (bars.visible) {
        const grow = k => seg(p, 57.5 + k * 0.22, 61.5 + k * 0.22) * (1 - seg(p, 68, 70.5)), px = X6 - (tall ? 1.15 : 3.05), dx = X6 + (tall ? 1.15 : 3.05);
        const hi = Math.max(M.winShare, 1 - M.winShare) || 1, H6 = tall ? 1.15 : 2.2, hw = H6 * M.winShare / hi * grow(0), hl = H6 * (1 - M.winShare) / hi * grow(2);
        put(bars, 0, px - 0.36 * k6, hw / 2, 0, 0.56 * k6, hw, 0.56 * k6); tintTo(bars, 0, cHot, cHot, 0, 0.55); put(bars, 1, px + 0.36 * k6, hl / 2, 0, 0.56 * k6, hl, 0.56 * k6); tintTo(bars, 1, cGraphite, cGraphite, 0, 0);
        // deepest fall of the balance, in red
        const e = eqY, nS = 12; let peak = e[0], pi = 0, best = 0, a = 0, b = 0; e.forEach((v, i) => { if (v > peak) { peak = v; pi = i; } if (peak - v > best) { best = peak - v; a = pi; b = i; } });
        for (let i = 0; i < nS; i++) { const at = Math.round(i * (e.length - 1) / (nS - 1)), h = (0.12 + (e[at] - 0.7) / 2.5 * 0.9) * H6 * grow(i * 0.5), fall = best > 0 && at > a && at <= b; put(bars, 2 + i, dx + (i - (nS - 1) / 2) * 0.16 * k6, h / 2, 0, 0.11 * k6, h, 0.34 * k6); tintTo(bars, 2 + i, fall ? cRed : cGraphite, cRed, 0, fall ? 0.4 : 0); }
        bars.instanceMatrix.needsUpdate = true; bars.userData.tint.needsUpdate = true;
        ring.position.set(X6, y6, 0.02); ring.rotation.y = -0.1; const ro = s6 * (1 - seg(p, 66.8, 68.2)); arcTrack.material.opacity = 0.9 * ro; arcFill.material.opacity = ro; arcFill.geometry.setDrawRange(0, 6 * Math.round(200 * clamp(M.winPct, 0, 1) * seg(p, 59, 64)));
      }

      // 7: one card per account
      accounts.forEach((c, i) => {
        const k = c.used ? seg(p, 67.5 + i * 0.9, 72 + i * 0.9) : 0, leave = seg(p, 79 + i * 0.4, 83 + i * 0.4); show(c.o, c.m, leave < 0.995 ? Math.min(1, k * 4) : 0); if (!c.o.visible) return;
        const n = accounts.filter(x => x.used).length, sp = n > 1 ? i : 0.6;
        c.o.scale.setScalar(Math.max(1e-3, 2.05 * (1 - leave))); c.o.position.set(X7 - 0.75 + sp * 0.68 + (1 - k) * 5 + leave * 3, 1.32 + sp * 0.52 + leave * 0.8, 0.95 - sp * 0.85 - leave * 2); c.o.rotation.set(0, 0.10 - (1 - k) * 1.3, 0);
      });

      // 8 and 9: the dashboard assembles, then lines up with the real one
      const flat = seg(p, 90, 96.5);
      tiles.forEach(t => {
        const k = seg(p, 79 + t.i * 0.35, 84 + t.i * 0.35); show(t.o, t.m, Math.min(1, k * 5)); if (!t.o.visible) return;
        t.o.position.set(t.home[0] + (1 - k) * (t.seed - 0.5) * 5, t.home[1] - (1 - k) * (2 + t.seed * 2), lerp((t.i % 3) * 0.14, -0.035, flat) - (1 - k) * 5); t.o.rotation.set((1 - k) * 0.9, (1 - k) * (t.seed - 0.5) * 2.4, 0);
      });

      // the coin: stands, rolls away, returns as the win rate dial, leads to the accounts, ends as the logo
      const c = coin.position, off = coinHome[0] + 10; let s = 1, ry, rz = 0;
      if (p < 30) { const k = seg(p, 4.5, 12); c.set(lerp(coinHome[0], off, k), R + 0.02, coinHome[1]); rz = -(off - coinHome[0]) * k / R; ry = lerp(-0.5 + Math.sin(time * 0.45) * 0.045 - (1 - boot) * Math.PI * 5, 0, seg(p, 4, 6.5)); coin.visible = k < 0.995; }
      else if (p < 67) { const k = seg(p, 53, 60); c.set(X6 + (tall ? 0 : (1 - k) * 2 * Math.PI * R), y6 + (tall ? (1 - k) * 5 : 0), 0); rz = tall ? 0 : (1 - k) * -2 * Math.PI; ry = -0.1 * k; s = 1; coin.visible = k > 0.005; }
      else if (p < 79) { const k = seg(p, 67.4, 73.4), x1 = X7 + (tall ? 1.35 : 2.0); s = lerp(1, 0.4, k); c.set(lerp(X6, x1, k), lerp(y6, R * s + 0.01, seg(p, 67, 69.5)), lerp(0, 1.75, k)); rz = -4 * Math.PI * k; ry = lerp(-0.1, -0.35, seg(p, 71, 74)); coin.visible = true; }
      else { const k = seg(p, 79, 85), x0 = X7 + (tall ? 1.35 : 2.0), big = Math.max(logo.s, 0.13) * 1.5; s = lerp(lerp(0.4, big, k), logo.s, flat); c.set(lerp(x0, logo.x, k), lerp(R * 0.4 + 0.01, logo.y, k) + Math.sin(k * Math.PI) * 1.1, lerp(1.75, lerp(0.9, 0.05, flat), k)); ry = lerp(-0.35, Math.PI * 2, k); coin.visible = true; }
      coin.scale.setScalar(Math.max(1e-3, s)); coin.rotation.y = ry; coinRoll.rotation.z = rz;
      shadow.position.set(c.x, 0.004, c.z); shadow.scale.setScalar(s); shadow.material.opacity = clamp(1 - (c.y - R * s) * 1.5, 0, 1); shadow.visible = coin.visible && p < 82;
      dust.position.set(target.x, target.y, target.z); dust.rotation.y = time * 0.012; dust.material.opacity = 0.5 * (1 - flat);

      // labels
      const L = (id, op, x, y, z) => { const l = labels[id]; l.op = op; l.pos.set(x, y, z); };
      const lz = zx * within(p, 25, 30.5), lx = -0.3 + W3 + 0.1; L('tp', lz, lx, TRADE.tp, 0.3); L('entry', lz, lx, TRADE.entry, 0.3); L('sl', lz, lx, TRADE.sl, 0.3);
      const l4 = within(p, 37, 41.5); L('r1', l4, 1.55, U + 0.42, 0.3); L('r2', l4, 2.75, U * 1.8 + 0.48, 0.3);
      const l6 = within(p, 61, 67, 1.5), fy = tall ? -0.42 : -0.5; L('wr', l6, X6, tall ? 1.52 : fy, 0.3); L('pf', l6, X6 - (tall ? 1.15 : 3.05), fy, 0.3); L('dd', l6, X6 + (tall ? 1.15 : 3.05), fy, 0.3);
    }

    const pv = new THREE.Vector3();
    function placeLabels() {
      const W = canvas.clientWidth, H = canvas.clientHeight;
      Object.values(labels).forEach(l => {
        if (l.op < 0.01) { if (l.last !== 0) { l.e.style.opacity = 0; l.last = 0; } return; }
        if (!l.w) { l.w = l.e.offsetWidth; l.h = l.e.offsetHeight; }
        pv.copy(l.pos).project(camera); let x = (pv.x * 0.5 + 0.5) * W, y = (-pv.y * 0.5 + 0.5) * H; if (l.anchor === 'c') x -= l.w / 2;
        x = clamp(x, 10, Math.max(10, W - l.w - 10)); l.e.style.transform = `translate3d(${x.toFixed(1)}px, ${(y - l.h / 2).toFixed(1)}px, 0)`; l.e.style.opacity = l.op.toFixed(3); l.last = 1;
      });
    }

    function draw(p, mirror) {
      const normal = pass => studioMats.forEach(m => { m.transparent = pass || m.uniforms.uOp.value < 0.999; });
      scene.updateMatrixWorld(); coinFace.updateMatrixWorld();
      renderer.clear();
      if (mirror && p < 82) {
        world.scale.y = -1; shared.uMirror.value = 1; normal(true); camera.layers.set(1); backdrop.layers.enable(1);
        spin.value.setFromMatrix4(m4.extractRotation(coinRoll.matrixWorld));
        renderer.render(scene, camera); renderer.clearDepth(); backdrop.layers.disable(1); backdrop.visible = false; world.scale.y = 1;
      }
      shared.uMirror.value = 0; normal(false); camera.layers.set(0); scene.updateMatrixWorld(); spin.value.setFromMatrix4(m4.extractRotation(coinRoll.matrixWorld));
      renderer.render(scene, camera); backdrop.visible = true;
    }

    refreshData(); layout();
    return {
      renderer, scene, camera, layout, refreshData, buildTiles, aim, pose, placeLabels, draw,
      dispose() {
        scene.traverse(o => {
          if (o.geometry) o.geometry.dispose();
          if (o.material) { const m = o.material; if (m.map) m.map.dispose(); if (m.uniforms) Object.values(m.uniforms).forEach(u => u.value && u.value.isTexture && u.value.dispose()); m.dispose(); }
        });
        renderer.dispose();
      },
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  //  UI (loader, text, chapter rail, curtain)
  // ═══════════════════════════════════════════════════════════════════════════
  function makeLoader(total) {
    const fill = $('scrolly-loader-fill'), pct = $('scrolly-loader-pct'); let done = 0;
    return function tick() {
      done = Math.min(total, done + 1); const p = Math.round((done / total) * 100);
      if (fill) fill.style.transform = `scaleX(${p / 100})`;
      if (pct) pct.textContent = p + '%';
    };
  }
  function hideLoader() {
    document.documentElement.classList.remove('intro-loading');
    const l = $('scrolly-loader'); if (l) { l.classList.add('done'); setTimeout(() => l.remove(), 700); }
  }
  function makeCurtain() {
    let c = $('scrolly-curtain');
    if (!c) { c = document.createElement('div'); c.id = 'scrolly-curtain'; c.className = 'scrolly-curtain'; document.body.appendChild(c); }
    return c;
  }

  const scrollRange = run => Math.max(1, run.container.offsetHeight - run.canvas.clientHeight);
  function goTo(run, p) {
    const y = scrollRange(run) * p / 100;
    if (run.lenis) run.lenis.scrollTo(y, { duration: 1.6 }); else window.scrollTo({ top: y, behavior: 'smooth' });
  }
  function buildRail(run) {
    const nav = $('scrolly-chapters'); if (!nav) return;
    nav.innerHTML = '';
    run.rail = SCENES.filter(s => s.name).map((s, i, all) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'ch'; b.innerHTML = '<span class="ch-t"></span>';
      b.addEventListener('click', () => goTo(run, s.at)); nav.appendChild(b);
      return { b, s, name() { b.firstChild.textContent = tr(s.name); b.setAttribute('aria-label', tr('intro.jumpChapter', { i: i + 1, n: all.length, name: tr(s.name) })); } };
    });
    run.rail.forEach(r => r.name());
  }
  function updateText(run, p) {
    let now = 0;
    SCENES.forEach((s, i) => {
      const el = run.frames[i]; if (!el) return;
      const o = within(p, s.show[0], s.show[1], 2.2); if (p >= s.show[0] - 2.2) now = i;
      if (Math.abs(o - el._o) < 0.002) return; el._o = o;
      el.style.opacity = o.toFixed(3); el.style.visibility = o > 0.01 ? 'visible' : 'hidden';
      el.style.transform = `translate3d(0, ${((p < s.at ? 1 : -1) * (1 - o) * 26).toFixed(1)}px, 0)`;
    });
    const bar = $('scrolly-progress'); if (bar) bar.style.transform = `scaleX(${(p / 100).toFixed(4)})`;
    if (now !== run.chapter) {
      run.chapter = now; const s = SCENES[now], n = SCENES.filter(x => x.name).length, live = $('scrolly-live');
      (run.rail || []).forEach((r, i) => { r.b.classList.toggle('on', i === now); if (i === now) r.b.setAttribute('aria-current', 'step'); else r.b.removeAttribute('aria-current'); });
      if (live && s.name && run.started) live.textContent = tr('intro.liveChapter', { i: now + 1, n, name: tr(s.name) });
    }
  }

  // ─── RUN ───────────────────────────────────────────────────────────────────
  const QUALITY_DPR = [2, 1.5, 1, 0.75];   // adaptive ladder, index = level. The floor reflection is off at the last step

  function start(models) {
    const container = $('scrolly-container'), canvas = $('webgl-canvas');
    const isSmall = window.matchMedia && window.matchMedia('(max-width: 700px)').matches, forced = qs.get('q');
    const level = forced !== null ? clamp(parseInt(forced, 10) || 0, 0, 3) : (isSmall || (navigator.hardwareConcurrency || 8) <= 4 ? 1 : 0);
    if (qs.get('debug')) window.__TT = S;
    const run = S.run = {
      container, canvas, raf: 0, last: performance.now(), t: 0, p: 0, ema: 1 / 60, frameCount: 0, dirtyAt: 1, chapter: -1,
      listeners: [], mouse: { x: 0, y: 0, tx: 0, ty: 0 }, q: { level, locked: forced !== null }, frames: SCENES.map(s => { const e = $(s.id); if (e) e._o = -1; return e; }),
    };
    run.sc = buildWorld(run, models, QUALITY_DPR[level]);
    buildRail(run);
    if (window.Lenis) run.lenis = new Lenis({ lerp: 0.1, smoothWheel: true });

    const on = (t, e, f, o) => { t.addEventListener(e, f, o); run.listeners.push([t, e, f, o]); };
    on(window, 'pointermove', e => { if (e.pointerType === 'touch') return; run.mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2; run.mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2; }, { passive: true });
    on(window, 'resize', () => { run.sc.layout(); run.dirtyAt = performance.now(); });
    on(window, 'keydown', e => { if (e.key === 'Escape') skip(); });
    on(canvas, 'webglcontextlost', e => { e.preventDefault(); finish({ seen: false }); });

    window.scrollTo(0, 0);
    hideLoader(); document.documentElement.classList.add('intro-rail-on');
    run.raf = requestAnimationFrame(frame);
  }

  function frame(now) {
    const run = S.run; if (!run) return;
    run.raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0, (now - run.last) / 1000)); run.last = now; run.t += dt;
    if (run.lenis) run.lenis.raf(now);
    const { sc, mouse } = run;

    run.ema += (dt - run.ema) * 0.08; run.frameCount++;
    if (!run.q.locked && run.frameCount > 50 && run.ema > 1 / 40 && run.q.level < QUALITY_DPR.length - 1) {
      run.q.level++; sc.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, QUALITY_DPR[run.q.level])); sc.layout(); run.frameCount = 0; run.ema = 1 / 60;
    }
    if (run.dirtyAt && now - run.dirtyAt > 500) { run.dirtyAt = 0; sc.buildTiles(); }

    const goal = clamp(window.scrollY / scrollRange(run) * 100, 0, 100);
    if (goal > 0.5) run.started = true;
    run.p += (goal - run.p) * (1 - Math.exp(-dt * 8)); if (Math.abs(goal - run.p) < 0.01) run.p = goal;
    mouse.x += (mouse.tx - mouse.x) * 0.06; mouse.y += (mouse.ty - mouse.y) * 0.06;

    const boot = 1 - Math.pow(2, -10 * Math.min(1, run.t / 2.6));
    sc.aim(run.p, mouse.x, mouse.y, boot); sc.pose(run.p, run.t, boot); sc.placeLabels(); updateText(run, run.p); sc.draw(run.p, run.q.level < 3);
    if (run.p >= OUTRO_AT && !run.out) outro(run);
  }

  // The tiles now sit exactly on the real cards: fade the canvas away and hand over
  function outro(run) {
    run.out = true; if (run.dirtyAt) { run.dirtyAt = 0; run.sc.buildTiles(); }
    if (run.lenis) run.lenis.stop();
    window.scrollTo(0, scrollRange(run));
    document.documentElement.classList.add('intro-out');
    run.outTimer = setTimeout(() => finish({ seen: true }), 750);
  }

  // ─── TEARDOWN & FINISH ─────────────────────────────────────────────────────
  function finish({ seen = true, jumpTop = false } = {}) {
    if (S.finishing || S.phase === 'done') return;
    S.finishing = true; S.phase = 'done';
    if (seen) markSeen();

    const container = $('scrolly-container');
    // Keep the visual position: the dashboard starts (container height - 100vh) down the page
    let carry = 0;
    if (!jumpTop && container) carry = Math.max(0, window.scrollY - Math.max(0, container.offsetHeight - window.innerHeight));

    const run = S.run;
    if (run) {
      S.run = null; cancelAnimationFrame(run.raf); clearTimeout(run.outTimer);
      run.listeners.forEach(([t, e, f, o]) => t.removeEventListener(e, f, o));
      if (run.lenis) run.lenis.destroy();
      if (run.sc) run.sc.dispose();
    }
    document.documentElement.classList.remove('intro-active', 'intro-loading', 'intro-rail-on', 'intro-out');
    container && container.remove();
    document.body.style.overflow = '';
    window.scrollTo(0, carry);
  }

  // Skip: cover with a curtain, swap, reveal. No hard cut from 3D to the dashboard
  function skip() {
    if (S.phase === 'done' || S.finishing || S.skipping) return;
    S.skipping = true;
    const cur = makeCurtain();
    requestAnimationFrame(() => cur.classList.add('on'));
    setTimeout(() => {
      finish({ seen: true, jumpTop: true });
      requestAnimationFrame(() => { cur.classList.remove('on'); setTimeout(() => cur.remove(), 600); });
    }, 300);
  }
  window.skipToDashboard = skip;

  const dirty = () => { const run = S.run; if (!run || run.out) return; run.sc.refreshData(); run.dirtyAt = performance.now(); };
  function refreshLang() { const run = S.run; if (!run) return; dirty(); (run.rail || []).forEach(r => r.name()); }
  function refreshStats() { dirty(); }

  // Prepare / boot (idempotent: auth events call this repeatedly)
  async function prepare() {
    if (S.phase !== 'idle') return;
    if (!shouldPlay()) { S.phase = 'done'; const c = $('scrolly-container'); c && c.remove(); return; }
    S.phase = 'loading';
    document.documentElement.classList.add('intro-active', 'intro-loading');
    let limit;
    try {
      const models = await Promise.race([
        loadAssets(makeLoader(6)),
        new Promise((_, rej) => { limit = setTimeout(() => rej(new Error('intro took too long to load')), LOAD_LIMIT_MS); }),
      ]);
      if (S.phase !== 'loading') return;      // skipped or torn down while loading
      start(models);
      S.phase = 'playing';
    } catch (err) {
      if (S.phase === 'done') return;
      console.warn('Intro skipped:', err);
      S.phase = 'idle'; finish({ seen: false });
    } finally { clearTimeout(limit); }
  }

  window.ScrollyIntro = { prepare, skip, refreshLang, refreshStats, metrics: getStoryMetrics, teardown: () => { if (S.phase === 'loading' || S.phase === 'playing') finish({ seen: false }); } };
})();
