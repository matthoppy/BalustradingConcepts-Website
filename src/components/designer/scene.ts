/** The live 3D view: one renderer, a model rebuilt when the design changes, drawn only when something moves. */
import {
  Box3, BoxGeometry, BufferAttribute, CanvasTexture, Color, DirectionalLight, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, NeutralToneMapping, PCFSoftShadowMap, PerspectiveCamera, PMREMGenerator, RepeatWrapping, Scene, Texture, Vector3, WebGLRenderer, type BufferGeometry, type Material, type Object3D,
} from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Design } from "@/data/designer/design";
import { isOther } from "@/data/designer/design";
import { layout, type SideLayout } from "@/data/designer/layout";
import { finishesFor } from "@/data/designer/styles";
import { buildSide } from "./parts";
import { buildScenery, place, type Scenery } from "./scenery";

const M = 0.001;

export interface Label {
  key: string;
  /** Position on the canvas in CSS pixels. */
  x: number;
  y: number;
}

/** Where the camera looks from: degrees round from straight on, and degrees up. */
interface View {
  round: number;
  up: number;
}

export interface DesignScene {
  update(d: Design): void;
  /** Back to the first look at this design. */
  reset(): void;
  zoom(by: number): void;
  resize(): void;
  /** A picture of the design at this size, for the enquiry. */
  capture(w: number, h: number): HTMLCanvasElement;
  dispose(): void;
}

function metalFor(d: Design, style: ReturnType<typeof layout>["style"]): MeshStandardMaterial {
  const f = finishesFor(style).find((c) => c.name === d.colour);
  if (f?.metal) return new MeshStandardMaterial({ color: f.hex, metalness: 0.75, roughness: f.metal === "satin" ? 0.4 : 0.14, envMapIntensity: 2.2 });
  // A colour the customer typed has no swatch, so it is shown as a plain mid grey.
  return new MeshStandardMaterial({ color: f?.hex ?? (isOther(d.colour) ? "#8b9096" : "#1a1a1a"), roughness: 0.42, metalness: 0.1, envMapIntensity: 1.3 });
}

/** Soft slanting streaks, so clear glass reads as glass from any side. */
function streaks(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 1;
  const c = canvas.getContext("2d")!;
  const g = c.createLinearGradient(0, 0, 256, 0);
  for (const [at, v] of [[0, 110], [0.18, 110], [0.26, 235], [0.36, 255], [0.44, 130], [0.5, 120], [0.55, 205], [0.6, 120], [1, 110]]) g.addColorStop(at, `rgb(${v},${v},${v})`);
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 1);
  const t = new CanvasTexture(canvas);
  t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}
/** Lays the streaks across a side at a slant, about one set to a pane. */
function slant(g: BufferGeometry) {
  const p = g.getAttribute("position");
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) uv[i * 2] = (p.getX(i) + p.getY(i) * 0.55) / 2.3;
  g.setAttribute("uv", new BufferAttribute(uv, 2));
}

const GLASS_LOOK = {
  clear: { color: "#e3efed", opacity: 0.38, roughness: 0.03, edge: "#6fa79b", edgeOpacity: 0.75 },
  grey: { color: "#3b4247", opacity: 0.5, roughness: 0.04, edge: "#2f3a3c", edgeOpacity: 0.85 },
  frosted: { color: "#eef4f3", opacity: 0.82, roughness: 0.85, edge: "#a9c9c1", edgeOpacity: 0.9 },
} as const;

function free(o: Object3D) {
  o.traverse((c) => {
    const mesh = c as Mesh;
    if (!mesh.isMesh) return;
    mesh.geometry.dispose();
    for (const m of ([] as Material[]).concat(mesh.material)) {
      for (const v of Object.values(m)) if (v instanceof Texture) v.dispose();
      m.dispose();
    }
  });
}

export function createScene(canvas: HTMLCanvasElement, onLabels: (labels: Label[]) => void): DesignScene {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.55;
  scene.add(new HemisphereLight("#ffffff", "#c9cdbf", 0.95));
  const sun = new DirectionalLight("#fff6e8", 2.3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.012;
  sun.shadow.radius = 4;
  scene.add(sun, sun.target);

  const camera = new PerspectiveCamera(32, 1, 0.1, 200);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.12;
  controls.minPolarAngle = 0.15;
  controls.maxPolarAngle = Math.PI / 2 - 0.03;
  controls.enablePan = true;
  controls.screenSpacePanning = true;

  let model: Group | null = null;
  let scenery: Scenery | null = null;
  let labels: { key: string; at: Vector3 }[] = [];
  /** What has to be in view: the ends of every rail, the feet of the posts and the labels. */
  let points: Vector3[] = [];
  let last: Design | null = null;
  let shape = "";
  let measured = "";
  let queued = 0;
  let settle = 0;

  const render = () => {
    scenery?.walls.forEach(({ object, at, n }) => (object.visible = camera.position.clone().sub(at).dot(n) > 0.1));
    renderer.render(scene, camera);
  };
  const draw = () => {
    queued = 0;
    const moving = controls.update();
    render();
    sendLabels();
    // Damping keeps gliding for a few frames after the finger lifts.
    if (moving || settle-- > 0) ask();
  };
  const ask = () => {
    if (!queued) queued = requestAnimationFrame(draw);
  };
  controls.addEventListener("change", ask);
  controls.addEventListener("start", () => {
    settle = 12;
    ask();
  });

  const size = () => ({ w: canvas.clientWidth || 600, h: canvas.clientHeight || 400 });
  function sendLabels() {
    const { w, h } = size();
    const shown: Label[] = [];
    // A wall that is hidden to see past it still says it's there.
    const hidden = (scenery?.walls ?? []).flatMap((w, i) => (w.object.visible ? [] : [{ key: `wall-${i}`, at: w.at }]));
    for (const { key, at } of [...labels, ...hidden]) {
      const p = at.clone().project(camera);
      if (p.z > 1 || Math.abs(p.x) > 0.98 || Math.abs(p.y) > 0.98) continue;
      // Held in from the edges so the words are never cut off.
      const label = { key, x: Math.min(w - 50, Math.max(50, ((p.x + 1) / 2) * w)), y: ((1 - p.y) / 2) * h };
      // Two sides can line up from some angles. Stack their labels.
      while (shown.some((o) => Math.abs(o.x - label.x) < 70 && Math.abs(o.y - label.y) < 25)) label.y += 26;
      shown.push(label);
    }
    onLabels(shown);
  }

  /** Move in or out, and across, until the whole job fills the part of the view the buttons don't cover. */
  function fit(dir: Vector3) {
    const { h } = size();
    const [top, bottom] = [1 - 2 * (30 / h), -1 + 2 * (64 / h)];
    const target = new Box3().setFromPoints(points).getCenter(new Vector3());
    let away = 10;
    // As far as it will look. The last view's limit may be too near, and then everything seems to be behind it.
    camera.far = 400;
    camera.updateProjectionMatrix();
    const look = () => {
      camera.position.copy(target).addScaledVector(dir, away);
      camera.lookAt(target);
      camera.updateMatrixWorld();
      const seen = points.map((p) => p.clone().project(camera));
      const [x, y] = [seen.map((p) => p.x), seen.map((p) => p.y)];
      return { x0: Math.min(...x), x1: Math.max(...x), y0: Math.min(...y), y1: Math.max(...y), ahead: seen.every((p) => p.z < 1) };
    };
    for (let pass = 0; pass < 4; pass++) {
      let [near, far] = [0.5, 150];
      for (let i = 0; i < 18; i++) {
        away = (near + far) / 2;
        const v = look();
        if (v.ahead && v.x1 - v.x0 < 1.84 && v.y1 - v.y0 < top - bottom) far = away;
        else near = away;
      }
      away = far;
      const v = look();
      const half = Math.tan((camera.fov * Math.PI) / 360) * away;
      const across = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
      const up = new Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
      target.addScaledVector(across, ((v.x0 + v.x1) / 2) * half * camera.aspect).addScaledVector(up, ((v.y0 + v.y1) / 2 - (top + bottom) / 2) * half);
    }
    look();
    controls.target.copy(target);
    controls.minDistance = Math.min(1.2, away * 0.4);
    controls.maxDistance = away * 2.2;
    controls.update();
    camera.near = 0.05;
    camera.far = away * 8;
    camera.updateProjectionMatrix();
  }
  const direction = ({ round, up }: View) => {
    const [a, b] = [(round * Math.PI) / 180, (up * Math.PI) / 180];
    return new Vector3(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)).normalize();
  };

  function solids(target: Object3D, s: SideLayout, l: ReturnType<typeof layout>, d: Design, look: { metal: Material; glass: Material; edge: Material }) {
    const parts = buildSide(l, s, d);
    const put = (list: BufferGeometry[], material: Material, cast: boolean, order: number) => {
      if (!list.length) return;
      const g = mergeGeometries(list);
      if (material === look.glass) slant(g);
      list.forEach((x) => x.dispose());
      const m = new Mesh(g, material);
      m.castShadow = cast;
      m.receiveShadow = cast;
      m.renderOrder = order;
      target.add(m);
    };
    put(parts.metal, look.metal, true, 0);
    put(parts.edge, look.edge, false, 2);
    put(parts.glass, look.glass, d.glass === "frosted", 1);
  }

  function build(d: Design) {
    const l = layout(d);
    if (model) {
      scene.remove(model);
      free(model);
    }
    model = new Group();
    scenery = buildScenery(l, d);
    model.add(scenery.group);
    const g = GLASS_LOOK[d.glass];
    const look = {
      metal: metalFor(d, l.style),
      glass: new MeshPhysicalMaterial({ color: g.color, alphaMap: d.glass === "clear" ? streaks() : null, transparent: true, opacity: g.opacity, roughness: g.roughness, metalness: 0, envMapIntensity: 1.6, specularIntensity: 1, clearcoat: d.glass === "frosted" ? 0 : 1, clearcoatRoughness: 0.03, depthWrite: false }),
      edge: new MeshStandardMaterial({ color: g.edge, transparent: true, opacity: g.edgeOpacity, roughness: 0.25, depthWrite: false }),
    };
    points = l.area.map((p) => new Vector3(p.x * M, 0, -p.y * M));
    labels = [];
    for (const s of l.sides) {
      const group = new Group();
      place(group, s.from, s.angle, s.y0);
      solids(group, s, l, d, look);
      if (s.far) {
        const far = new Group();
        far.scale.z = -1;
        far.position.z = -s.stair!.widthMm * M;
        solids(far, s.far, l, d, look);
        group.add(far);
      }
      model.add(group);
      group.updateMatrixWorld(true);
      const mid = s.lengthMm / 2;
      // Over a pool fence, or on the deck face under a balustrade.
      const tag = (x: number, y: number, out: number) => new Vector3(x * M, (y + s.slope * x) * M, out).applyMatrix4(group.matrixWorld);
      if (s.gate) {
        // Keep both clear of the gate itself: its name on the ground outside, the length over the longer run beside it.
        const { x0, x1 } = s.gate;
        labels.push({ key: s.key, at: tag(x0 > s.lengthMm - x1 ? x0 / 2 : (x1 + s.lengthMm) / 2, d.heightMm + 170, 0) }, { key: `${s.key}-gate`, at: tag((x0 + x1) / 2, 0, 0.6) });
      } else labels.push({ key: s.key, at: d.project === "pool" ? tag(mid, d.heightMm + 170, 0) : tag(mid, -330, 0.12) });
      if (s === l.sides[l.sides.length - 1] && l.missMm) {
        const [a, b] = [s.to, l.sides[0].from];
        const bar = new Mesh(new BoxGeometry(l.missMm * M, 0.05, 0.08), new MeshBasicMaterial({ color: "#c4281b" }));
        place(bar, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, Math.atan2(b.y - a.y, b.x - a.x), 40);
        model.add(bar);
        labels.push({ key: "gap", at: bar.position.clone().setY(0.25) });
      }
      for (const x of [0, s.lengthMm]) for (const y of [0, d.heightMm + 40]) points.push(new Vector3(x * M, (y + s.slope * x) * M, 0.05).applyMatrix4(group.matrixWorld));
      if (s.stair) for (const x of [0, s.lengthMm]) points.push(new Vector3(x * M, (s.slope * x + (s.far ? d.heightMm : 0)) * M, -s.stair!.widthMm * M).applyMatrix4(group.matrixWorld));
    }
    scene.add(model);

    points.push(...labels.map((x) => x.at));
    const all = new Box3().setFromPoints(points);
    const centre = all.getCenter(new Vector3());
    const r = all.getSize(new Vector3()).length() / 2 + 2.5;
    sun.position.copy(centre).add(new Vector3(-0.45, 1.15, 0.85).normalize().multiplyScalar(r * 2.5));
    sun.target.position.copy(centre);
    Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 0.1, far: r * 5 });
    sun.shadow.camera.updateProjectionMatrix();
  }

  /** Best first look: from the side the corners turn towards, so every side can be seen. */
  function startView(d: Design): View {
    const n = d.sides.length;
    // Stairs run off to the side, so look from that side or the deck hides them.
    if (n > 1 && (d.stairEnd || d.stairStart)) return { round: d.stairEnd ? 38 : -38, up: 20 };
    if (n === 1) return { round: d.stairStart ? -28 : 28, up: 16 };
    const longest = d.sides.reduce((best, s, i) => (s.lengthMm > d.sides[best].lengthMm + 1 ? i : best), 0);
    return { round: longest === 0 ? 38 : -38, up: d.project === "pool" ? 24 : 18 };
  }

  const api: DesignScene = {
    update(d) {
      last = d;
      build(d);
      // Moving a length or a corner reframes it. Changing the style or colour leaves the view alone.
      const sides = JSON.stringify([d.project, d.sides.length, !!d.stairStart, !!d.stairEnd]);
      const sizes = JSON.stringify([d.sides.map((s) => [s.lengthMm, s.turn]), d.stairStart, d.stairEnd]);
      if (sides !== shape) fit(direction(startView(d)));
      else if (sizes !== measured) fit(camera.position.clone().sub(controls.target).normalize());
      shape = sides;
      measured = sizes;
      ask();
    },
    reset() {
      if (last) fit(direction(startView(last)));
      ask();
    },
    zoom(by) {
      const away = camera.position.clone().sub(controls.target);
      const len = Math.min(controls.maxDistance, Math.max(controls.minDistance, away.length() * by));
      camera.position.copy(controls.target).add(away.setLength(len));
      ask();
    },
    resize() {
      const { w, h } = size();
      const was = camera.aspect;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      if (model && Math.abs(was - camera.aspect) > 0.02) fit(camera.position.clone().sub(controls.target).normalize());
      ask();
    },
    capture(w, h) {
      const keep = { ratio: renderer.getPixelRatio(), aspect: camera.aspect, at: camera.position.clone(), target: controls.target.clone() };
      const { w: cw, h: ch } = size();
      renderer.setPixelRatio(1);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      fit(keep.at.clone().sub(keep.target).normalize());
      scene.background = new Color("#e9eef2");
      render();
      const out = document.createElement("canvas");
      out.width = w;
      out.height = h;
      out.getContext("2d")!.drawImage(canvas, 0, 0);
      scene.background = null;
      renderer.setPixelRatio(keep.ratio);
      renderer.setSize(cw, ch, false);
      camera.aspect = keep.aspect;
      camera.position.copy(keep.at);
      controls.target.copy(keep.target);
      camera.updateProjectionMatrix();
      controls.update();
      render();
      return out;
    },
    dispose() {
      cancelAnimationFrame(queued);
      controls.dispose();
      if (model) free(model);
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
  return api;
}
