/**
 * The 3D keyboards of the Tech Stack section, in plain three.js.
 * Keycap mesh, proportions, camera angle and key travel follow Naresh Khatri's
 * 3d-portfolio (MIT, see public/keyboard/LICENSE.txt).
 *
 * Kept light on purpose:
 * - one canvas for every board, and only boards on screen are drawn;
 * - frames are drawn only while something moves, then the loop stops;
 * - the pixel ratio (and, last, the shadows) step down on slow devices.
 * Loaded by TechStack.tsx once the page is idle, so three.js is not in the first bundle.
 */
import {
  Box3,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  LinearToneMapping,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OrthographicCamera,
  PCFShadowMap,
  PlaneGeometry,
  Raycaster,
  Scene,
  ShadowMaterial,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";

export type KeyDef = { name: string; note: string; color: string; legend?: string; svg: SVGSVGElement | null };
export type BoardDef = { idle: { name: string; note: string }; keys: KeyDef[] };
export type Insets = { top: number; bottom: number };

export const COLUMNS = 5;

// Proportions in key widths.
const PITCH = 1.04468;
const KEY_Y = 1.21117;
const KEY_TOP = 0.131;
const PRESS = 0.458;
const RIM = 0.485; // case border around the outer keys
const LIFT = 2.1; // how high the keys wait before they drop in
const INK = "#0f1419";

type Spring = { x: number; v: number };
type Key = {
  group: Group;
  material: MeshStandardMaterial;
  y: Spring;
  rest: Vector3;
  lift: number;
  dropAt: number;
  rippleAt: number;
  held: Set<string>;
};
type Board = {
  def: BoardDef;
  root: Group;
  keys: Key[];
  label: { draw: (key: KeyDef | null) => void; shown: KeyDef | null };
};

/** Semi-implicit spring step. */
function step(s: Spring, target: number, w: number, z: number, dt: number) {
  s.v += (w * w * (target - s.x) - 2 * z * w * s.v) * dt;
  s.x += s.v * dt;
}

/** Let the page handle input and scrolling between two heavy start-up steps. */
const breathe = () => new Promise((done) => setTimeout(done, 30));

async function loadKeycap() {
  const res = await fetch("/keyboard/keycap.bin");
  if (!res.ok) throw new Error(`keycap.bin: HTTP ${res.status}`);
  const buf = await res.arrayBuffer();
  const [verts, count] = new Uint32Array(buf, 0, 2);
  const packed = new Int16Array(buf, 8, verts * 3);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(Float32Array.from(packed, (v) => (v / 32767) * 0.65), 3));
  geometry.setIndex(new BufferAttribute(new Uint16Array(buf, 8 + verts * 6, count), 1));
  geometry.setAttribute("normal", new BufferAttribute(new Int8Array(buf, 8 + verts * 6 + count * 2, verts * 3), 3, true));
  return geometry;
}

/** The case: rounded rectangles lofted into a tray with a recessed plate. */
function caseGeometry(halfX: number, halfZ: number, openX: number, openZ: number) {
  const SEG = 10;
  const ring = (hx: number, hz: number, r: number, y: number) => {
    const out: number[][] = [];
    for (let c = 0; c < 4; c++) {
      const cx = (c === 0 || c === 3 ? 1 : -1) * (hx - r);
      const cz = (c < 2 ? 1 : -1) * (hz - r);
      for (let s = 0; s <= SEG; s++) {
        const a = ((c + s / SEG) * Math.PI) / 2;
        out.push([cx + Math.cos(a) * r, y, cz + Math.sin(a) * r]);
      }
    }
    return out;
  };
  const rings = [
    ring(halfX - 0.08, halfZ - 0.08, 0.26, 0),
    ring(halfX, halfZ, 0.34, 0.08),
    ring(halfX, halfZ, 0.34, 0.65),
    ring(halfX - 0.018, halfZ - 0.018, 0.322, 0.73),
    ring(halfX - 0.055, halfZ - 0.055, 0.285, 0.77),
    ring(openX + 0.025, openZ + 0.025, 0.145, 0.77),
    ring(openX, openZ, 0.12, 0.745),
    ring(openX, openZ, 0.12, 0.55),
  ];
  const pos: number[] = [];
  const idx: number[] = [];
  // Each band has its own vertices: smooth around the case, crisp between bands.
  for (let b = 0; b < rings.length - 1; b++) {
    const base = pos.length / 3;
    const n = rings[b].length;
    for (const p of [...rings[b], ...rings[b + 1]]) pos.push(...p);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      idx.push(base + i, base + n + i, base + n + j, base + i, base + n + j, base + j);
    }
  }
  // Recessed plate under the keys.
  const last = rings[rings.length - 1];
  const centre = pos.length / 3;
  pos.push(0, 0.55, 0);
  for (const p of last) pos.push(...p);
  for (let i = 0; i < last.length; i++) idx.push(centre, centre + 1 + ((i + 1) % last.length), centre + 1 + i);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  geometry.setIndex(idx);
  geometry.computeVertexNormals();
  return geometry;
}

const luminance = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
};

/** Logo (or a short text legend, as on real keycaps) printed on a key. */
async function legendTexture(key: KeyDef, font: string) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const ink = luminance(key.color) > 0.68 ? INK : "#ffffff";
  if (key.svg) {
    const svg = key.svg.cloneNode(true) as SVGSVGElement;
    svg.removeAttribute("class");
    svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.style.color = ink;
    const img = new Image();
    img.src = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
    await img.decode();
    ctx.drawImage(img, 8, 8, size - 16, size - 16);
  } else {
    const text = key.legend ?? key.name;
    ctx.fillStyle = ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 100px ${font}`;
    const fit = Math.min(1.25, (size - 6) / ctx.measureText(text).width);
    ctx.font = `700 ${Math.floor(100 * fit)}px ${font}`;
    ctx.fillText(text, size / 2, size / 2 + 4);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export async function createKeyboards(
  canvas: HTMLCanvasElement,
  defs: BoardDef[],
  opts: { reduce: boolean; insets: () => Insets; onPress: (down: boolean) => void },
) {
  const font = getComputedStyle(document.body).fontFamily;
  const [cap, legends] = await Promise.all([
    loadKeycap(),
    // One board at a time, with a pause between, so the page stays responsive.
    document.fonts.ready.then(async () => {
      const out: CanvasTexture[][] = [];
      for (const d of defs) {
        out.push(await Promise.all(d.keys.map((k) => legendTexture(k, font))));
        await breathe();
      }
      return out;
    }),
  ]);

  await breathe();
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = LinearToneMapping;
  renderer.toneMappingExposure = 0.8;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  await breathe();

  // ---- lights, floor, camera -------------------------------------------------
  const sun = new DirectionalLight("#ffffff", 2.6);
  sun.position.set(-6, 10, -3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 9;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 });
  // Sky and ground light instead of an environment map: that map alone froze
  // the page for half a second while it was being built.
  scene.add(sun, new HemisphereLight("#ffffff", "#aeb6c4", 1.9));

  const floorMaterial = new ShadowMaterial({ color: INK, opacity: 0.2 });
  const floorGeometry = new PlaneGeometry(60, 60).rotateX(-Math.PI / 2);
  const floor = new Mesh(floorGeometry, floorMaterial);
  floor.position.y = -0.5;
  floor.receiveShadow = true;
  scene.add(floor);

  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 80);
  camera.position.set(-18, 18.5, 18);
  camera.lookAt(0, 0.5, 0);
  camera.updateMatrixWorld();

  // ---- boards ------------------------------------------------------------------
  const rows = Math.max(...defs.map((d) => Math.ceil(d.keys.length / COLUMNS)));
  const halfKeysX = ((COLUMNS - 1) * PITCH + 1) / 2;
  const halfKeysZ = ((rows - 1) * PITCH + 1) / 2;
  const halfX = halfKeysX + RIM;
  const halfZ = halfKeysZ + RIM + 0.04;
  const caseGeo = caseGeometry(halfX, halfZ, halfKeysX + 0.07, halfKeysZ + 0.07);
  const caseMat = new MeshStandardMaterial({ color: "#1b1d20", roughness: 0.6, shadowSide: DoubleSide });
  const legendGeo = new PlaneGeometry(0.5, 0.5).rotateX(-Math.PI / 2);

  const LABEL_W = 6;
  const LABEL_H = 1.75;
  const LAYERS = 9;
  const labelGeo = new PlaneGeometry(LABEL_W, LABEL_H).rotateX(-Math.PI / 2);

  const makeLabel = (def: BoardDef, parent: Group): Board["label"] => {
    const px = 1440;
    const py = Math.round((px * LABEL_H) / LABEL_W);
    const sheets = [0, 1].map(() => {
      const c = document.createElement("canvas");
      c.width = px;
      c.height = py;
      const t = new CanvasTexture(c);
      t.colorSpace = SRGBColorSpace;
      t.anisotropy = 4;
      return { ctx: c.getContext("2d")!, t };
    });
    const at = new Vector3(-halfX + 0.25 + LABEL_W / 2, 0.9, -halfZ - 0.35 - LABEL_H / 2);
    const add = (map: CanvasTexture, color: string, lift: number, order: number) => {
      const m = new Mesh(labelGeo, new MeshBasicMaterial({ map, color, transparent: true, depthWrite: false, toneMapped: false }));
      m.position.copy(at);
      m.position.y += lift;
      m.renderOrder = order;
      parent.add(m);
    };
    // The title is a stack of flat prints: a cheap extrusion in the site's font.
    for (let i = 0; i < LAYERS; i++) add(sheets[0].t, i === LAYERS - 1 ? INK : "#8d97a5", i * 0.013, i + 1);
    add(sheets[1].t, "#465160", 0, 0);
    const label: Board["label"] = {
      shown: null,
      draw(key) {
        label.shown = key;
        const [title, note] = sheets;
        for (const { ctx } of sheets) {
          ctx.clearRect(0, 0, px, py);
          ctx.fillStyle = "#ffffff";
          ctx.textBaseline = "alphabetic";
        }
        const text = key?.name ?? def.idle.name;
        title.ctx.font = `700 168px ${font}`;
        const fit = Math.min(1, (px - 40) / title.ctx.measureText(text).width);
        title.ctx.font = `700 ${Math.floor(168 * fit)}px ${font}`;
        title.ctx.fillText(text, 10, 190);
        // Up to two lines of description.
        const caption = key?.note ?? def.idle.note;
        note.ctx.font = `500 72px ${font}`;
        const shrink = (px - 40) / note.ctx.measureText(caption).width;
        if (shrink < 1 && shrink > 0.78) note.ctx.font = `500 ${Math.floor(72 * shrink)}px ${font}`;
        const lines = [""];
        for (const word of caption.split(" ")) {
          const next = `${lines[lines.length - 1]} ${word}`.trim();
          if (note.ctx.measureText(next).width > px - 40 && lines.length < 2) lines.push(word);
          else lines[lines.length - 1] = next;
        }
        lines.forEach((l, i) => note.ctx.fillText(l, 12, 296 + i * 88));
        sheets.forEach(({ t }) => (t.needsUpdate = true));
      },
    };
    label.draw(null);
    return label;
  };

  const boards: Board[] = defs.map((def, b) => {
    const root = new Group();
    root.visible = false;
    root.rotation.order = "YXZ";
    const shell = new Mesh(caseGeo, caseMat);
    shell.castShadow = shell.receiveShadow = true;
    root.add(shell);
    const keys = def.keys.map((k, i): Key => {
      const material = new MeshStandardMaterial({ color: k.color, roughness: 0.36, emissive: k.color, emissiveIntensity: 0 });
      const group = new Group();
      const rest = new Vector3(
        ((i % COLUMNS) - (COLUMNS - 1) / 2) * PITCH,
        KEY_Y,
        (Math.floor(i / COLUMNS) - (rows - 1) / 2) * PITCH,
      );
      group.position.copy(rest);
      const body = new Mesh(cap, material);
      body.castShadow = body.receiveShadow = true;
      const print = new Mesh(legendGeo, new MeshStandardMaterial({ map: legends[b][i], transparent: true, roughness: 0.6 }));
      print.position.y = 0.14;
      print.receiveShadow = true;
      group.add(body, print);
      root.add(group);
      const lift = LIFT + ((i * 7) % 5) * 0.22;
      return { group, material, y: { x: lift, v: 0 }, rest, lift, dropAt: Infinity, rippleAt: Infinity, held: new Set() };
    });
    const label = makeLabel(def, root);
    scene.add(root);
    return { def, root, keys, label };
  });

  // ---- view: fit the board and its label between the HTML above and below --------
  const right = new Vector3(1, 0, 0).transformDirection(camera.matrixWorld);
  const up = new Vector3(0, 1, 0);
  let yaw = 0; // phones turn the board towards the viewer: larger keys, flatter text
  let travel = 20; // world distance between neighbouring boards
  let ratioCap = 2;

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    const { top, bottom } = opts.insets();
    yaw = w < 768 ? -0.5 : 0;
    const bounds = new Box3();
    for (const x of [-halfX, halfX])
      for (const y of [0, KEY_Y + KEY_TOP])
        for (const z of [-halfZ - 0.3 - LABEL_H, halfZ])
          bounds.expandByPoint(new Vector3(x, y, z).applyAxisAngle(up, yaw).applyMatrix4(camera.matrixWorldInverse));
    const size = bounds.getSize(new Vector3());
    const centre = bounds.getCenter(new Vector3());
    const unit = Math.min((w * 0.95) / size.x, Math.max(120, h - top - bottom) / size.y); // px per world unit
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, ratioCap));
    renderer.setSize(w, h, false);
    const cy = centre.y + (top - bottom) / 2 / unit;
    camera.left = centre.x - w / 2 / unit;
    camera.right = centre.x + w / 2 / unit;
    camera.top = cy + h / 2 / unit;
    camera.bottom = cy - h / 2 / unit;
    camera.updateProjectionMatrix();
    travel = Math.max(size.x * 1.15, (w / unit + size.x) / 2 + 0.5);
    kick();
  };

  // ---- state ---------------------------------------------------------------------
  const slide: Spring = { x: -1, v: 0 };
  let active = -1;
  const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  let onScreen = true;
  let raf = 0;
  let last = 0;
  let clock = 0; // seconds of animated time
  let disposed = false;
  let spent = 0;
  let samples = 0;
  let strikes = 0;

  const heldKey = () => {
    let found: KeyDef | null = null;
    boards[active]?.keys.forEach((k, i) => {
      if (k.held.size) found = boards[active].def.keys[i];
    });
    return found as KeyDef | null;
  };
  let latest: KeyDef | null = null;
  const refreshLabel = () => {
    const board = boards[active];
    if (!board) return;
    const stillHeld = latest && board.keys[board.def.keys.indexOf(latest)]?.held.size ? latest : heldKey();
    latest = stillHeld;
    if (board.label.shown !== stillHeld) {
      board.label.draw(stillHeld);
    }
  };
  const press = (source: string, index: number) => {
    const key = boards[active]?.keys[index];
    if (!key || key.held.has(source)) return;
    release(source, true);
    const first = !key.held.size;
    key.held.add(source);
    latest = boards[active].def.keys[index];
    refreshLabel();
    if (first && source !== "hover") opts.onPress(true);
    kick();
  };
  const release = (source: string, silent = false) => {
    for (const board of boards)
      for (const key of board.keys)
        if (key.held.delete(source) && !key.held.size && source !== "hover") opts.onPress(false);
    if (!silent) refreshLabel();
    kick();
  };

  const setActive = (next: number) => {
    if (next === active) return;
    for (const k of boards[active]?.keys ?? []) {
      k.held.clear();
      k.dropAt = k.rippleAt = Infinity;
    }
    boards[active]?.label.draw(null);
    latest = null;
    const from = active;
    active = next;
    const start = clock + (opts.reduce ? 0 : 0.16);
    boards[next]?.keys.forEach((k, i) => {
      const diagonal = (i % COLUMNS) + Math.floor(i / COLUMNS);
      k.dropAt = start + (opts.reduce ? 0 : diagonal * 0.05 + (i % 3) * 0.025);
      // One wave across the keys once they have landed, then everything rests.
      k.rippleAt = opts.reduce ? Infinity : start + 1.35 + diagonal * 0.07;
    });
    if (from < 0 && next >= 0 && Math.abs(slide.x - next) > 1) slide.x = next - 1;
    if (opts.reduce) slide.x = next;
    kick();
  };

  // ---- loop ------------------------------------------------------------------------
  const frame = (now: number) => {
    raf = 0;
    const raw = last ? (now - last) / 1000 : 1 / 60;
    last = now;
    const dt = Math.min(raw, 1 / 20);
    clock += dt;
    let moving = false;

    const n = Math.ceil(dt / (1 / 120));
    for (let i = 0; i < n; i++) {
      const h = dt / n;
      // About 0.3 s to settle: a quick UI switch, not a scene change.
      if (!opts.reduce) step(slide, active, 13, 0.9, h);
      boards.forEach((board, b) => {
        for (const k of board.keys) {
          const landed = b === active && clock >= k.dropAt;
          const down = k.held.size > 0 || (clock >= k.rippleAt && clock < k.rippleAt + 0.12);
          const target = landed ? (down ? -PRESS : 0) : k.lift;
          if (opts.reduce) k.y = { x: target, v: 0 };
          else if (down) step(k.y, target, 46, 0.9, h);
          else step(k.y, target, landed ? 24 : 9, landed ? 0.42 : 1, h);
          // Keys cannot go through the case: bounce on the way down.
          if (k.y.x < -PRESS * 1.08) {
            k.y.x = -PRESS * 1.08;
            k.y.v *= -0.3;
          }
        }
      });
    }
    const ease = 1 - Math.exp(-dt / 0.14);
    tilt.x += (tilt.tx - tilt.x) * ease;
    tilt.y += (tilt.ty - tilt.y) * ease;
    if (Math.abs(slide.x - active) > 0.0008 || Math.abs(slide.v) > 0.002) moving = true;
    if (Math.abs(tilt.tx - tilt.x) + Math.abs(tilt.ty - tilt.y) > 0.0004) moving = true;

    boards.forEach((board, b) => {
      const d = b - slide.x;
      board.root.visible = Math.abs(d) < 0.98;
      if (!board.root.visible) {
        // Off screen: no physics to finish, keys wait in the air.
        if (b !== active) for (const k of board.keys) k.y = { x: k.lift, v: 0 };
        return;
      }
      const ad = Math.abs(d);
      board.root.position.copy(right).multiplyScalar(d * travel);
      board.root.position.y += Math.sin(Math.min(ad, 1) * Math.PI) * 0.9;
      board.root.rotation.set(0.05 + tilt.x, yaw + d * 1.5 + tilt.y, 0.06);
      board.root.scale.setScalar(1 - Math.min(ad, 1) * 0.28);
      for (const k of board.keys) {
        k.group.position.y = k.rest.y + k.y.x;
        const down = Math.min(1, Math.max(0, -k.y.x / PRESS));
        k.material.emissiveIntensity = down * 0.55;
        const target = b === active && clock >= k.dropAt ? (k.held.size ? -PRESS : 0) : k.lift;
        if (Math.abs(k.y.x - target) > 0.001 || Math.abs(k.y.v) > 0.01) moving = true;
        if (b === active && clock < Math.max(k.dropAt, k.rippleAt === Infinity ? 0 : k.rippleAt + 0.15)) moving = true;
      }
    });
    renderer.render(scene, camera);

    // Slow device: draw fewer pixels first, drop the shadows last. Only a
    // steady slowdown counts (three windows in a row), not a single hitch.
    if (raw < 0.1) {
      spent += raw;
      if (++samples === 24) {
        strikes = spent / samples > 1 / 34 ? strikes + 1 : 0;
        if (strikes === 3) {
          strikes = 0;
          if (Math.min(window.devicePixelRatio, ratioCap) > 1) {
            ratioCap = Math.max(1, Math.min(window.devicePixelRatio, ratioCap) - 0.5);
            resize();
          } else if (sun.castShadow) {
            sun.castShadow = false;
          }
        }
        spent = samples = 0;
      }
    }
    if (moving) kick();
    else last = 0;
  };
  function kick() {
    if (!raf && onScreen && !disposed) raf = requestAnimationFrame(frame);
  }

  // ---- picking -----------------------------------------------------------------------
  const ray = new Raycaster();
  const ndc = new Vector2();
  const box = new Box3();
  const hit = new Vector3();
  /** Index of the key under a client point. Uses rest boxes, so a pressed key keeps its hover. */
  const pick = (clientX: number, clientY: number) => {
    const board = boards[active];
    if (!board || Math.abs(slide.x - active) > 0.25) return -1;
    const r = canvas.getBoundingClientRect();
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, 1 - ((clientY - r.top) / r.height) * 2);
    ray.setFromCamera(ndc, camera);
    const local = ray.ray.clone().applyMatrix4(board.root.matrixWorld.clone().invert());
    let best = -1;
    let near = Infinity;
    board.keys.forEach((k, i) => {
      box.min.set(k.rest.x - 0.5, k.rest.y - 0.5, k.rest.z - 0.5);
      box.max.set(k.rest.x + 0.5, k.rest.y + KEY_TOP, k.rest.z + 0.5);
      if (local.intersectBox(box, hit)) {
        const dist = hit.distanceToSquared(local.origin);
        if (dist < near) {
          near = dist;
          best = i;
        }
      }
    });
    return best;
  };

  resize();
  boards.forEach((b) => (b.root.visible = true));
  // One hidden frame with everything on it: shaders (shadows included) and
  // textures reach the GPU now, so the first slide does not stutter.
  await breathe();
  await renderer.compileAsync(scene, camera);
  await breathe();
  renderer.render(scene, camera);
  boards.forEach((b) => (b.root.visible = false));

  return {
    setActive,
    pick,
    press,
    release,
    resize,
    /** Follow the mouse a little; x and y in [-1, 1]. */
    lean(x: number, y: number) {
      if (opts.reduce) return;
      tilt.ty = x * 0.09;
      tilt.tx = y * 0.06;
      kick();
    },
    setOnScreen(v: boolean) {
      onScreen = v;
      if (v) kick();
      else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
      }
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      scene.traverse((o) => {
        if (!(o instanceof Mesh)) return;
        o.geometry.dispose();
        const m = o.material as MeshStandardMaterial;
        m.map?.dispose();
        m.dispose();
      });
      renderer.dispose();
    },
  };
}

export type Keyboards = Awaited<ReturnType<typeof createKeyboards>>;
