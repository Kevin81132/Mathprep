/**
 * intro3d.mjs — ScholarGrid cinematic 3D opening (Three.js r170, zero build tools)
 *
 *   import { playIntro3D } from './intro3d.mjs';
 *   const { skip } = playIntro3D({ container: document.getElementById('intro'), onComplete: () => {} });
 *
 * - Everything (equations, labels, marble, doors, rose window, typography) is generated
 *   procedurally with offscreen <canvas> → CanvasTexture. No external images or fonts.
 * - The central doorway literally punches an alpha hole into the canvas, so the real page
 *   behind the canvas is revealed as the camera flies through the portal.
 */

const THREE_VERSION = '0.170.0';
const CDN = `https://esm.sh/three@${THREE_VERSION}`;
const JSM = `${CDN}/examples/jsm`;

const DURATION = 5.0; // seconds of choreography
const FADE_START = 4.55; // canvas fade-out begins here (ends at DURATION)

/* ------------------------------------------------------------------------------------------ */
/*  Dependency loading (dynamic so network / WebGL failures degrade gracefully)               */
/* ------------------------------------------------------------------------------------------ */

let depsPromise = null;
function loadDeps() {
  if (!depsPromise) {
    depsPromise = Promise.all([
      import(CDN),
      import(`${JSM}/postprocessing/EffectComposer.js`),
      import(`${JSM}/postprocessing/RenderPass.js`),
      import(`${JSM}/postprocessing/ShaderPass.js`),
      import(`${JSM}/postprocessing/UnrealBloomPass.js`),
      import(`${JSM}/postprocessing/OutputPass.js`),
      import(`${JSM}/postprocessing/Pass.js`),
      import(`${JSM}/environments/RoomEnvironment.js`),
    ]).then(([THREE, ec, rp, sp, ub, op, pass, re]) => ({
      THREE,
      EffectComposer: ec.EffectComposer,
      RenderPass: rp.RenderPass,
      ShaderPass: sp.ShaderPass,
      UnrealBloomPass: ub.UnrealBloomPass,
      OutputPass: op.OutputPass,
      Pass: pass.Pass,
      FullScreenQuad: pass.FullScreenQuad,
      RoomEnvironment: re.RoomEnvironment,
    }));
    depsPromise.catch(() => {
      depsPromise = null;
    });
  }
  return depsPromise;
}

// Warm the module cache as soon as this file is imported.
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  loadDeps().catch(() => {});
}

/* ------------------------------------------------------------------------------------------ */
/*  Small math / easing helpers                                                               */
/* ------------------------------------------------------------------------------------------ */

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);
const easeInCubic = (x) => x * x * x;
const easeInOutCubic = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeInOutSine = (x) => -(Math.cos(Math.PI * x) - 1) / 2;
const easeOutBack = (x) => {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const tiny = (v) => (v < 1e-4 ? 1e-4 : v);

function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SUBJECTS = [
  { key: 'math', name: 'MATHEMATICS', color: '#3b82f6', eqs: ['∫ f(x) dx', 'e^(iπ) + 1 = 0', '∑ uₙ'] },
  { key: 'chem', name: 'CHEMISTRY', color: '#14b8a6', eqs: ['ΔG = ΔH − TΔS', 'PV = nRT'] },
  { key: 'phys', name: 'PHYSICS', color: '#06b6d4', eqs: ['E = mc²', '∇·E = ρ/ε₀'] },
  { key: 'econ', name: 'ECONOMICS', color: '#f59e0b', eqs: ['AD = C + I + G + NX', 'MC = MR'] },
  { key: 'bus', name: 'BUSINESS', color: '#f43f5e', eqs: ['ROI', 'NPV', 'SWOT'] },
  { key: 'eng', name: 'ENGLISH', color: '#a855f7', eqs: ['Pathos', 'Logos', 'Ethos'] },
];

/* ------------------------------------------------------------------------------------------ */
/*  Public API                                                                                */
/* ------------------------------------------------------------------------------------------ */

export function playIntro3D({ container, onComplete } = {}) {
  const host = container || document.body;
  const state = { completed: false, aborted: false, controller: null };

  // Decide positioning: fill the container, or the viewport if the container is not positioned.
  let fixed = host === document.body || host === document.documentElement;
  if (!fixed) {
    try {
      fixed = getComputedStyle(host).position === 'static';
    } catch (_) {
      fixed = true;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = [
    `position:${fixed ? 'fixed' : 'absolute'}`,
    'top:0',
    'left:0',
    'width:100%',
    'height:100%',
    'display:block',
    'opacity:1',
    'z-index:2147483000',
    'background:radial-gradient(ellipse at 50% 65%, #1a1040 0%, #090520 55%, #03020c 100%)',
  ].join(';');

  const getSize = () => {
    if (fixed) return [Math.max(1, window.innerWidth), Math.max(1, window.innerHeight)];
    const r = host.getBoundingClientRect();
    const w = Math.round(r.width) || window.innerWidth;
    const h = Math.round(r.height) || window.innerHeight;
    return [Math.max(1, w), Math.max(1, h)];
  };

  const complete = () => {
    if (state.completed) return;
    state.completed = true;
    if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    try {
      if (typeof onComplete === 'function') onComplete();
    } catch (err) {
      console.error('[intro3d] onComplete threw:', err);
    }
  };

  function skip() {
    if (state.completed) return;
    if (state.controller) state.controller.skip();
    else {
      state.aborted = true;
      complete();
    }
  }

  host.appendChild(canvas);

  loadDeps()
    .then((deps) => {
      if (state.aborted || state.completed) return;
      try {
        state.controller = createIntro(deps, { canvas, getSize, onDone: complete });
      } catch (err) {
        console.warn('[intro3d] WebGL initialisation failed, skipping intro:', err);
        complete();
      }
    })
    .catch((err) => {
      console.warn('[intro3d] Could not load three.js, skipping intro:', err);
      complete();
    });

  return { skip };
}

/* ------------------------------------------------------------------------------------------ */
/*  Scene                                                                                     */
/* ------------------------------------------------------------------------------------------ */

function createIntro(D, { canvas, getSize, onDone }) {
  const THREE = D.THREE;
  const bin = new Set();
  const T = (o) => {
    if (o) bin.add(o);
    return o;
  };

  let renderer = null;
  let composer = null;
  let scene = null;
  let pmrem = null;
  let envRT = null;
  let roomEnv = null;
  let baseRT = null;
  let ro = null;
  let raf = 0;
  let destroyed = false;
  let finished = false;
  let started = false;
  const passes = [];

  function onResize() {
    if (!destroyed && renderer) applySize();
  }
  function onLost(e) {
    if (e && e.preventDefault) e.preventDefault();
    finish();
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', onResize);
    canvas.removeEventListener('webglcontextlost', onLost, false);
    if (ro) {
      try {
        ro.disconnect();
      } catch (_) {}
      ro = null;
    }
    try {
      if (scene) {
        scene.traverse((o) => {
          if (o.isInstancedMesh) o.dispose();
          if (o.geometry && !o.isSprite) bin.add(o.geometry);
          const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
          for (const m of mats) {
            bin.add(m);
            for (const k in m) {
              const v = m[k];
              if (v && v.isTexture) bin.add(v);
            }
            if (m.uniforms) {
              for (const k in m.uniforms) {
                const v = m.uniforms[k] && m.uniforms[k].value;
                if (v && v.isTexture) bin.add(v);
              }
            }
          }
        });
        scene.environment = null;
        scene.clear();
      }
    } catch (_) {}
    for (const p of passes) {
      try {
        if (p.dispose) p.dispose();
      } catch (_) {}
    }
    try {
      if (composer) composer.dispose();
    } catch (_) {}
    bin.forEach((x) => {
      try {
        x.dispose();
      } catch (_) {}
    });
    bin.clear();
    try {
      if (baseRT) baseRT.dispose();
    } catch (_) {}
    try {
      if (envRT) envRT.dispose();
    } catch (_) {}
    try {
      if (pmrem) pmrem.dispose();
    } catch (_) {}
    try {
      if (roomEnv && roomEnv.dispose) roomEnv.dispose();
    } catch (_) {}
    try {
      if (renderer) {
        renderer.dispose();
        renderer.forceContextLoss();
      }
    } catch (_) {}
    if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
  }

  function finish() {
    if (finished) return;
    finished = true;
    destroy();
    onDone();
  }

  let pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  let [W, H] = getSize();

  let camera;
  let bloom;
  let applySize = () => {};
  let update = () => {};

  try {
    /* ---------------------------------- renderer ---------------------------------- */
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      premultipliedAlpha: true,
      stencil: false,
      powerPreference: 'high-performance',
    });
    if (!renderer.getContext()) throw new Error('No WebGL context');
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(W, H, false);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    canvas.addEventListener('webglcontextlost', onLost, false);

    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x2a1f4a, 30, 120);

    pmrem = new THREE.PMREMGenerator(renderer);
    roomEnv = new D.RoomEnvironment();
    envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.3;

    camera = new THREE.PerspectiveCamera(42, W / H, 0.05, 900);

    /* -------------------------------- shared uniforms ------------------------------ */
    const uTime = { value: 0 };
    const uPixel = { value: 1000 };

    /* ----------------------------------- helpers ----------------------------------- */
    const canvasEl = (w, h) => {
      const c = document.createElement('canvas');
      c.width = Math.max(2, Math.ceil(w));
      c.height = Math.max(2, Math.ceil(h));
      return c;
    };
    const texFrom = (c, repeat) => {
      const t = T(new THREE.CanvasTexture(c));
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = maxAniso;
      if (repeat) {
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(repeat[0], repeat[1]);
      }
      t.needsUpdate = true;
      return t;
    };
    const hdr = (c, k) => new THREE.Color(c).multiplyScalar(k);
    const ADD = {
      transparent: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendEquation: THREE.AddEquation,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      blendSrcAlpha: THREE.OneFactor,
      blendDstAlpha: THREE.OneFactor,
    };
    const basicGlow = (color, k, extra = {}) =>
      T(new THREE.MeshBasicMaterial({ color: hdr(color, k), fog: false, ...extra }));

    function planarUV(geo, flipU = false) {
      geo.computeBoundingBox();
      const bb = geo.boundingBox;
      const p = geo.attributes.position;
      const uv = geo.attributes.uv;
      const w = bb.max.x - bb.min.x || 1;
      const h = bb.max.y - bb.min.y || 1;
      for (let i = 0; i < p.count; i++) {
        let u = (p.getX(i) - bb.min.x) / w;
        if (flipU) u = 1 - u;
        uv.setXY(i, u, (p.getY(i) - bb.min.y) / h);
      }
      uv.needsUpdate = true;
    }

    // Degenerate triangles can leave zero-length normals → NaN in lighting → bloom smears black blocks.
    function sanitizeNormals(geo) {
      const n = geo.attributes.normal;
      if (!n) return geo;
      for (let i = 0; i < n.count; i++) {
        const x = n.getX(i);
        const y = n.getY(i);
        const z = n.getZ(i);
        const l = Math.hypot(x, y, z);
        if (!(l > 1e-6) || !Number.isFinite(l)) n.setXYZ(i, 0, 0, 1);
      }
      n.needsUpdate = true;
      return geo;
    }

    function flutedGeo(r0, r1, h, flutes, rs, hs) {
      const g = new THREE.CylinderGeometry(r1, r0, h, rs, hs, false);
      g.translate(0, h / 2, 0);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i);
        const y = p.getY(i);
        const z = p.getZ(i);
        if (Math.hypot(x, z) < 1e-5) continue;
        const a = Math.atan2(z, x);
        const f = 0.5 + 0.5 * Math.cos(a * flutes);
        const k = 1 - 0.07 * Math.pow(f, 2.5);
        const ent = 1 + 0.03 * Math.sin(Math.PI * (y / h) * 0.9);
        p.setX(i, x * k * ent);
        p.setZ(i, z * k * ent);
      }
      g.computeVertexNormals();
      return T(g);
    }

    function parseRich(text) {
      const out = [];
      const re = /\^\(([^)]*)\)/g;
      let last = 0;
      let m;
      while ((m = re.exec(text))) {
        if (m.index > last) out.push({ t: text.slice(last, m.index), sup: false });
        out.push({ t: m[1], sup: true });
        last = re.lastIndex;
      }
      if (last < text.length) out.push({ t: text.slice(last), sup: false });
      return out;
    }
    function spacedWidth(g, text, sp) {
      let w = 0;
      let n = 0;
      for (const ch of text) {
        w += g.measureText(ch).width;
        n++;
      }
      return w + sp * Math.max(0, n - 1);
    }
    function drawSpaced(g, text, x, y, sp) {
      for (const ch of text) {
        g.fillText(ch, x, y);
        x += g.measureText(ch).width + sp;
      }
    }

    /* --------------------------------- textures ------------------------------------ */
    function makeMarble() {
      const S = 512;
      const c = canvasEl(S, S);
      const g = c.getContext('2d');
      const v = canvasEl(S, S);
      const gv = v.getContext('2d');
      const r = mulberry32(7);
      const grd = g.createLinearGradient(0, 0, S, S);
      grd.addColorStop(0, '#f1ecf8');
      grd.addColorStop(0.5, '#ddd6ec');
      grd.addColorStop(1, '#eee8f5');
      g.fillStyle = grd;
      g.fillRect(0, 0, S, S);
      for (let i = 0; i < 70; i++) {
        const x = r() * S;
        const y = r() * S;
        const rad = 20 + r() * 90;
        const a = 0.04 + r() * 0.06;
        const rg = g.createRadialGradient(x, y, 0, x, y, rad);
        rg.addColorStop(0, `rgba(140,128,178,${a})`);
        rg.addColorStop(1, 'rgba(140,128,178,0)');
        g.fillStyle = rg;
        g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
      gv.fillStyle = '#000';
      gv.fillRect(0, 0, S, S);
      for (let k = 0; k < 18; k++) {
        const pts = [];
        let x = r() * S;
        let y = -12;
        pts.push([x, y]);
        while (y < S + 12) {
          y += 6 + r() * 10;
          x += (r() - 0.5) * 18;
          pts.push([x, y]);
        }
        const lw = 0.6 + r() * 2.2;
        const dark = r() < 0.65;
        const a1 = 0.22 + r() * 0.3;
        const a2 = 0.5 + r() * 0.5;
        for (const off of [-S, 0, S]) {
          g.beginPath();
          gv.beginPath();
          pts.forEach(([px, py], i) => {
            if (i === 0) {
              g.moveTo(px + off, py);
              gv.moveTo(px + off, py);
            } else {
              g.lineTo(px + off, py);
              gv.lineTo(px + off, py);
            }
          });
          g.strokeStyle = dark ? `rgba(92,80,128,${a1})` : `rgba(206,166,92,${a1 + 0.1})`;
          g.lineWidth = lw;
          g.stroke();
          gv.strokeStyle = `rgba(255,255,255,${a2})`;
          gv.lineWidth = lw * 1.4;
          gv.shadowColor = '#ffffff';
          gv.shadowBlur = 6;
          gv.stroke();
        }
      }
      return { map: c, veins: v };
    }

    function makeGlow() {
      const S = 128;
      const c = canvasEl(S, S);
      const g = c.getContext('2d');
      const rg = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
      rg.addColorStop(0, 'rgba(255,255,255,1)');
      rg.addColorStop(0.22, 'rgba(255,255,255,0.5)');
      rg.addColorStop(0.55, 'rgba(255,255,255,0.1)');
      rg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = rg;
      g.fillRect(0, 0, S, S);
      return texFrom(c);
    }

    function makeMeander() {
      const cw = 512;
      const ch = 64;
      const c = canvasEl(cw, ch);
      const g = c.getContext('2d');
      const e = canvasEl(cw, ch);
      const ge = e.getContext('2d');
      g.fillStyle = '#17112f';
      g.fillRect(0, 0, cw, ch);
      ge.fillStyle = '#000';
      ge.fillRect(0, 0, cw, ch);
      const u = 8;
      const path = (x) => {
        x.beginPath();
        x.moveTo(0, 0.55 * u);
        x.lineTo(cw, 0.55 * u);
        x.moveTo(0, 7.45 * u);
        x.lineTo(cw, 7.45 * u);
        for (let k = 0; k < 8; k++) {
          const o = k * 64;
          x.moveTo(o + 1 * u, 7.45 * u);
          x.lineTo(o + 1 * u, 1.8 * u);
          x.lineTo(o + 6.8 * u, 1.8 * u);
          x.lineTo(o + 6.8 * u, 6.0 * u);
          x.lineTo(o + 3.2 * u, 6.0 * u);
          x.lineTo(o + 3.2 * u, 3.7 * u);
          x.lineTo(o + 5.0 * u, 3.7 * u);
        }
      };
      g.lineJoin = ge.lineJoin = 'miter';
      g.strokeStyle = '#e0b25a';
      g.lineWidth = 4.5;
      path(g);
      g.stroke();
      ge.strokeStyle = '#ffd27a';
      ge.lineWidth = 4.5;
      path(ge);
      ge.stroke();
      return { map: texFrom(c, [2.05, 1]), emis: texFrom(e, [2.05, 1]) };
    }

    function makeDoor() {
      const Wd = 512;
      const Hd = 1024;
      const c = canvasEl(Wd, Hd);
      const g = c.getContext('2d');
      const e = canvasEl(Wd, Hd);
      const ge = e.getContext('2d');
      const bg = g.createLinearGradient(0, 0, Wd, Hd);
      bg.addColorStop(0, '#3b2b58');
      bg.addColorStop(0.5, '#271b3f');
      bg.addColorStop(1, '#170f2c');
      g.fillStyle = bg;
      g.fillRect(0, 0, Wd, Hd);
      ge.fillStyle = '#000';
      ge.fillRect(0, 0, Wd, Hd);
      const both = (fn) => {
        fn(g, '#d9a94e');
        fn(ge, '#ffd58a');
      };
      both((x, col) => {
        x.strokeStyle = col;
        x.lineWidth = 10;
        x.beginPath();
        x.moveTo(20, Hd - 20);
        x.lineTo(20, 353);
        x.ellipse(512, 353, 492, 333, 0, Math.PI, 1.5 * Math.PI);
        x.lineTo(492, 24);
        x.lineTo(492, Hd - 20);
        x.closePath();
        x.stroke();
      });
      both((x, col) => {
        x.strokeStyle = col;
        x.lineWidth = 6;
        for (const p of [
          [60, 400, 392, 230],
          [60, 680, 392, 290],
        ]) {
          x.strokeRect(p[0], p[1], p[2], p[3]);
          x.strokeRect(p[0] + 18, p[1] + 18, p[2] - 36, p[3] - 36);
        }
      });
      both((x, col) => {
        x.strokeStyle = col;
        x.lineWidth = 6;
        x.beginPath();
        x.arc(256, 215, 105, 0, Math.PI * 2);
        x.stroke();
        x.lineWidth = 3;
        x.beginPath();
        x.arc(256, 215, 78, 0, Math.PI * 2);
        x.stroke();
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          x.beginPath();
          x.moveTo(256 + Math.cos(a) * 28, 215 + Math.sin(a) * 28);
          x.lineTo(256 + Math.cos(a) * 78, 215 + Math.sin(a) * 78);
          x.stroke();
        }
        x.beginPath();
        x.arc(256, 215, 28, 0, Math.PI * 2);
        x.stroke();
      });
      both((x, col) => {
        x.fillStyle = col;
        for (let yy = 448; yy < 620; yy += 40) {
          for (let xx = 112; xx <= 400; xx += 58) {
            x.beginPath();
            x.arc(xx, yy, 5, 0, Math.PI * 2);
            x.fill();
          }
        }
        x.beginPath();
        x.moveTo(256, 735);
        x.lineTo(330, 825);
        x.lineTo(256, 915);
        x.lineTo(182, 825);
        x.closePath();
        x.lineWidth = 5;
        x.strokeStyle = col;
        x.stroke();
      });
      return { map: texFrom(c), emis: texFrom(e) };
    }

    function makeRoseTex() {
      const S = 256;
      const cx = S / 2;
      const c = canvasEl(S, S);
      const g = c.getContext('2d');
      g.fillStyle = '#120a2a';
      g.fillRect(0, 0, S, S);
      for (let k = 0; k < 12; k++) {
        const a0 = (k / 12) * Math.PI * 2;
        const a1 = ((k + 1) / 12) * Math.PI * 2;
        g.beginPath();
        g.moveTo(cx, cx);
        g.arc(cx, cx, 122, a0, a1);
        g.closePath();
        const gr = g.createRadialGradient(cx, cx, 8, cx, cx, 122);
        gr.addColorStop(0, '#fff4d6');
        gr.addColorStop(0.38, SUBJECTS[k % 6].color);
        gr.addColorStop(1, '#1a0f33');
        g.fillStyle = gr;
        g.fill();
      }
      g.strokeStyle = '#ffd27a';
      g.lineWidth = 3;
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        g.beginPath();
        g.moveTo(cx, cx);
        g.lineTo(cx + Math.cos(a) * 124, cx + Math.sin(a) * 124);
        g.stroke();
      }
      for (const r of [34, 78, 122]) {
        g.beginPath();
        g.arc(cx, cx, r, 0, Math.PI * 2);
        g.stroke();
      }
      for (let k = 0; k < 12; k++) {
        const a = ((k + 0.5) / 12) * Math.PI * 2;
        g.beginPath();
        g.arc(cx + Math.cos(a) * 100, cx + Math.sin(a) * 100, 12, 0, Math.PI * 2);
        g.stroke();
      }
      return texFrom(c);
    }

    function makePageTex() {
      const c = canvasEl(256, 256);
      const g = c.getContext('2d');
      g.fillStyle = '#fbf7ff';
      g.fillRect(0, 0, 256, 256);
      const r = mulberry32(11);
      g.fillStyle = 'rgba(88,52,140,0.55)';
      for (let y = 26; y < 236; y += 15) {
        let x = 20;
        while (x < 232) {
          const w = 8 + r() * 30;
          if (x + w > 236) break;
          g.fillRect(x, y, w, 5);
          x += w + 6;
        }
      }
      return texFrom(c);
    }

    function makeEquationTex(text, color) {
      const Hc = 160;
      const fsBase = 92;
      const parts = parseRich(text);
      const font = (fs) =>
        `italic 500 ${fs}px "Cambria Math","STIX Two Math","Latin Modern Math","Times New Roman",Times,serif`;
      const m = canvasEl(4, 4).getContext('2d');
      let wN = 0;
      for (const p of parts) {
        m.font = font(p.sup ? fsBase * 0.62 : fsBase);
        wN += m.measureText(p.t).width;
      }
      const pad = 48;
      const Wc = Math.ceil(wN + pad * 2);
      const c = canvasEl(Wc, Hc);
      const g = c.getContext('2d');
      g.textBaseline = 'alphabetic';
      const base = Hc * 0.66;
      const draw = () => {
        let x = pad;
        for (const p of parts) {
          const fs = p.sup ? fsBase * 0.62 : fsBase;
          g.font = font(fs);
          g.fillText(p.t, x, p.sup ? base - fsBase * 0.42 : base);
          x += g.measureText(p.t).width;
        }
      };
      g.shadowColor = color;
      g.shadowBlur = 26;
      g.fillStyle = color;
      draw();
      draw();
      g.shadowBlur = 6;
      g.shadowColor = '#ffffff';
      g.fillStyle = '#ffffff';
      draw();
      return { tex: texFrom(c), aspect: c.width / Hc };
    }

    function makeLabelTex(text, color) {
      const Hc = 96;
      const fs = 46;
      const sp = 9;
      const font = `700 ${fs}px "Optima","Avenir Next","Segoe UI","Helvetica Neue",Arial,sans-serif`;
      const m = canvasEl(4, 4).getContext('2d');
      m.font = font;
      const tw = spacedWidth(m, text, sp);
      const pad = 26;
      const c = canvasEl(tw + pad * 2, Hc);
      const g = c.getContext('2d');
      g.font = font;
      g.textBaseline = 'middle';
      g.shadowColor = color;
      g.shadowBlur = 16;
      g.fillStyle = '#fff6e2';
      drawSpaced(g, text, pad, Hc / 2 + 2, sp);
      g.shadowBlur = 0;
      drawSpaced(g, text, pad, Hc / 2 + 2, sp);
      return { tex: texFrom(c), aspect: c.width / Hc };
    }

    function makeTitleTex() {
      const Hc = 256;
      const fs = 180;
      const pad = 64;
      const font = `600 ${fs}px "Optima","Candara","Segoe UI","Palatino Linotype","Book Antiqua",Palatino,Georgia,serif`;
      const m = canvasEl(4, 4).getContext('2d');
      m.font = font;
      const w1 = m.measureText('Scholar').width;
      const w2 = m.measureText('Grid').width;
      const Wc = Math.ceil(w1 + w2 + pad * 2);
      const y = Hc * 0.54;
      const c = canvasEl(Wc, Hc);
      const g = c.getContext('2d');
      g.font = font;
      g.textBaseline = 'middle';
      let gr = g.createLinearGradient(0, y - fs * 0.5, 0, y + fs * 0.5);
      gr.addColorStop(0, '#ffffff');
      gr.addColorStop(0.55, '#ece5ff');
      gr.addColorStop(1, '#b9a8f4');
      g.fillStyle = gr;
      g.fillText('Scholar', pad, y);
      gr = g.createLinearGradient(0, y - fs * 0.5, 0, y + fs * 0.5);
      gr.addColorStop(0, '#fff3c4');
      gr.addColorStop(0.5, '#f7c65a');
      gr.addColorStop(1, '#c7861f');
      g.fillStyle = gr;
      g.fillText('Grid', pad + w1, y);
      const cg = canvasEl(Wc, Hc);
      const gg = cg.getContext('2d');
      gg.font = font;
      gg.textBaseline = 'middle';
      gg.shadowBlur = 42;
      gg.shadowColor = 'rgba(168,85,247,0.95)';
      gg.fillStyle = 'rgba(190,140,255,0.85)';
      gg.fillText('Scholar', pad, y);
      gg.shadowColor = 'rgba(245,158,11,0.95)';
      gg.fillStyle = 'rgba(255,200,90,0.85)';
      gg.fillText('Grid', pad + w1, y);
      return { tex: texFrom(c), glow: texFrom(cg), aspect: Wc / Hc };
    }

    function makeSubtitleTex() {
      const text = 'IB DIPLOMA STUDY HUB';
      const Hc = 128;
      const fs = 58;
      const sp = 18;
      const lineL = 150;
      const gap = 34;
      const pad = 30;
      const font = `600 ${fs}px "Optima","Avenir Next","Segoe UI","Helvetica Neue",Arial,sans-serif`;
      const m = canvasEl(4, 4).getContext('2d');
      m.font = font;
      const tw = spacedWidth(m, text, sp);
      const Wc = Math.ceil(tw + 2 * (pad + lineL + gap));
      const c = canvasEl(Wc, Hc);
      const g = c.getContext('2d');
      g.font = font;
      g.textBaseline = 'middle';
      const y = Hc / 2 + 2;
      const gr = g.createLinearGradient(0, 0, Wc, 0);
      gr.addColorStop(0, '#c4b5fd');
      gr.addColorStop(0.5, '#fde8b0');
      gr.addColorStop(1, '#c4b5fd');
      g.shadowColor = 'rgba(250,204,21,0.55)';
      g.shadowBlur = 14;
      g.fillStyle = gr;
      drawSpaced(g, text, pad + lineL + gap, y, sp);
      g.shadowBlur = 8;
      g.strokeStyle = '#f5c86b';
      g.lineWidth = 3;
      const lx1 = pad + lineL;
      const rx0 = Wc - pad - lineL;
      g.beginPath();
      g.moveTo(pad, y);
      g.lineTo(lx1, y);
      g.moveTo(rx0, y);
      g.lineTo(Wc - pad, y);
      g.stroke();
      g.fillStyle = '#ffd27a';
      for (const x of [lx1 + 10, rx0 - 10]) {
        g.beginPath();
        g.moveTo(x, y - 9);
        g.lineTo(x + 9, y);
        g.lineTo(x, y + 9);
        g.lineTo(x - 9, y);
        g.closePath();
        g.fill();
      }
      return { tex: texFrom(c), aspect: Wc / Hc };
    }

    const marbleCanvases = makeMarble();
    const marbleTex = texFrom(marbleCanvases.map, [1, 1]);
    const archMarbleTex = texFrom(marbleCanvases.map, [3, 1]);
    const veinTex = texFrom(marbleCanvases.veins, [1, 1]);
    const glowTex = makeGlow();
    const meander = makeMeander();
    const doorTex = makeDoor();
    const roseTex = makeRoseTex();
    const pageTex = makePageTex();

    /* --------------------------------- materials ----------------------------------- */
    const archMat = T(
      new THREE.MeshStandardMaterial({ color: 0xcdc6df, map: archMarbleTex, roughness: 0.34, metalness: 0.08 })
    );
    const capMat = T(new THREE.MeshStandardMaterial({ color: 0xded8ee, map: marbleTex, roughness: 0.3, metalness: 0.12 }));
    const wallMat = T(
      new THREE.MeshStandardMaterial({ color: 0x5f5784, map: archMarbleTex, roughness: 0.42, metalness: 0.12 })
    );
    const pilMat = T(
      new THREE.MeshStandardMaterial({
        color: 0xa69ec6,
        map: marbleTex,
        roughness: 0.3,
        metalness: 0.15,
        emissive: new THREE.Color(0x8b5cf6),
        emissiveMap: veinTex,
        emissiveIntensity: 0.35,
      })
    );
    const friezeMat = T(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: meander.map,
        emissive: new THREE.Color(0xffb84d),
        emissiveMap: meander.emis,
        emissiveIntensity: 0.9,
        roughness: 0.4,
        metalness: 0.4,
      })
    );
    const tympMat = T(
      new THREE.MeshStandardMaterial({
        color: 0x1b1538,
        roughness: 0.45,
        metalness: 0.25,
        emissive: new THREE.Color(0x1d1046),
        emissiveIntensity: 0.6,
      })
    );
    const goldMat = T(
      new THREE.MeshStandardMaterial({
        color: 0xf2c25b,
        metalness: 1,
        roughness: 0.26,
        emissive: new THREE.Color(0xc0801c),
        emissiveIntensity: 0.45,
      })
    );
    const goldLine = basicGlow(0xffc46b, 2.6);
    const doorMat = T(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: doorTex.map,
        emissive: new THREE.Color(0xffb347),
        emissiveMap: doorTex.emis,
        emissiveIntensity: 0.25,
        metalness: 0.7,
        roughness: 0.38,
      })
    );

    /* ------------------------------------ sky -------------------------------------- */
    const skyMat = T(
      new THREE.ShaderMaterial({
        uniforms: { uTime },
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = position;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          varying vec3 vDir;
          float hash3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453123); }
          float noise3(vec3 x) {
            vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
            float n000 = hash3(i), n100 = hash3(i + vec3(1, 0, 0)), n010 = hash3(i + vec3(0, 1, 0)), n110 = hash3(i + vec3(1, 1, 0));
            float n001 = hash3(i + vec3(0, 0, 1)), n101 = hash3(i + vec3(1, 0, 1)), n011 = hash3(i + vec3(0, 1, 1)), n111 = hash3(i + vec3(1, 1, 1));
            return mix(mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y), mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y), f.z);
          }
          float fbm(vec3 p) {
            float v = 0.0; float a = 0.5;
            for (int i = 0; i < 4; i++) { v += a * noise3(p); p = p * 2.02 + vec3(3.1, 1.7, 5.3); a *= 0.5; }
            return v;
          }
          void main() {
            vec3 d = normalize(vDir);
            float h = d.y;
            vec3 col = mix(vec3(0.026, 0.015, 0.075), vec3(0.018, 0.010, 0.060), smoothstep(0.0, 0.25, h));
            col = mix(col, vec3(0.004, 0.003, 0.018), smoothstep(0.25, 0.9, h));
            float n = fbm(d * 2.4 + vec3(0.0, uTime * 0.035, uTime * 0.02));
            float n2 = noise3(d * 5.0 - vec3(uTime * 0.05, 0.0, 0.0));
            vec3 neb = mix(vec3(0.20, 0.05, 0.38), vec3(0.04, 0.14, 0.40), n2);
            col += neb * pow(n, 3.2) * 1.1 * smoothstep(-0.05, 0.35, h);
            float wave = 0.06 * sin(d.x * 4.0 + uTime * 0.5) + 0.03 * sin(d.z * 7.0 - uTime * 0.7);
            float ah = (h - 0.3 - wave) * 8.0;
            float aur = exp(-ah * ah) * (0.55 + 0.45 * sin(atan(d.z, d.x) * 6.0 + uTime * 0.6 + n * 5.0));
            col += mix(vec3(0.05, 0.6, 0.5), vec3(0.45, 0.2, 0.9), n2) * aur * 0.16;
            vec3 sp = d * 180.0; vec3 id = floor(sp); float s = hash3(id);
            float star = step(0.9975, s) * (1.0 - smoothstep(0.0, 0.45, length(fract(sp) - 0.5)));
            star *= 0.55 + 0.45 * sin(uTime * 2.5 + s * 120.0);
            col += vec3(1.0, 0.92, 0.8) * star * 1.4 * smoothstep(0.02, 0.25, h);
            gl_FragColor = vec4(col, 1.0);
          }`,
        side: THREE.BackSide,
        depthWrite: false,
      })
    );
    const sky = new THREE.Mesh(T(new THREE.SphereGeometry(400, 48, 24)), skyMat);
    sky.renderOrder = -10;
    sky.frustumCulled = false;
    scene.add(sky);

    /* ----------------------------------- floor ------------------------------------- */
    const floor = new THREE.Mesh(
      T(new THREE.PlaneGeometry(600, 600)),
      T(new THREE.MeshStandardMaterial({ color: 0x0b0920, roughness: 0.2, metalness: 0.65, envMapIntensity: 1.6 }))
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const gridU = { uGrid: { value: 0 }, uR1: { value: 0 }, uA1: { value: 0 }, uR2: { value: 0 }, uA2: { value: 0 } };
    const gridMat = T(
      new THREE.ShaderMaterial({
        uniforms: { uTime, ...gridU },
        vertexShader: /* glsl */ `
          varying vec3 vW;
          void main() {
            vec4 w = modelMatrix * vec4(position, 1.0);
            vW = w.xyz;
            gl_Position = projectionMatrix * viewMatrix * w;
          }`,
        fragmentShader: /* glsl */ `
          uniform float uTime, uGrid, uR1, uA1, uR2, uA2;
          varying vec3 vW;
          float gridLine(vec2 p, float s, float w) {
            vec2 c = p / s;
            vec2 f = abs(fract(c - 0.5) - 0.5) / (fwidth(c) * w);
            return 1.0 - min(min(f.x, f.y), 1.0);
          }
          void main() {
            vec2 p = vW.xz;
            float d = length(p - vec2(0.0, -1.0));
            float fade = exp(-d * 0.05) * (1.0 - smoothstep(20.0, 60.0, d));
            float g = gridLine(p, 1.0, 1.0) * 0.35 + gridLine(p, 4.0, 1.5) * 0.8;
            float q1 = (d - uR1) * 0.8;
            float q2 = (d - uR2) * 0.8;
            float r1 = exp(-q1 * q1) * uA1;
            float r2 = exp(-q2 * q2) * uA2;
            float rip = r1 + r2;
            vec3 gc = mix(vec3(0.28, 0.22, 0.95), vec3(0.6, 0.35, 1.0), 0.5 + 0.5 * sin(d * 0.15 - uTime * 0.8));
            vec3 col = (gc * g * (0.35 * uGrid + 2.6 * rip) + vec3(1.0, 0.72, 0.35) * rip * 0.18) * fade;
            gl_FragColor = vec4(col, 0.0);
          }`,
        ...ADD,
      })
    );
    const grid = new THREE.Mesh(T(new THREE.PlaneGeometry(160, 160)), gridMat);
    grid.rotation.x = -Math.PI / 2;
    grid.position.y = 0.004;
    scene.add(grid);

    /* ----------------------------------- lights ------------------------------------ */
    scene.add(new THREE.HemisphereLight(0x5b4bd6, 0x0a0618, 0.5));
    const key = new THREE.DirectionalLight(0xffe2c0, 1.15);
    key.position.set(-8, 14, 12);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x8b5cf6, 0.9);
    rim.position.set(7, 9, -14);
    scene.add(rim);
    const portalLight = new THREE.PointLight(0xffb25a, 0, 16, 2);
    portalLight.position.set(0, 2.9, 0.6);
    scene.add(portalLight);

    /* --------------------------------- constants ----------------------------------- */
    const STY = 0.75;
    const SHAFT_Y = 0.52;
    const SHAFT_H = 5.16;
    const COL_TOP = 6.83;
    const ENT_TOP = 8.55;
    const PILLAR_X = [-6.6, -4.4, -2.2, 2.2, 4.4, 6.6];
    const PILLAR_Z = 2.5;
    const HOVER_Y = 7.63;
    const MOUNT_Y = 5.85;
    const MOUNT_Z = 3.6;
    const SW_A = 1.75;
    const SW_B = 2.65;
    const pillarStart = (i) => 0.08 + i * 0.13;

    /* --------------------------------- stylobate ----------------------------------- */
    const stylo = new THREE.Group();
    scene.add(stylo);
    const edgeLines = [];
    for (let i = 0; i < 3; i++) {
      const w = 17.2 - i * 1.0;
      const d = 12.6 - i * 1.0;
      const y = 0.125 + i * 0.25;
      const box = new THREE.Mesh(T(new THREE.BoxGeometry(w, 0.25, d)), archMat);
      box.position.set(0, y, -1.7);
      stylo.add(box);
      const line = new THREE.Mesh(T(new THREE.BoxGeometry(w, 0.022, 0.022)), goldLine);
      line.position.set(0, y + 0.125, -1.7 + d / 2 + 0.004);
      stylo.add(line);
      edgeLines.push(line);
    }

    /* -------------------------------- sculptures ----------------------------------- */
    const up = new THREE.Vector3(0, 1, 0);
    const dummy = new THREE.Object3D();

    function glowSprite(color, size, opacity) {
      const m = T(
        new THREE.SpriteMaterial({
          map: glowTex,
          color: new THREE.Color(color),
          transparent: true,
          opacity,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          fog: false,
        })
      );
      const s = new THREE.Sprite(m);
      s.scale.set(size, size, 1);
      return s;
    }

    function sculptMath(col) {
      const g = new THREE.Group();
      const glass = T(
        new THREE.MeshStandardMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 0.55,
          metalness: 0.35,
          roughness: 0.12,
          transparent: true,
          opacity: 0.72,
          flatShading: true,
        })
      );
      const icoGeo = T(new THREE.IcosahedronGeometry(0.42, 0));
      const ico = new THREE.Mesh(icoGeo, glass);
      ico.add(new THREE.LineSegments(T(new THREE.EdgesGeometry(icoGeo)), T(new THREE.LineBasicMaterial({ color: hdr(col, 3.2) }))));
      const dode = new THREE.Mesh(T(new THREE.DodecahedronGeometry(0.2, 0)), goldMat);
      const ring = new THREE.Mesh(T(new THREE.TorusGeometry(0.6, 0.012, 6, 96)), goldLine);
      ring.rotation.x = 1.2;
      g.add(ico, dode, ring);
      return {
        group: g,
        anim: (t) => {
          ico.rotation.set(t * 0.7, t * 0.5, 0);
          dode.rotation.set(-t * 1.1, -t * 0.8, 0);
          ring.rotation.z = t * 0.6;
        },
      };
    }

    function sculptChem(col) {
      const g = new THREE.Group();
      const atomMat = T(
        new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.2, roughness: 0.25, emissive: col, emissiveIntensity: 0.4 })
      );
      const atoms = new THREE.InstancedMesh(T(new THREE.SphereGeometry(1, 16, 12)), atomMat, 12);
      const bondMat = T(
        new THREE.MeshStandardMaterial({ color: 0xe8fffb, metalness: 0.3, roughness: 0.3, emissive: col, emissiveIntensity: 1.1 })
      );
      const bonds = new THREE.InstancedMesh(T(new THREE.CylinderGeometry(1, 1, 1, 8, 1)), bondMat, 15);
      const C = [];
      const Hh = [];
      const cCol = new THREE.Color(col);
      const hCol = new THREE.Color(0xffffff);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
        C.push(new THREE.Vector3(Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0));
        Hh.push(new THREE.Vector3(Math.cos(a) * 0.64, Math.sin(a) * 0.64, 0));
      }
      for (let i = 0; i < 6; i++) {
        dummy.position.copy(C[i]);
        dummy.quaternion.identity();
        dummy.scale.setScalar(0.085);
        dummy.updateMatrix();
        atoms.setMatrixAt(i, dummy.matrix);
        atoms.setColorAt(i, cCol);
        dummy.position.copy(Hh[i]);
        dummy.scale.setScalar(0.05);
        dummy.updateMatrix();
        atoms.setMatrixAt(6 + i, dummy.matrix);
        atoms.setColorAt(6 + i, hCol);
      }
      const dir = new THREE.Vector3();
      const a2 = new THREE.Vector3();
      const b2 = new THREE.Vector3();
      let k = 0;
      const bond = (a, b, r) => {
        dir.subVectors(b, a);
        const len = dir.length();
        dummy.position.addVectors(a, b).multiplyScalar(0.5);
        dummy.quaternion.setFromUnitVectors(up, dir.normalize());
        dummy.scale.set(r, len, r);
        dummy.updateMatrix();
        bonds.setMatrixAt(k++, dummy.matrix);
      };
      for (let i = 0; i < 6; i++) {
        const j = (i + 1) % 6;
        bond(C[i], C[j], 0.02);
        bond(C[i], Hh[i], 0.014);
        if (i % 2 === 0) {
          a2.copy(C[i]).multiplyScalar(0.78);
          b2.copy(C[j]).multiplyScalar(0.78);
          const a3 = a2.clone().lerp(b2, 0.15);
          const b3 = a2.clone().lerp(b2, 0.85);
          bond(a3, b3, 0.014);
        }
      }
      atoms.instanceMatrix.needsUpdate = true;
      atoms.instanceColor.needsUpdate = true;
      bonds.instanceMatrix.needsUpdate = true;
      const aroma = new THREE.Mesh(T(new THREE.TorusGeometry(0.2, 0.012, 6, 64)), basicGlow(col, 3));
      g.add(atoms, bonds, aroma);
      return {
        group: g,
        anim: (t) => {
          g.rotation.x = Math.sin(t * 0.9) * 0.4;
          aroma.scale.setScalar(1 + Math.sin(t * 5) * 0.08);
        },
      };
    }

    function sculptPhysics(col) {
      const g = new THREE.Group();
      const nucMat = T(
        new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: col, emissiveIntensity: 0.9, roughness: 0.3, metalness: 0.2 })
      );
      const nuc = new THREE.InstancedMesh(T(new THREE.SphereGeometry(1, 14, 10)), nucMat, 9);
      const c1 = new THREE.Color(col);
      const c2 = new THREE.Color(0xffe6b0);
      const offs = [
        [0, 0, 0],
        [0.07, 0.03, 0],
        [-0.06, 0.04, 0.03],
        [0.02, -0.07, 0.02],
        [-0.03, -0.02, -0.07],
        [0.04, 0.05, -0.05],
        [-0.07, -0.04, -0.01],
        [0.03, -0.01, 0.07],
        [0, 0.08, 0.02],
      ];
      offs.forEach((o, i) => {
        dummy.position.set(o[0], o[1], o[2]);
        dummy.quaternion.identity();
        dummy.scale.setScalar(0.06);
        dummy.updateMatrix();
        nuc.setMatrixAt(i, dummy.matrix);
        nuc.setColorAt(i, i % 2 ? c1 : c2);
      });
      nuc.instanceMatrix.needsUpdate = true;
      nuc.instanceColor.needsUpdate = true;
      g.add(nuc);
      const orbitGeo = T(new THREE.TorusGeometry(0.55, 0.009, 6, 120));
      const orbitMat = basicGlow(col, 2.4);
      const eGeo = T(new THREE.SphereGeometry(0.045, 12, 8));
      const eMat = basicGlow(0xe0fbff, 5);
      const electrons = [];
      for (let i = 0; i < 3; i++) {
        const o = new THREE.Group();
        o.rotation.set(1.25, 0, (i * Math.PI * 2) / 3, 'ZXY');
        o.add(new THREE.Mesh(orbitGeo, orbitMat));
        const e = new THREE.Mesh(eGeo, eMat);
        o.add(e);
        electrons.push(e);
        g.add(o);
      }
      const halo = glowSprite(col, 0.6, 0.6);
      g.add(halo);
      return {
        group: g,
        anim: (t) => {
          for (let i = 0; i < 3; i++) {
            const a = t * (3.2 + i * 0.6) + i * 2.1;
            electrons[i].position.set(Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0);
          }
          nuc.rotation.set(t * 0.8, t * 1.1, 0);
        },
      };
    }

    function sculptEcon(col) {
      const g = new THREE.Group();
      const axisMat = T(new THREE.MeshStandardMaterial({ color: 0xf5f0ff, metalness: 0.4, roughness: 0.3, emissive: 0x8070b0, emissiveIntensity: 0.4 }));
      const ay = new THREE.Mesh(T(new THREE.BoxGeometry(0.018, 1.0, 0.018)), axisMat);
      ay.position.set(-0.5, 0.02, 0);
      const ax = new THREE.Mesh(T(new THREE.BoxGeometry(1.06, 0.018, 0.018)), axisMat);
      ax.position.set(0.02, -0.48, 0);
      const demand = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-0.45, 0.42, 0),
        new THREE.Vector3(-0.05, -0.12, 0),
        new THREE.Vector3(0.48, -0.34, 0)
      );
      const supply = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-0.45, -0.36, 0),
        new THREE.Vector3(0.05, -0.1, 0),
        new THREE.Vector3(0.48, 0.44, 0)
      );
      const dMesh = new THREE.Mesh(
        T(new THREE.TubeGeometry(demand, 48, 0.022, 8, false)),
        T(new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.4, metalness: 0.3, roughness: 0.3 }))
      );
      const sMesh = new THREE.Mesh(T(new THREE.TubeGeometry(supply, 48, 0.022, 8, false)), basicGlow(0xfff1c9, 2.0));
      const dp = demand.getPoints(200);
      const spts = supply.getPoints(200);
      let best = Infinity;
      const eq = new THREE.Vector3();
      for (const p of dp) {
        for (const q of spts) {
          const dd = p.distanceToSquared(q);
          if (dd < best) {
            best = dd;
            eq.copy(p).add(q).multiplyScalar(0.5);
          }
        }
      }
      const node = new THREE.Mesh(T(new THREE.SphereGeometry(0.06, 16, 12)), basicGlow(0xffd27a, 5));
      node.position.copy(eq);
      const halo = glowSprite(0xffc46b, 0.55, 0.8);
      halo.position.copy(eq);
      const dropMat = basicGlow(0xffd27a, 1.3, { transparent: true, opacity: 0.6 });
      const vH = eq.y + 0.48;
      const vDrop = new THREE.Mesh(T(new THREE.BoxGeometry(0.008, vH, 0.008)), dropMat);
      vDrop.position.set(eq.x, -0.48 + vH / 2, 0);
      const hW = eq.x + 0.5;
      const hDrop = new THREE.Mesh(T(new THREE.BoxGeometry(hW, 0.008, 0.008)), dropMat);
      hDrop.position.set(-0.5 + hW / 2, eq.y, 0);
      g.add(ay, ax, dMesh, sMesh, node, halo, vDrop, hDrop);
      return {
        group: g,
        anim: (t) => {
          const s = 1 + Math.sin(t * 6) * 0.22;
          node.scale.setScalar(s);
          halo.scale.set(0.55 * s, 0.55 * s, 1);
        },
      };
    }

    function sculptBusiness(col) {
      const g = new THREE.Group();
      const barGeo = T(new THREE.BoxGeometry(1, 1, 1));
      barGeo.translate(0, 0.5, 0);
      const barMat = T(
        new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: col, emissiveIntensity: 0.8, metalness: 0.4, roughness: 0.2 })
      );
      const heights = [0.18, 0.3, 0.42, 0.58, 0.78];
      const bars = new THREE.InstancedMesh(barGeo, barMat, 5);
      const ca = new THREE.Color(col);
      const cb = new THREE.Color(0xffd27a);
      const cc = new THREE.Color();
      const pts = [];
      heights.forEach((h, i) => {
        const x = -0.4 + i * 0.2;
        dummy.position.set(x, -0.42, 0);
        dummy.quaternion.identity();
        dummy.scale.set(0.12, h, 0.12);
        dummy.updateMatrix();
        bars.setMatrixAt(i, dummy.matrix);
        bars.setColorAt(i, cc.copy(ca).lerp(cb, i / 5));
        pts.push(new THREE.Vector3(x, -0.42 + h + 0.1, 0.0));
      });
      pts.push(new THREE.Vector3(0.56, 0.56, 0));
      bars.instanceMatrix.needsUpdate = true;
      bars.instanceColor.needsUpdate = true;
      const plate = new THREE.Mesh(T(new THREE.BoxGeometry(1.15, 0.03, 0.32)), goldMat);
      plate.position.y = -0.435;
      const curve = new THREE.CatmullRomCurve3(pts);
      const trend = new THREE.Mesh(T(new THREE.TubeGeometry(curve, 64, 0.02, 8, false)), basicGlow(0xffc46b, 3));
      const tip = curve.getPoint(1);
      const tan = curve.getTangent(1).normalize();
      const arrow = new THREE.Mesh(T(new THREE.ConeGeometry(0.05, 0.14, 14)), basicGlow(0xffd27a, 3.5));
      arrow.position.copy(tip);
      arrow.quaternion.setFromUnitVectors(up, tan);
      const nodes = new THREE.InstancedMesh(T(new THREE.SphereGeometry(0.03, 10, 8)), basicGlow(0xfff1c9, 4), 5);
      for (let i = 0; i < 5; i++) {
        dummy.position.copy(pts[i]);
        dummy.quaternion.identity();
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        nodes.setMatrixAt(i, dummy.matrix);
      }
      nodes.instanceMatrix.needsUpdate = true;
      g.add(bars, plate, trend, arrow, nodes);
      return {
        group: g,
        anim: (t) => {
          arrow.scale.setScalar(1 + Math.sin(t * 5) * 0.15);
        },
      };
    }

    function sculptEnglish(col) {
      const g = new THREE.Group();
      const pageMat = T(
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: pageTex,
          emissive: new THREE.Color(col).lerp(new THREE.Color(0xffffff), 0.35),
          emissiveMap: pageTex,
          emissiveIntensity: 1.1,
          roughness: 0.6,
          metalness: 0.0,
          side: THREE.DoubleSide,
        })
      );
      const pageGeo = (sign, lift, curl) => {
        const geo = new THREE.PlaneGeometry(0.5, 0.7, 18, 1);
        const p = geo.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const px = p.getX(i);
          const py = p.getY(i);
          const u = (px + 0.25) / 0.5;
          p.setXYZ(i, sign * u * 0.5, curl * Math.sin(u * Math.PI * 0.85) - 0.03 * u + lift, -py);
        }
        geo.computeVertexNormals();
        return T(geo);
      };
      const book = new THREE.Group();
      const pages = [];
      for (const sign of [-1, 1]) {
        for (let k = 0; k < 3; k++) {
          const m = new THREE.Mesh(pageGeo(sign, -k * 0.018, 0.16 - k * 0.03), pageMat);
          book.add(m);
          if (k === 0) pages.push(m);
        }
      }
      const coverMat = T(new THREE.MeshStandardMaterial({ color: 0x3b1d6e, metalness: 0.5, roughness: 0.4, emissive: col, emissiveIntensity: 0.35 }));
      for (const sign of [-1, 1]) {
        const cover = new THREE.Mesh(T(new THREE.BoxGeometry(0.56, 0.025, 0.78)), coverMat);
        cover.position.set(sign * 0.27, -0.075, 0);
        cover.rotation.z = sign * 0.08;
        book.add(cover);
      }
      const spine = new THREE.Mesh(T(new THREE.CylinderGeometry(0.03, 0.03, 0.78, 10)), goldMat);
      spine.rotation.x = Math.PI / 2;
      spine.position.y = -0.07;
      book.add(spine);
      const ribbon = new THREE.Mesh(T(new THREE.BoxGeometry(0.03, 0.004, 0.5)), basicGlow(0xffc46b, 2.5));
      ribbon.position.set(0.04, 0.005, 0.5);
      ribbon.rotation.x = -0.6;
      book.add(ribbon);
      book.rotation.x = 0.6;
      const halo = glowSprite(col, 1.2, 0.35);
      g.add(book, halo);
      return {
        group: g,
        anim: (t) => {
          pages[0].rotation.z = Math.sin(t * 2.2) * 0.05;
          pages[1].rotation.z = -Math.sin(t * 2.2 + 0.7) * 0.05;
          book.position.y = Math.sin(t * 1.6) * 0.03;
        },
      };
    }

    const sculptFactories = [sculptMath, sculptChem, sculptPhysics, sculptEcon, sculptBusiness, sculptEnglish];

    /* ---------------------------------- pillars ------------------------------------ */
    const shaftGeo = flutedGeo(0.46, 0.4, SHAFT_H, 20, 120, 8);
    const plinthGeo = T(new THREE.BoxGeometry(1.25, 0.34, 1.25));
    const torusA = T(new THREE.TorusGeometry(0.5, 0.085, 10, 48));
    const torusB = T(new THREE.TorusGeometry(0.47, 0.06, 10, 48));
    const echGeo = T(new THREE.CylinderGeometry(0.62, 0.44, 0.22, 40));
    const abaGeo = T(new THREE.BoxGeometry(1.3, 0.18, 1.3));
    const neckGeo = T(new THREE.TorusGeometry(0.44, 0.028, 8, 48));
    const labelGeo = T(new THREE.PlaneGeometry(1, 1));

    const pillars = [];
    SUBJECTS.forEach((S, i) => {
      const col = new THREE.Color(S.color);
      const pg = new THREE.Group();
      pg.position.set(PILLAR_X[i], STY, PILLAR_Z);
      scene.add(pg);

      const plinth = new THREE.Group();
      const pb = new THREE.Mesh(plinthGeo, capMat);
      pb.position.y = 0.17;
      const ta = new THREE.Mesh(torusA, capMat);
      ta.rotation.x = Math.PI / 2;
      ta.position.y = 0.42;
      const tb = new THREE.Mesh(torusB, capMat);
      tb.rotation.x = Math.PI / 2;
      tb.position.y = 0.5;
      const lab = makeLabelTex(S.name, S.color);
      const label = new THREE.Mesh(
        labelGeo,
        T(new THREE.MeshBasicMaterial({ map: lab.tex, color: hdr(0xffffff, 1.5), transparent: true, depthWrite: false, fog: false }))
      );
      let lh = 0.19;
      let lw = lh * lab.aspect;
      if (lw > 1.15) {
        lh *= 1.15 / lw;
        lw = 1.15;
      }
      label.scale.set(lw, lh, 1);
      label.position.set(0, 0.17, 0.628);
      plinth.add(pb, ta, tb, label);
      pg.add(plinth);

      const mat = T(
        new THREE.MeshStandardMaterial({
          color: 0xf0ecf8,
          map: marbleTex,
          roughness: 0.22,
          metalness: 0.18,
          emissive: col,
          emissiveMap: veinTex,
          emissiveIntensity: 0,
        })
      );
      const shaft = new THREE.Mesh(shaftGeo, mat);
      shaft.position.y = SHAFT_Y - SHAFT_H;
      pg.add(shaft);

      const capital = new THREE.Group();
      const ech = new THREE.Mesh(echGeo, capMat);
      ech.position.y = 0.11;
      const aba = new THREE.Mesh(abaGeo, capMat);
      aba.position.y = 0.31;
      const ringMat = basicGlow(col, 2.6);
      const neck = new THREE.Mesh(neckGeo, ringMat);
      neck.rotation.x = Math.PI / 2;
      neck.position.y = 0.0;
      capital.add(ech, aba, neck);
      capital.position.y = SHAFT_Y;
      pg.add(capital);

      const light = new THREE.PointLight(col, 0, 8, 2);
      light.position.set(PILLAR_X[i], 4.4, 4.3);
      scene.add(light);

      const sc = sculptFactories[i](col);
      const holder = new THREE.Group();
      const spin = new THREE.Group();
      spin.add(sc.group);
      holder.add(spin);
      const halo = glowSprite(col, 1.9, 0.0);
      holder.add(halo);
      holder.position.set(PILLAR_X[i], HOVER_Y, PILLAR_Z);
      scene.add(holder);

      const start = pillarStart(i);
      pillars.push({ x: PILLAR_X[i], start, appear: start + 0.85, moveA: 0, plinth, shaft, capital, mat, light, holder, spin, halo, anim: sc.anim });
    });

    // Entablature sweep front and when it reaches each pillar → sculptures glide down before it arrives.
    const sweepFront = (tt) => -7.4 + 14.8 * easeInOutSine(seg(tt, SW_A, SW_B));
    for (const P of pillars) {
      let ta = SW_A;
      while (ta < SW_B && sweepFront(ta) < P.x - 0.75) ta += 0.005;
      P.moveA = Math.max(P.appear + 0.3, ta - 0.42);
    }

    /* ------------------------------ cella & portal --------------------------------- */
    const cella = new THREE.Group();
    cella.position.y = STY - 6.3;
    scene.add(cella);

    const wallShape = new THREE.Shape();
    wallShape.moveTo(-6.4, 0);
    wallShape.lineTo(-1.5, 0);
    wallShape.lineTo(-1.5, 2.85);
    wallShape.absarc(0, 2.85, 1.5, Math.PI, 0, true);
    wallShape.lineTo(1.5, 0);
    wallShape.lineTo(6.4, 0);
    wallShape.lineTo(6.4, 6.08);
    wallShape.lineTo(-6.4, 6.08);
    wallShape.lineTo(-6.4, 0);
    const wallGeo = T(new THREE.ExtrudeGeometry(wallShape, { depth: 0.6, bevelEnabled: false, curveSegments: 40 }));
    planarUV(wallGeo);
    sanitizeNormals(wallGeo);
    const wall = new THREE.Mesh(wallGeo, wallMat);
    wall.position.z = -1.2;
    cella.add(wall);
    const backBox = new THREE.Mesh(T(new THREE.BoxGeometry(12.8, 6.08, 5.4)), wallMat);
    backBox.position.set(0, 3.04, -3.9);
    cella.add(backBox);

    // Alpha "hole": writes (0,0,0,0) so the real page shows through the open portal.
    const hole = new THREE.Mesh(
      T(new THREE.PlaneGeometry(3.1, 4.45)),
      T(
        new THREE.MeshBasicMaterial({
          color: 0x000000,
          fog: false,
          blending: THREE.CustomBlending,
          blendEquation: THREE.AddEquation,
          blendSrc: THREE.ZeroFactor,
          blendDst: THREE.ZeroFactor,
          blendSrcAlpha: THREE.ZeroFactor,
          blendDstAlpha: THREE.ZeroFactor,
        })
      )
    );
    hole.position.set(0, 2.225, -0.9);
    cella.add(hole);

    // Back colonnade (pilasters on the cella) + side peristyle — instanced
    const backCols = [
      [-6.0, -0.42],
      [-4.5, -0.42],
      [-3.0, -0.42],
      [3.0, -0.42],
      [4.5, -0.42],
      [6.0, -0.42],
    ];
    for (const z of [0.6, -1.7, -4.0, -6.3]) {
      backCols.push([-7.0, z]);
      backCols.push([7.0, z]);
    }
    const smallShaft = flutedGeo(0.32, 0.28, 5.88, 16, 64, 4);
    const bcShaft = new THREE.InstancedMesh(smallShaft, pilMat, backCols.length);
    const bcCap = new THREE.InstancedMesh(T(new THREE.BoxGeometry(0.82, 0.2, 0.82)), capMat, backCols.length);
    const bcBase = new THREE.InstancedMesh(T(new THREE.BoxGeometry(0.82, 0.2, 0.82)), capMat, backCols.length);
    backCols.forEach(([x, z], i) => {
      dummy.quaternion.identity();
      dummy.scale.setScalar(1);
      dummy.position.set(x, 0, z);
      dummy.updateMatrix();
      bcShaft.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, 5.98, z);
      dummy.updateMatrix();
      bcCap.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, 0.1, z);
      dummy.updateMatrix();
      bcBase.setMatrixAt(i, dummy.matrix);
    });
    bcShaft.instanceMatrix.needsUpdate = bcCap.instanceMatrix.needsUpdate = bcBase.instanceMatrix.needsUpdate = true;
    cella.add(bcShaft, bcCap, bcBase);

    const archPts = (r, z) => {
      const pts = [];
      for (let i = 0; i <= 4; i++) pts.push(new THREE.Vector3(-r, (i / 4) * 2.85, z));
      for (let i = 1; i < 28; i++) {
        const a = Math.PI - (i / 28) * Math.PI;
        pts.push(new THREE.Vector3(Math.cos(a) * r, 2.85 + Math.sin(a) * r, z));
      }
      for (let i = 4; i >= 0; i--) pts.push(new THREE.Vector3(r, (i / 4) * 2.85, z));
      return new THREE.CatmullRomCurve3(pts);
    };
    const archivolt = new THREE.Mesh(T(new THREE.TubeGeometry(archPts(1.72, -0.5), 110, 0.14, 10, false)), capMat);
    cella.add(archivolt);
    const ARCH_SEG = 150;
    const ARCH_RAD = 8;
    const archGlowGeo = T(new THREE.TubeGeometry(archPts(1.56, -0.52), ARCH_SEG, 0.045, ARCH_RAD, false));
    archGlowGeo.setDrawRange(0, 0);
    const archGlowMat = basicGlow(0xffc46b, 3.2);
    const archGlow = new THREE.Mesh(archGlowGeo, archGlowMat);
    cella.add(archGlow);
    const keystone = new THREE.Mesh(T(new THREE.BoxGeometry(0.42, 0.55, 0.4)), goldMat);
    keystone.position.set(0, 2.85 + 1.72 + 0.1, -0.45);
    cella.add(keystone);

    const seamMat = basicGlow(0xffcf8a, 0);
    const seam = new THREE.Mesh(T(new THREE.BoxGeometry(0.04, 4.3, 0.03)), seamMat);
    seam.position.set(0, 2.15, -0.6);
    cella.add(seam);

    // Ornate double doors
    const leftShape = new THREE.Shape();
    leftShape.moveTo(-1.5, 0);
    leftShape.lineTo(0, 0);
    leftShape.lineTo(0, 4.35);
    leftShape.absarc(0, 2.85, 1.5, Math.PI / 2, Math.PI, false);
    leftShape.lineTo(-1.5, 0);
    const rightShape = new THREE.Shape();
    rightShape.moveTo(0, 0);
    rightShape.lineTo(1.5, 0);
    rightShape.lineTo(1.5, 2.85);
    rightShape.absarc(0, 2.85, 1.5, 0, Math.PI / 2, false);
    rightShape.lineTo(0, 0);
    const doorOpts = { depth: 0.14, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 2, curveSegments: 28 };
    const leftGeo = T(new THREE.ExtrudeGeometry(leftShape, doorOpts));
    leftGeo.translate(1.5, 0, 0);
    planarUV(leftGeo, false);
    sanitizeNormals(leftGeo);
    const rightGeo = T(new THREE.ExtrudeGeometry(rightShape, doorOpts));
    rightGeo.translate(-1.5, 0, 0);
    planarUV(rightGeo, true);
    sanitizeNormals(rightGeo);
    const handleGeo = T(new THREE.TorusGeometry(0.11, 0.018, 8, 28));
    const makeDoor3D = (geo, hingeX, handleX) => {
      const pivot = new THREE.Group();
      pivot.position.set(hingeX, 0, -0.62);
      const m = new THREE.Mesh(geo, doorMat);
      m.position.z = -0.16;
      pivot.add(m);
      const handle = new THREE.Mesh(handleGeo, goldMat);
      handle.position.set(handleX, 2.1, 0.03);
      pivot.add(handle);
      cella.add(pivot);
      return pivot;
    };
    const doorL = makeDoor3D(leftGeo, -1.5, 1.28);
    const doorR = makeDoor3D(rightGeo, 1.5, -1.28);

    /* -------------------------------- entablature ---------------------------------- */
    const ent = new THREE.Group();
    ent.position.x = -7.4;
    scene.add(ent);
    const E = (mesh, x, y, z) => {
      mesh.position.set(x + 7.4, y, z);
      ent.add(mesh);
      return mesh;
    };
    E(new THREE.Mesh(T(new THREE.BoxGeometry(14.8, 1.72, 9.9)), archMat), 0, COL_TOP + 0.86, -1.95);
    E(new THREE.Mesh(T(new THREE.BoxGeometry(14.8, 0.5, 0.32)), archMat), 0, COL_TOP + 0.25, 3.09);
    E(new THREE.Mesh(T(new THREE.BoxGeometry(14.8, 0.9, 0.3)), friezeMat), 0, COL_TOP + 0.95, 3.06);
    E(new THREE.Mesh(T(new THREE.BoxGeometry(15.4, 0.32, 0.6)), archMat), 0, COL_TOP + 1.56, 3.15);
    const filletGeo = T(new THREE.BoxGeometry(14.8, 0.03, 0.03));
    E(new THREE.Mesh(filletGeo, goldLine), 0, COL_TOP + 0.5, 3.265);
    E(new THREE.Mesh(filletGeo, goldLine), 0, COL_TOP + 0.015, 3.265);
    E(new THREE.Mesh(T(new THREE.BoxGeometry(15.4, 0.03, 0.03)), goldLine), 0, ENT_TOP - 0.01, 3.46);
    const DENT = 58;
    const dentils = new THREE.InstancedMesh(T(new THREE.BoxGeometry(0.13, 0.11, 0.12)), archMat, DENT);
    for (let i = 0; i < DENT; i++) {
      dummy.quaternion.identity();
      dummy.scale.setScalar(1);
      dummy.position.set(-7.2 + (14.4 * i) / (DENT - 1) + 7.4, COL_TOP + 1.345, 3.27);
      dummy.updateMatrix();
      dentils.setMatrixAt(i, dummy.matrix);
    }
    dentils.instanceMatrix.needsUpdate = true;
    ent.add(dentils);

    const edgeBarMat = basicGlow(0xffd59a, 4, { transparent: true, opacity: 0, depthWrite: false });
    const edgeBar = new THREE.Mesh(T(new THREE.BoxGeometry(0.06, 1.9, 0.06)), edgeBarMat);
    edgeBar.position.set(-7.4, COL_TOP + 0.85, 3.5);
    const edgeHalo = glowSprite(0xffc46b, 3.2, 0);
    edgeBar.add(edgeHalo);
    scene.add(edgeBar);

    /* --------------------------------- pediment ------------------------------------ */
    const ped = new THREE.Group();
    ped.position.y = ENT_TOP;
    scene.add(ped);
    const triOuter = new THREE.Shape();
    triOuter.moveTo(-7.7, 0);
    triOuter.lineTo(7.7, 0);
    triOuter.lineTo(0, 2.1);
    triOuter.lineTo(-7.7, 0);
    const triHole = new THREE.Path();
    triHole.moveTo(-5.84, 0.28);
    triHole.lineTo(0, 1.87);
    triHole.lineTo(5.84, 0.28);
    triHole.lineTo(-5.84, 0.28);
    triOuter.holes.push(triHole);
    const frameGeo = T(new THREE.ExtrudeGeometry(triOuter, { depth: 0.59, bevelEnabled: false }));
    planarUV(frameGeo);
    sanitizeNormals(frameGeo);
    const pedFrame = new THREE.Mesh(frameGeo, archMat);
    pedFrame.position.z = 2.86;
    ped.add(pedFrame);
    const tymShape = new THREE.Shape();
    tymShape.moveTo(-5.84, 0.28);
    tymShape.lineTo(5.84, 0.28);
    tymShape.lineTo(0, 1.87);
    tymShape.lineTo(-5.84, 0.28);
    const tym = new THREE.Mesh(sanitizeNormals(T(new THREE.ExtrudeGeometry(tymShape, { depth: 0.35, bevelEnabled: false }))), tympMat);
    tym.position.z = 2.56;
    ped.add(tym);

    const paraPts = [];
    for (let i = 0; i <= 40; i++) {
      const x = -4.2 + (8.4 * i) / 40;
      paraPts.push(new THREE.Vector3(x, 0.34 + 1.16 * (1 - (x / 4.2) * (x / 4.2)), 2.98));
    }
    const PARA_SEG = 120;
    const PARA_RAD = 8;
    const paraGeo = T(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(paraPts), PARA_SEG, 0.032, PARA_RAD, false));
    paraGeo.setDrawRange(0, 0);
    ped.add(new THREE.Mesh(paraGeo, basicGlow(0xffc46b, 3.4)));

    const rose = new THREE.Group();
    rose.position.set(0, 0.92, 3.3);
    ped.add(rose);
    const roseDisc = new THREE.Mesh(
      T(new THREE.CircleGeometry(0.56, 48)),
      T(new THREE.MeshBasicMaterial({ map: roseTex, color: hdr(0xffffff, 1.5), fog: false }))
    );
    roseDisc.position.z = -0.36;
    rose.add(roseDisc);
    const roseR1 = new THREE.Mesh(T(new THREE.TorusGeometry(0.55, 0.024, 8, 72)), goldMat);
    const roseR2 = new THREE.Mesh(T(new THREE.TorusGeometry(0.43, 0.018, 8, 64)), goldMat);
    const roseR3 = new THREE.Mesh(T(new THREE.TorusGeometry(0.32, 0.016, 8, 56)), goldMat);
    const roseTick = new THREE.Mesh(T(new THREE.TorusGeometry(0.6, 0.008, 6, 96)), basicGlow(0xa855f7, 3));
    const spokes = new THREE.InstancedMesh(T(new THREE.BoxGeometry(0.012, 0.42, 0.012)), goldLine, 12);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 0.21, Math.sin(a) * 0.21, 0);
      dummy.quaternion.setFromAxisAngle(new THREE.Vector3(0, 0, 1), a - Math.PI / 2);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      spokes.setMatrixAt(i, dummy.matrix);
    }
    spokes.instanceMatrix.needsUpdate = true;
    roseR1.add(spokes);
    const roseCore = new THREE.Mesh(T(new THREE.SphereGeometry(0.07, 16, 12)), basicGlow(0xfff1c9, 5));
    const roseHalo = glowSprite(0xffc46b, 1.8, 0.45);
    rose.add(roseR1, roseR2, roseR3, roseTick, roseCore, roseHalo);

    const acroGeo = T(new THREE.OctahedronGeometry(0.2, 0));
    const acro = [
      [0, 2.36],
      [-7.55, 0.3],
      [7.55, 0.3],
    ].map(([x, y]) => {
      const m = new THREE.Mesh(acroGeo, goldMat);
      m.position.set(x, y, 3.2);
      ped.add(m);
      return m;
    });

    /* ---------------------------------- dome --------------------------------------- */
    const dome = new THREE.Group();
    dome.position.set(0, ENT_TOP, -2.6);
    scene.add(dome);
    const drum = new THREE.Mesh(T(new THREE.CylinderGeometry(3.75, 3.85, 1.7, 64, 1, false)), archMat);
    drum.position.y = 0.85;
    dome.add(drum);
    const drumRingA = new THREE.Mesh(T(new THREE.TorusGeometry(3.88, 0.06, 8, 112)), goldMat);
    drumRingA.rotation.x = Math.PI / 2;
    drumRingA.position.y = 0.06;
    const drumRingB = new THREE.Mesh(T(new THREE.TorusGeometry(3.78, 0.07, 8, 112)), goldMat);
    drumRingB.rotation.x = Math.PI / 2;
    drumRingB.position.y = 1.7;
    dome.add(drumRingA, drumRingB);
    const WIN = 24;
    const winMat = basicGlow(0xffc070, 0);
    const winBase = new THREE.Color(0xffc070);
    const windows = new THREE.InstancedMesh(T(new THREE.BoxGeometry(0.22, 0.8, 0.06)), winMat, WIN);
    for (let i = 0; i < WIN; i++) {
      const a = (i / WIN) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 3.82, 0.85, Math.sin(a) * 3.82);
      dummy.rotation.set(0, Math.PI / 2 - a, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      windows.setMatrixAt(i, dummy.matrix);
    }
    dummy.rotation.set(0, 0, 0);
    windows.instanceMatrix.needsUpdate = true;
    dome.add(windows);

    const shellMat = T(
      new THREE.MeshStandardMaterial({
        color: 0x231c52,
        metalness: 0.65,
        roughness: 0.28,
        emissive: new THREE.Color(0x2a1a6a),
        emissiveIntensity: 0.5,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    const shell = new THREE.Mesh(T(new THREE.SphereGeometry(3.68, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2)), shellMat);
    shell.position.y = 1.7;
    dome.add(shell);

    const RIB_SEG = 40;
    const RIB_RAD = 6;
    const ribPts = [];
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * (Math.PI / 2);
      ribPts.push(new THREE.Vector3(Math.cos(a) * 3.73, Math.sin(a) * 3.73, 0));
    }
    const ribGeo = T(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ribPts), RIB_SEG, 0.05, RIB_RAD, false));
    ribGeo.setDrawRange(0, 0);
    const RIBS = 16;
    const ribs = new THREE.InstancedMesh(ribGeo, goldMat, RIBS);
    for (let i = 0; i < RIBS; i++) {
      dummy.position.set(0, 0, 0);
      dummy.rotation.set(0, (i / RIBS) * Math.PI * 2, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      ribs.setMatrixAt(i, dummy.matrix);
    }
    dummy.rotation.set(0, 0, 0);
    ribs.instanceMatrix.needsUpdate = true;
    ribs.position.y = 1.7;
    ribs.frustumCulled = false;
    dome.add(ribs);

    const latRings = [0.36, 0.72, 1.08].map((phi) => {
      const m = new THREE.Mesh(T(new THREE.TorusGeometry(3.73 * Math.cos(phi), 0.03, 6, 96)), goldMat);
      m.rotation.x = Math.PI / 2;
      m.position.y = 1.7 + 3.73 * Math.sin(phi);
      dome.add(m);
      return m;
    });

    // Geodesic prismatic light arcs
    const icoTmp = new THREE.IcosahedronGeometry(3.75, 5);
    const edgesTmp = new THREE.EdgesGeometry(icoTmp, 1);
    const src = edgesTmp.attributes.position.array;
    const keep = [];
    for (let i = 0; i < src.length; i += 6) {
      if (src[i + 1] < -0.01 || src[i + 4] < -0.01) continue;
      keep.push(i);
    }
    const lp = new Float32Array(keep.length * 6);
    const lh = new Float32Array(keep.length * 2);
    const ls = new Float32Array(keep.length * 2);
    const rr = mulberry32(5);
    keep.forEach((i, k) => {
      for (let j = 0; j < 6; j++) lp[k * 6 + j] = src[i + j];
      const h = ((src[i + 1] + src[i + 4]) * 0.5) / 3.75;
      const s = rr();
      lh[k * 2] = lh[k * 2 + 1] = h;
      ls[k * 2] = ls[k * 2 + 1] = s;
    });
    icoTmp.dispose();
    edgesTmp.dispose();
    const geoLinesGeo = T(new THREE.BufferGeometry());
    geoLinesGeo.setAttribute('position', new THREE.BufferAttribute(lp, 3));
    geoLinesGeo.setAttribute('aH', new THREE.BufferAttribute(lh, 1));
    geoLinesGeo.setAttribute('aSeed', new THREE.BufferAttribute(ls, 1));
    const geoLineU = { uProgress: { value: 0 }, uSettle: { value: 0 } };
    const geoLinesMat = T(
      new THREE.ShaderMaterial({
        uniforms: { uTime, ...geoLineU },
        vertexShader: /* glsl */ `
          attribute float aH;
          attribute float aSeed;
          uniform float uProgress, uTime, uSettle;
          varying float vA;
          varying vec3 vC;
          vec3 hue(float h) { return clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); }
          void main() {
            float th = 0.06 + aH * 0.62 + aSeed * 0.22;
            float a = smoothstep(th, th + 0.09, uProgress);
            vec3 p = position * (1.0 + (1.0 - a) * 0.45);
            p.y += (1.0 - a) * 1.6;
            float az = atan(position.z, position.x + 1e-4);
            vec3 pr = hue(fract(az * 0.159 + aH * 0.5 + uTime * 0.15));
            vC = mix(pr * 1.7 + 0.15, vec3(1.0, 0.76, 0.4) * 0.95, uSettle);
            vA = a;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          varying float vA;
          varying vec3 vC;
          void main() {
            if (vA < 0.004) discard;
            gl_FragColor = vec4(vC * vA, vA * 0.6);
          }`,
        ...ADD,
      })
    );
    const geoLines = new THREE.LineSegments(geoLinesGeo, geoLinesMat);
    geoLines.position.y = 1.7;
    geoLines.frustumCulled = false;
    dome.add(geoLines);

    const lantern = new THREE.Group();
    lantern.position.y = 1.7 + 3.68;
    dome.add(lantern);
    const lanternMat = T(
      new THREE.MeshStandardMaterial({ color: 0xffe2a8, emissive: new THREE.Color(0xffb347), emissiveIntensity: 0, roughness: 0.2, metalness: 0.1 })
    );
    const lanternGlass = new THREE.Mesh(T(new THREE.CylinderGeometry(0.5, 0.6, 0.9, 16, 1, false)), lanternMat);
    lanternGlass.position.y = 0.45;
    const lanternCap = new THREE.Mesh(T(new THREE.ConeGeometry(0.7, 0.55, 16)), goldMat);
    lanternCap.position.y = 1.17;
    const finial = new THREE.Mesh(T(new THREE.SphereGeometry(0.12, 16, 12)), basicGlow(0xfff1c9, 4));
    finial.position.y = 1.58;
    const lanternHalo = glowSprite(0xffc46b, 4.0, 0);
    lanternHalo.position.y = 0.6;
    lantern.add(lanternGlass, lanternCap, finial, lanternHalo);

    function beamMaterial(color, power) {
      return T(
        new THREE.ShaderMaterial({
          uniforms: { uTime, uColor: { value: new THREE.Color(color) }, uIntensity: { value: 0 }, uPower: { value: power } },
          vertexShader: /* glsl */ `
            varying vec2 vUv;
            varying float vF;
            void main() {
              vUv = uv;
              vec4 mv = modelViewMatrix * vec4(position, 1.0);
              vec3 n = normalize(normalMatrix * normal);
              vF = abs(dot(n, normalize(-mv.xyz)));
              gl_Position = projectionMatrix * mv;
            }`,
          fragmentShader: /* glsl */ `
            uniform vec3 uColor;
            uniform float uIntensity, uPower, uTime;
            varying vec2 vUv;
            varying float vF;
            void main() {
              float a = pow(1.0 - vUv.y, uPower) * pow(vF, 1.5) * uIntensity;
              a *= 0.85 + 0.15 * sin(vUv.x * 40.0 + uTime * 3.0);
              if (a < 0.002) discard;
              gl_FragColor = vec4(uColor * a, a * 0.5);
            }`,
          side: THREE.DoubleSide,
          ...ADD,
        })
      );
    }

    const spireGeo = T(new THREE.CylinderGeometry(0.08, 0.34, 1, 20, 1, true));
    spireGeo.translate(0, 0.5, 0);
    const spireMat = beamMaterial(0xffe6b8, 1.3);
    const spire = new THREE.Mesh(spireGeo, spireMat);
    spire.position.y = lantern.position.y + 1.65;
    spire.scale.y = 1e-4;
    spire.frustumCulled = false;
    dome.add(spire);

    /* ---------------------------- volumetric portal light -------------------------- */
    const coneMat = beamMaterial(0xffb866, 1.6);
    const cone = new THREE.Mesh(T(new THREE.CylinderGeometry(3.3, 1.45, 6.6, 48, 1, true)), coneMat);
    const tilt = 0.12;
    cone.rotation.x = Math.PI / 2 + tilt;
    cone.position.set(0, STY + 2.2 - Math.sin(tilt) * 3.3, -0.6 + Math.cos(tilt) * 3.3);
    cone.frustumCulled = false;
    scene.add(cone);

    const poolMat = T(
      new THREE.MeshBasicMaterial({
        map: glowTex,
        color: hdr(0xffb866, 1.6),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      })
    );
    const pool = new THREE.Mesh(T(new THREE.PlaneGeometry(4.6, 4.2)), poolMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0, STY + 0.006, 1.3);
    scene.add(pool);
    const pool2Mat = poolMat.clone();
    T(pool2Mat);
    const pool2 = new THREE.Mesh(T(new THREE.PlaneGeometry(10, 9)), pool2Mat);
    pool2.rotation.x = -Math.PI / 2;
    pool2.position.set(0, 0.008, 8.5);
    scene.add(pool2);

    /* -------------------------------- typography ----------------------------------- */
    const titleVert = /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
    const titleFrag = /* glsl */ `
      uniform sampler2D map;
      uniform vec3 uTint;
      uniform float uReveal, uOpacity, uShine, uEdge;
      varying vec2 vUv;
      void main() {
        vec4 tx = texture2D(map, vUv);
        float edge = uReveal * 1.25 - 0.12;
        float m = 1.0 - smoothstep(edge - 0.1, edge + 0.02, vUv.x);
        float band = exp(-abs(vUv.x - edge) * 28.0) * uEdge * step(0.001, uReveal) * (1.0 - step(0.999, uReveal));
        float shq = (vUv.x - uShine) * 7.0 + (vUv.y - 0.5) * 1.5;
        float sh = exp(-shq * shq);
        vec3 col = tx.rgb * uTint * m + vec3(1.0, 0.86, 0.6) * band * 3.0 + vec3(1.0) * sh * 1.4 * m * uEdge;
        float a = tx.a * clamp(m + band, 0.0, 1.0) * uOpacity;
        if (a < 0.002) discard;
        gl_FragColor = vec4(col, a);
      }`;
    const textLayers = [];
    const textMat = (map, tint, edge, additive) => {
      const m = T(
        new THREE.ShaderMaterial({
          uniforms: {
            map: { value: map },
            uTint: { value: new THREE.Vector3(tint[0], tint[1], tint[2]) },
            uReveal: { value: 0 },
            uOpacity: { value: 1 },
            uShine: { value: -1 },
            uEdge: { value: edge },
          },
          vertexShader: titleVert,
          fragmentShader: titleFrag,
          transparent: true,
          depthWrite: false,
          blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
        })
      );
      return m;
    };
    const titleGroup = new THREE.Group();
    titleGroup.position.set(0, 4.6, 6.4);
    titleGroup.rotation.x = -0.14;
    scene.add(titleGroup);
    const tt = makeTitleTex();
    const st = makeSubtitleTex();
    const textPlane = T(new THREE.PlaneGeometry(1, 1));
    const TH = 1.15;
    const TW = TH * tt.aspect;
    const SH = 0.3;
    const SWd = SH * st.aspect;
    {
      const glow = new THREE.Mesh(textPlane, textMat(tt.glow, [1.4, 1.1, 1.6], 0, true));
      glow.scale.set(TW, TH, 1);
      glow.position.z = -0.2;
      titleGroup.add(glow);
      textLayers.push({ m: glow.material, kind: 'title' });
      const LAYERS = 8;
      for (let k = LAYERS; k >= 1; k--) {
        const f = k / LAYERS;
        const tint = [lerp(0.55, 0.1, f), lerp(0.4, 0.06, f), lerp(0.25, 0.04, f)];
        const layer = new THREE.Mesh(textPlane, textMat(tt.tex, tint, 0, false));
        layer.scale.set(TW, TH, 1);
        layer.position.set(0, -0.006 * k, -0.018 * k);
        titleGroup.add(layer);
        textLayers.push({ m: layer.material, kind: 'title' });
      }
      const front = new THREE.Mesh(textPlane, textMat(tt.tex, [1.5, 1.45, 1.4], 1, false));
      front.scale.set(TW, TH, 1);
      titleGroup.add(front);
      textLayers.push({ m: front.material, kind: 'title' });
      for (let k = 3; k >= 0; k--) {
        const tint = k === 0 ? [1.35, 1.3, 1.25] : [0.35 - k * 0.07, 0.25 - k * 0.05, 0.15 - k * 0.03];
        const sub = new THREE.Mesh(textPlane, textMat(st.tex, tint, k === 0 ? 1 : 0, false));
        sub.scale.set(SWd, SH, 1);
        sub.position.set(0, -0.86 - 0.005 * k, -0.015 * k);
        titleGroup.add(sub);
        textLayers.push({ m: sub.material, kind: 'sub' });
      }
    }

    /* -------------------------- equations (canvas sprites) ------------------------- */
    const eqs = [];
    SUBJECTS.forEach((S, i) => {
      S.eqs.forEach((txt, j) => {
        const { tex, aspect } = makeEquationTex(txt, S.color);
        const mat = T(
          new THREE.SpriteMaterial({
            map: tex,
            color: hdr(0xffffff, 1.6),
            transparent: true,
            opacity: 0,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            fog: false,
          })
        );
        const sp = new THREE.Sprite(mat);
        const h = 0.34;
        sp.scale.set(h * aspect, h, 1);
        scene.add(sp);
        eqs.push({ sp, mat, x: PILLAR_X[i], start: pillarStart(i) + j * 0.2, a0: j * 2.1 + i * 0.9, dir: i % 2 ? -1 : 1, w: h * aspect, h });
      });
    });

    /* --------------------------- spiral particle ribbons --------------------------- */
    const RIB_PER = 2;
    const RIB_N = 220;
    const ribTotal = 6 * RIB_PER * RIB_N;
    const rPos = new Float32Array(ribTotal * 3);
    const rCol = new Float32Array(ribTotal * 3);
    const rData = new Float32Array(ribTotal * 4);
    {
      const r = mulberry32(21);
      const gold = new THREE.Color(0xffc46b);
      const c = new THREE.Color();
      let n = 0;
      for (let i = 0; i < 6; i++) {
        const accent = new THREE.Color(SUBJECTS[i].color);
        for (let rb = 0; rb < RIB_PER; rb++) {
          for (let k = 0; k < RIB_N; k++) {
            rPos[n * 3] = PILLAR_X[i];
            rPos[n * 3 + 1] = STY;
            rPos[n * 3 + 2] = PILLAR_Z;
            c.copy(r() < 0.3 ? gold : accent);
            rCol[n * 3] = c.r;
            rCol[n * 3 + 1] = c.g;
            rCol[n * 3 + 2] = c.b;
            rData[n * 4] = k / RIB_N + r() * 0.004;
            rData[n * 4 + 1] = rb * Math.PI + i * 0.7;
            rData[n * 4 + 2] = pillarStart(i) - 0.05;
            rData[n * 4 + 3] = r();
            n++;
          }
        }
      }
    }
    const ribbonGeo = T(new THREE.BufferGeometry());
    ribbonGeo.setAttribute('position', new THREE.BufferAttribute(rPos, 3));
    ribbonGeo.setAttribute('aColor', new THREE.BufferAttribute(rCol, 3));
    ribbonGeo.setAttribute('aData', new THREE.BufferAttribute(rData, 4));
    const ribbonMat = T(
      new THREE.ShaderMaterial({
        uniforms: { uTime, uPixel },
        vertexShader: /* glsl */ `
          attribute vec4 aData;
          attribute vec3 aColor;
          uniform float uTime, uPixel;
          varying vec3 vColor;
          varying float vAlpha;
          void main() {
            float phase = aData.x; float off = aData.y; float start = aData.z; float rnd = aData.w;
            float lt = (uTime - start) / 1.5;
            float head = clamp(lt * 1.15, 0.0, 1.0);
            float vis = (1.0 - smoothstep(head - 0.1, head + 0.02, phase)) * step(0.0, lt) * (1.0 - smoothstep(0.95, 1.6, lt));
            float squeeze = mix(1.0, 0.5, smoothstep(0.75, 1.5, lt));
            float ang = off + phase * 12.566 + uTime * 2.4 + rnd * 0.4;
            float r = (0.78 + 0.22 * sin(phase * 10.0 + rnd * 6.2831) + rnd * 0.18) * squeeze;
            vec3 p = position + vec3(cos(ang) * r, 0.15 + phase * 6.0 + (rnd - 0.5) * 0.12, sin(ang) * r);
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            float hb = 1.0 - smoothstep(0.0, 0.12, abs(phase - head));
            gl_PointSize = vis > 0.0 ? (0.045 + rnd * 0.06) * (1.0 + 2.2 * hb) * uPixel / max(0.2, -mv.z) : 0.0;
            vColor = aColor * (1.6 + 2.5 * hb);
            vAlpha = vis;
          }`,
        fragmentShader: /* glsl */ `
          varying vec3 vColor;
          varying float vAlpha;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float a = (1.0 - smoothstep(0.0, 0.5, d)) * vAlpha;
            if (a < 0.003) discard;
            gl_FragColor = vec4(vColor * a, a * 0.5);
          }`,
        ...ADD,
      })
    );
    const ribbons = new THREE.Points(ribbonGeo, ribbonMat);
    ribbons.frustumCulled = false;
    scene.add(ribbons);

    /* -------------------------------- dust motes ----------------------------------- */
    const DUST = 900;
    const dPos = new Float32Array(DUST * 3);
    const dRand = new Float32Array(DUST * 4);
    {
      const r = mulberry32(99);
      for (let i = 0; i < DUST; i++) {
        dPos[i * 3] = (r() - 0.5) * 50;
        dPos[i * 3 + 1] = r() * 18;
        dPos[i * 3 + 2] = -15 + r() * 38;
        dRand[i * 4] = r();
        dRand[i * 4 + 1] = r();
        dRand[i * 4 + 2] = r();
        dRand[i * 4 + 3] = r();
      }
    }
    const dustGeo = T(new THREE.BufferGeometry());
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
    dustGeo.setAttribute('aRand', new THREE.BufferAttribute(dRand, 4));
    const dustU = { uOpacity: { value: 0 } };
    const dustMat = T(
      new THREE.ShaderMaterial({
        uniforms: { uTime, uPixel, ...dustU },
        vertexShader: /* glsl */ `
          attribute vec4 aRand;
          uniform float uTime, uPixel, uOpacity;
          varying vec3 vC;
          varying float vA;
          vec3 hue(float h) { return clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); }
          void main() {
            vec3 p = position;
            p.y = mod(p.y + uTime * (0.25 + aRand.x * 0.45), 18.0) - 1.0;
            p.x += sin(uTime * 0.35 + aRand.y * 6.2831) * 0.6;
            p.z += cos(uTime * 0.3 + aRand.z * 6.2831) * 0.6;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = (0.035 + aRand.x * 0.07) * uPixel / max(0.3, -mv.z);
            vec3 gold = vec3(1.0, 0.78, 0.38);
            vC = mix(gold, hue(fract(aRand.w * 3.7)) * 0.8 + 0.2, step(0.7, aRand.w));
            float tw = 0.55 + 0.45 * sin(uTime * (1.5 + aRand.y * 3.0) + aRand.z * 30.0);
            vA = tw * uOpacity * smoothstep(-1.0, 1.5, p.y) * (1.0 - smoothstep(12.0, 17.0, p.y));
          }`,
        fragmentShader: /* glsl */ `
          varying vec3 vC;
          varying float vA;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float a = (1.0 - smoothstep(0.05, 0.5, d)) * vA;
            if (a < 0.003) discard;
            gl_FragColor = vec4(vC * 1.8 * a, a * 0.4);
          }`,
        ...ADD,
      })
    );
    const dust = new THREE.Points(dustGeo, dustMat);
    dust.frustumCulled = false;
    scene.add(dust);

    /* ------------------------------ post-processing -------------------------------- */
    const FSQ_VERT = /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

    // Sanitises the HDR scene (kills any NaN/Inf so bloom can never smear them) and copies the
    // pre-bloom image (with correct alpha) aside so transparency can be restored after bloom.
    class CaptureAlphaPass extends D.Pass {
      constructor(target) {
        super();
        this.target = target;
        this.needsSwap = true;
        this.mat = T(
          new THREE.ShaderMaterial({
            uniforms: { tDiffuse: { value: null } },
            vertexShader: FSQ_VERT,
            fragmentShader: /* glsl */ `
              uniform sampler2D tDiffuse;
              varying vec2 vUv;
              void main() {
                vec4 c = texture2D(tDiffuse, vUv);
                if (any(isnan(c)) || any(isinf(c))) c = vec4(0.0);
                c.rgb = clamp(c.rgb, vec3(0.0), vec3(48.0));
                c.a = clamp(c.a, 0.0, 1.0);
                gl_FragColor = c;
              }`,
            blending: THREE.NoBlending,
            depthTest: false,
            depthWrite: false,
          })
        );
        this.quad = new D.FullScreenQuad(this.mat);
      }
      render(r, writeBuffer, readBuffer) {
        this.mat.uniforms.tDiffuse.value = readBuffer.texture;
        r.setRenderTarget(writeBuffer);
        this.quad.render(r);
        r.setRenderTarget(this.target);
        this.quad.render(r);
      }
      setSize(w, h) {
        this.target.setSize(w, h);
      }
      dispose() {
        this.quad.dispose();
      }
    }

    const samples = pixelRatio >= 1.5 ? 2 : 4;
    const rt = new THREE.WebGLRenderTarget(Math.round(W * pixelRatio), Math.round(H * pixelRatio), {
      type: THREE.HalfFloatType,
      samples,
    });
    composer = new D.EffectComposer(renderer, rt);
    composer.setPixelRatio(pixelRatio);
    composer.setSize(W, H);
    baseRT = new THREE.WebGLRenderTarget(Math.round(W * pixelRatio), Math.round(H * pixelRatio), { type: THREE.HalfFloatType });

    const renderPass = new D.RenderPass(scene, camera);
    const capture = new CaptureAlphaPass(baseRT);
    bloom = new D.UnrealBloomPass(new THREE.Vector2(W, H), 0.8, 0.55, 0.85);
    const fixAlpha = new D.ShaderPass(
      T(
        new THREE.ShaderMaterial({
          uniforms: { tDiffuse: { value: null }, tBase: { value: baseRT.texture } },
          vertexShader: FSQ_VERT,
          fragmentShader: /* glsl */ `
            uniform sampler2D tDiffuse;
            uniform sampler2D tBase;
            varying vec2 vUv;
            void main() {
              vec4 c = texture2D(tDiffuse, vUv);
              vec4 b = texture2D(tBase, vUv);
              vec3 glow = max(c.rgb - b.rgb, 0.0);
              float a = clamp(b.a + max(max(glow.r, glow.g), glow.b), 0.0, 1.0);
              gl_FragColor = vec4(c.rgb, a);
            }`,
          blending: THREE.NoBlending,
          depthTest: false,
          depthWrite: false,
        })
      )
    );
    const output = new D.OutputPass();
    for (const p of [renderPass, capture, bloom, fixAlpha, output]) {
      composer.addPass(p);
      passes.push(p);
    }

    applySize = () => {
      [W, H] = getSize();
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(W, H, false);
      composer.setPixelRatio(pixelRatio);
      composer.setSize(W, H);
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', onResize);
    if (typeof ResizeObserver !== 'undefined' && canvas.parentNode) {
      ro = new ResizeObserver(onResize);
      ro.observe(canvas.parentNode);
    }

    /* --------------------------------- camera -------------------------------------- */
    const camPos = new THREE.Vector3();
    const camTgt = new THREE.Vector3();
    const P0 = new THREE.Vector3();
    const P1 = new THREE.Vector3();
    const P2 = new THREE.Vector3(0, 2.95, 5.0);
    const P3 = new THREE.Vector3(0, 2.75, -0.3);
    function updateCamera(t) {
      const fit = Math.max(1, 1.5 / camera.aspect);
      const hR = 19 * fit;
      if (t < 3.5) {
        const uA = easeInOutSine(seg(t, 0, 3.5));
        const sm = uA * uA * (3 - 2 * uA);
        const az = lerp(-1.0, 0, uA);
        const rad = lerp(27 * fit, hR, uA);
        camPos.set(Math.sin(az) * rad, lerp(1.0, 7.4, sm), 0.5 + Math.cos(az) * rad);
        camTgt.set(lerp(-1.5, 0, uA), lerp(3.4, 7.0, sm), lerp(1.5, 0, uA));
        camera.fov = 42;
      } else {
        const v = seg(t, 3.5, DURATION);
        const u = easeInOutCubic(v);
        P0.set(0, 7.4, 0.5 + hR);
        P1.set(0, 6.2, 0.5 + hR * 0.6);
        const a = 1 - u;
        const b0 = a * a * a;
        const b1 = 3 * a * a * u;
        const b2 = 3 * a * u * u;
        const b3 = u * u * u;
        camPos.set(0, b0 * P0.y + b1 * P1.y + b2 * P2.y + b3 * P3.y, b0 * P0.z + b1 * P1.z + b2 * P2.z + b3 * P3.z);
        const tv = easeInOutSine(v);
        camTgt.set(0, lerp(7.0, 2.8, tv), lerp(0, -12, tv));
        camera.fov = 42 + 10 * easeInCubic(v);
      }
      const sway = 1 - seg(t, 3.5, 4.6);
      camPos.x += Math.sin(t * 0.8) * 0.12 * sway;
      camPos.y += Math.sin(t * 1.3) * 0.05 * sway;
      camera.position.copy(camPos);
      camera.lookAt(camTgt);
      camera.updateProjectionMatrix();
      sky.position.copy(camera.position);
    }

    /* --------------------------------- timeline ------------------------------------ */
    const DOOR_OPEN = Math.PI * 0.5;
    update = (t) => {
      uTime.value = t;
      updateCamera(t);
      uPixel.value = canvas.height / (2 * Math.tan((camera.fov * Math.PI) / 360));

      const pulse = Math.sin(Math.PI * seg(t, 3.6, 4.4));

      // atmosphere
      dustU.uOpacity.value = seg(t, 0, 0.6);
      gridU.uGrid.value = seg(t, 0, 0.8) * (1 - 0.5 * seg(t, 4.2, 5.0));
      gridU.uR1.value = 48 * easeOutCubic(seg(t, 0, 3.2));
      gridU.uA1.value = seg(t, 0, 0.15) * (1 - seg(t, 0.4, 3.2));
      gridU.uR2.value = 40 * easeOutCubic(seg(t, 3.65, 5.0));
      gridU.uA2.value = seg(t, 3.65, 3.8) * (1 - seg(t, 3.9, 5.0));

      // stylobate
      stylo.position.y = -0.8 * (1 - easeOutCubic(seg(t, 0, 0.6)));
      for (let i = 0; i < edgeLines.length; i++) {
        edgeLines[i].scale.x = tiny(easeInOutCubic(seg(t, 0.15 + i * 0.08, 0.8 + i * 0.08)));
      }

      // pillars + sculptures
      for (let i = 0; i < pillars.length; i++) {
        const P = pillars[i];
        const s = P.start;
        P.plinth.scale.setScalar(tiny(easeOutBack(seg(t, s, s + 0.3))));
        const rE = easeInOutCubic(seg(t, s + 0.05, s + 0.85));
        P.shaft.position.y = SHAFT_Y - SHAFT_H * (1 - rE);
        P.capital.position.y = SHAFT_Y + SHAFT_H * rE;
        P.capital.scale.setScalar(tiny(easeOutBack(seg(t, s, s + 0.35))));
        const forge = seg(t, s + 0.05, s + 0.95);
        P.mat.emissiveIntensity = 0.5 + 2.6 * Math.sin(Math.PI * forge) + 0.9 * pulse;
        P.light.intensity = 4.5 * easeOutCubic(seg(t, s, s + 0.8)) * (1 + 0.6 * pulse);

        const aE = seg(t, P.appear, P.appear + 0.4);
        const mE = easeInOutCubic(seg(t, P.moveA, P.moveA + 0.32));
        P.holder.visible = aE > 0;
        if (aE > 0) {
          P.holder.position.set(
            P.x,
            lerp(HOVER_Y, MOUNT_Y, mE) + Math.sin(t * 2.2 + i) * 0.05,
            lerp(PILLAR_Z, MOUNT_Z, mE) + Math.sin(Math.PI * mE) * 0.35
          );
          P.holder.scale.setScalar(tiny(easeOutBack(aE) * lerp(1, 0.9, mE)));
          P.spin.rotation.y = t * 0.8 + i * 1.3;
          P.halo.material.opacity = 0.35 * aE + 0.25 * pulse;
          P.anim(t);
        }
      }

      // equations spiralling up each pillar
      for (let k = 0; k < eqs.length; k++) {
        const q = eqs[k];
        const p = seg(t, q.start, q.start + 1.35);
        const on = p > 0 && p < 1;
        q.sp.visible = on;
        if (!on) continue;
        const a = q.a0 + p * Math.PI * 2 * 1.1 * q.dir;
        const r = 1.08 + 0.12 * Math.sin(p * 7);
        q.sp.position.set(q.x + Math.cos(a) * r, STY + 0.9 + 5.2 * easeInOutSine(p), PILLAR_Z + Math.sin(a) * r);
        const bump = Math.sin(Math.PI * p);
        q.mat.opacity = Math.pow(bump, 0.6);
        const sc = 0.8 + 0.3 * bump;
        q.sp.scale.set(q.w * sc, q.h * sc, 1);
      }

      // cella + back colonnade rise
      cella.position.y = STY - 6.3 * (1 - easeInOutCubic(seg(t, 0.3, 1.45)));

      // entablature sweep
      const sw = seg(t, SW_A, SW_B);
      const eP = easeInOutSine(sw);
      ent.visible = eP > 0;
      ent.scale.x = tiny(eP);
      const barOn = Math.sin(Math.PI * sw);
      edgeBar.visible = barOn > 0.001;
      edgeBar.position.x = -7.4 + 14.8 * eP;
      edgeBarMat.opacity = barOn;
      edgeHalo.material.opacity = 0.8 * barOn;

      // pediment, vault, astrolabe rose window
      const pE = easeOutCubic(seg(t, 2.15, 2.85));
      ped.visible = pE > 0;
      ped.position.y = ENT_TOP + 2.4 * (1 - pE);
      ped.scale.set(1, tiny(0.2 + 0.8 * pE), 1);
      const paraP = easeInOutCubic(seg(t, 2.45, 3.15));
      paraGeo.setDrawRange(0, Math.floor(PARA_SEG * paraP) * PARA_RAD * 6);
      rose.scale.setScalar(tiny(easeOutBack(seg(t, 2.45, 3.0))));
      roseR1.rotation.z = t * 0.5;
      roseR2.rotation.y = Math.sin(t * 1.1) * 0.7;
      roseR3.rotation.x = t * 1.4;
      roseTick.rotation.z = -t * 0.3;
      roseHalo.material.opacity = 0.45 + 0.3 * pulse;
      const acE = tiny(easeOutBack(seg(t, 2.7, 3.05)));
      for (let k = 0; k < acro.length; k++) {
        acro[k].scale.setScalar(acE);
        acro[k].rotation.y = t * 1.5 + k;
      }

      // dome
      const dE = easeOutCubic(seg(t, 1.95, 2.55));
      dome.visible = dE > 0;
      dome.position.y = ENT_TOP - 2.0 * (1 - dE);
      const ribP = easeInOutCubic(seg(t, 2.15, 3.0));
      ribGeo.setDrawRange(0, Math.floor(RIB_SEG * ribP) * RIB_RAD * 6);
      geoLineU.uProgress.value = seg(t, 2.05, 3.15);
      geoLineU.uSettle.value = seg(t, 2.95, 3.5);
      const shO = 0.62 * easeInOutSine(seg(t, 2.6, 3.4));
      shellMat.opacity = shO;
      shellMat.depthWrite = shO > 0.4;
      const lrE = tiny(easeOutCubic(seg(t, 2.5, 3.1)));
      for (let k = 0; k < latRings.length; k++) latRings[k].scale.setScalar(lrE);
      winMat.color.copy(winBase).multiplyScalar(3.0 * seg(t, 2.4, 2.9) + 1.5 * pulse);
      const lE = easeOutBack(seg(t, 2.9, 3.3));
      lantern.scale.setScalar(tiny(lE));
      lanternMat.emissiveIntensity = 4 * seg(t, 2.9, 3.3) + 2 * pulse;
      lanternHalo.material.opacity = 0.7 * seg(t, 2.9, 3.3);
      const spE = easeOutCubic(seg(t, 3.0, 3.7));
      spire.scale.y = tiny(spE * 42);
      spireMat.uniforms.uIntensity.value = spE * (0.9 + 0.1 * Math.sin(t * 9)) * (1 - 0.6 * seg(t, 4.3, 5.0));

      // portal: glowing archway, seam light, volumetric cone, doors
      const archP = easeInOutCubic(seg(t, 2.55, 3.15));
      archGlowGeo.setDrawRange(0, Math.floor(ARCH_SEG * archP) * ARCH_RAD * 6);
      const doorE = easeInOutCubic(seg(t, 3.65, 4.55));
      doorL.rotation.y = -DOOR_OPEN * doorE;
      doorR.rotation.y = DOOR_OPEN * doorE;
      seam.visible = doorE < 0.2;
      seamMat.color.setRGB(1.0, 0.78, 0.5).multiplyScalar(4.0 * seg(t, 2.7, 3.2) * (1 - seg(t, 3.65, 3.85)) + 0.0001);
      doorMat.emissiveIntensity = 0.25 + 1.1 * seg(t, 2.7, 3.3) + 1.2 * Math.sin(Math.PI * doorE);
      const fadeLight = 1 - seg(t, 4.0, 4.35);
      coneMat.uniforms.uIntensity.value = (0.45 * seg(t, 2.9, 3.4) + 0.9 * seg(t, 3.6, 3.95)) * fadeLight;
      cone.visible = coneMat.uniforms.uIntensity.value > 0.001;
      poolMat.opacity = (0.5 * seg(t, 2.9, 3.4) + 0.4 * seg(t, 3.6, 3.95)) * (1 - seg(t, 4.0, 4.4));
      pool2Mat.opacity = 0.6 * poolMat.opacity;
      portalLight.intensity = (16 * seg(t, 2.8, 3.4) + 18 * seg(t, 3.6, 3.95)) * (1 - seg(t, 4.1, 4.6));

      // typography
      const tR = easeInOutSine(seg(t, 2.75, 3.4));
      const sR = easeInOutSine(seg(t, 3.0, 3.55));
      const tOut = easeInCubic(seg(t, 3.7, 4.15));
      titleGroup.visible = t > 2.7 && tOut < 1;
      titleGroup.position.y = 4.6 + 0.7 * tOut;
      titleGroup.scale.setScalar(1 + 0.12 * tOut);
      const shine = lerp(-0.3, 1.3, seg(t, 3.25, 3.9));
      for (let k = 0; k < textLayers.length; k++) {
        const L = textLayers[k];
        const u = L.m.uniforms;
        u.uReveal.value = L.kind === 'title' ? tR : sR;
        u.uOpacity.value = 1 - tOut;
        u.uShine.value = shine;
      }

      // global flare at the portal moment
      bloom.strength = 0.8 + 0.3 * pulse;
      renderer.toneMappingExposure = 1.0 + 0.08 * pulse;
    };

    /* --------------------------------- frame loop ---------------------------------- */
    let t = 0;
    let last = 0;
    let exitT0 = -1;
    let exitDur = 0.45;
    let perfFrames = 0;
    let perfAccum = 0;
    let perfChecks = 0;

    const beginExit = (d) => {
      if (exitT0 >= 0) return;
      exitT0 = t;
      exitDur = d;
    };

    const frame = (now) => {
      if (destroyed) return;
      raf = requestAnimationFrame(frame);
      try {
        const raw = Math.max(0, (now - last) / 1000);
        last = now;
        const dt = Math.min(raw, 1 / 20);
        t += dt;

        // Adaptive resolution: if the GPU cannot hold ~50fps, step the pixel ratio down (max twice).
        if (perfChecks < 2 && t > 0.3) {
          perfFrames++;
          perfAccum += Math.min(raw, 0.1);
          if (perfFrames >= 40) {
            const avg = perfAccum / perfFrames;
            if (avg > 1 / 50 && pixelRatio > 1) {
              pixelRatio = Math.max(1, pixelRatio - 0.5);
              applySize();
            }
            perfFrames = 0;
            perfAccum = 0;
            perfChecks++;
          }
        }

        if (exitT0 < 0 && t >= FADE_START) beginExit(DURATION - FADE_START);
        update(Math.min(t, DURATION + 0.5));
        composer.render(dt);

        if (exitT0 >= 0) {
          const k = clamp01((t - exitT0) / exitDur);
          canvas.style.opacity = String(1 - easeInOutSine(k));
          if (k >= 1) finish();
        }
      } catch (err) {
        console.warn('[intro3d] render error, ending intro:', err);
        finish();
      }
    };

    const startNow = () => {
      if (destroyed) return;
      try {
        renderer.compile(scene, camera); // compile every program up-front (all objects visible here)
        update(0);
        composer.render(0);
        canvas.style.background = 'transparent';
        started = true;
        last = performance.now();
        raf = requestAnimationFrame(frame);
      } catch (err) {
        console.warn('[intro3d] could not start, skipping intro:', err);
        finish();
      }
    };
    raf = requestAnimationFrame(startNow);

    return {
      skip() {
        if (finished) return;
        if (!started) {
          finish();
          return;
        }
        beginExit(0.42);
      },
    };
  } catch (err) {
    destroy();
    throw err;
  }
}
