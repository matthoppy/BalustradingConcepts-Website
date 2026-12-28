/** The live 3D view: one renderer, a model rebuilt when the design changes, drawn only when something moves. */
import {
  Box3,
  BoxGeometry,
  BufferAttribute,
  CanvasTexture,
  Color,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  RepeatWrapping,
  RingGeometry,
  Scene,
  Texture,
  Vector3,
  WebGLRenderer,
  type BufferGeometry,
  type Material,
  type Object3D,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { finishesFor, isOther, layout, topMm, type BarrierDesign, type Layout, type SideLayout } from '@/barriers';
import { box } from './geometry';
import { buildSide } from './parts';
import { buildScenery, place, type Scenery } from './scenery';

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
  update(d: BarrierDesign): void;
  /** Down at the foot of one post, to see how it is fixed. */
  closeUp(on: boolean): void;
  /** Back to the first look at this design. */
  reset(): void;
  zoom(by: number): void;
  resize(): void;
  /** A picture of the design at this size, for the enquiry. */
  capture(w: number, h: number): HTMLCanvasElement;
  dispose(): void;
}

/** What the posts and rails are made of, and the boards of a composite fence, which come in their own colours. */
function metalFor(d: BarrierDesign, style: Layout['style']): { metal: Material; board: Material } {
  const f = finishesFor(style).find((c) => c.name === d.colour);
  const paint = (hex: string) => new MeshStandardMaterial({ color: hex, roughness: 0.42, metalness: 0.1, envMapIntensity: 1.3 });
  const board = new MeshStandardMaterial({ color: f?.hex ?? '#26282a', roughness: 0.8, metalness: 0, envMapIntensity: 0.9 });
  if (style.finishes === 'composite') return { metal: paint('#1a1a1a'), board };
  if (f?.metal) return { metal: new MeshStandardMaterial({ color: f.hex, metalness: 0.75, roughness: f.metal === 'satin' ? 0.4 : 0.14, envMapIntensity: 2.2 }), board };
  // A colour the customer typed has no swatch, so it is shown as a plain mid grey.
  return { metal: paint(f?.hex ?? (isOther(d.colour) ? '#8b9096' : '#1a1a1a')), board };
}

/** Soft slanting streaks, so clear glass reads as glass from any side. */
function streaks(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 1;
  const c = canvas.getContext('2d')!;
  const g = c.createLinearGradient(0, 0, 256, 0);
  for (const [at, v] of [
    [0, 110],
    [0.18, 110],
    [0.26, 235],
    [0.36, 255],
    [0.44, 130],
    [0.5, 120],
    [0.55, 205],
    [0.6, 120],
    [1, 110],
  ])
    g.addColorStop(at, `rgb(${v},${v},${v})`);
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 1);
  const t = new CanvasTexture(canvas);
  t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}
/** Lays the streaks across a side at a slant, about one set to a pane. */
function slant(g: BufferGeometry) {
  const p = g.getAttribute('position');
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) uv[i * 2] = (p.getX(i) + p.getY(i) * 0.55) / 2.3;
  g.setAttribute('uv', new BufferAttribute(uv, 2));
}

const GLASS_LOOK = {
  clear: { color: '#e3efed', opacity: 0.38, roughness: 0.03, edge: '#6fa79b', edgeOpacity: 0.75 },
  grey: { color: '#3b4247', opacity: 0.5, roughness: 0.04, edge: '#2f3a3c', edgeOpacity: 0.85 },
  frosted: { color: '#eef4f3', opacity: 0.93, roughness: 0.85, edge: '#a9c9c1', edgeOpacity: 0.9 },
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
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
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
  scene.add(new HemisphereLight('#ffffff', '#c9cdbf', 0.95));
  const sun = new DirectionalLight('#fff6e8', 2.3);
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
  /** `back` is where a label goes instead when its side is seen from behind: over the rail, clear of whatever is in front. */
  let labels: { key: string; at: Vector3; back?: { at: Vector3; out: Vector3 } }[] = [];
  /** The sizes each side of a gate. Left out where there is no room for them. */
  let sizes: { key: string; at: Vector3 }[] = [];
  /** What has to be in view: the ends of every rail, the feet of the posts and the labels. */
  let points: Vector3[] = [];
  /** Only for the screen: a picture has no words beside them. */
  let measures: Mesh[] = [];
  /** The foot of a post on the side facing out, for the close-up, and which way is straight out from it. */
  let foot = { at: new Vector3(), out: new Vector3(0, 0, 1) };
  let close = false;
  let fixed = '';
  let last: BarrierDesign | null = null;
  let shape = '';
  let measured = '';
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
  controls.addEventListener('change', ask);
  controls.addEventListener('start', () => {
    settle = 12;
    ask();
  });

  const size = () => ({ w: canvas.clientWidth || 600, h: canvas.clientHeight || 400 });
  function sendLabels() {
    const { w, h } = size();
    const shown: Label[] = [];
    if (close) return onLabels(shown);
    // A wall that is hidden to see past it still says it's there.
    const hidden = (scenery?.walls ?? []).flatMap((w, i) => (w.object.visible ? [] : [{ key: `wall-${i}`, at: w.at }]));
    const turned = labels.map(({ key, at, back }) => ({ key, at: back && camera.position.clone().sub(at).dot(back.out) < 0 ? back.at : at }));
    for (const { key, at } of [...turned, ...hidden, ...sizes]) {
      const p = at.clone().project(camera);
      if (p.z > 1 || Math.abs(p.x) > 0.98 || Math.abs(p.y) > 0.98) continue;
      // Held in from the edges so the words are never cut off.
      const label = { key, x: Math.min(w - 50, Math.max(50, ((p.x + 1) / 2) * w)), y: ((1 - p.y) / 2) * h };
      const small = sizes.some((o) => o.key === key);
      const over = (o: Label) => Math.abs(o.x - label.x) < (small ? 56 : 70) && Math.abs(o.y - label.y) < 25;
      // Two sides can line up from some angles. Stack their labels, and leave out the small ones.
      if (small && shown.some(over)) continue;
      while (shown.some(over)) label.y += 26;
      shown.push(label);
    }
    onLabels(shown);
  }

  /** Sunlight over a ball this big. A smaller one has finer shadows. */
  function light(centre: Vector3, r: number) {
    sun.position.copy(centre).add(new Vector3(-0.45, 1.15, 0.85).normalize().multiplyScalar(r * 2.5));
    sun.target.position.copy(centre);
    Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 0.1, far: r * 5 });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias = Math.min(0.012, r * 0.0015);
  }
  function lightAll() {
    const all = new Box3().setFromPoints(points);
    light(all.getCenter(new Vector3()), all.getSize(new Vector3()).length() / 2 + 2.5);
  }

  /** Look at the foot of the post from just outside it, a little round to the side the whole job is seen from. */
  function lookClose(d: BarrierDesign) {
    const onFace = d.fixing === 'side' && d.project === 'balustrade';
    const target = foot.at.clone().setY(foot.at.y + (onFace ? -0.085 : 0.06));
    const up = ((onFace ? 12 : 30) * Math.PI) / 180;
    const from = foot.out
      .clone()
      .applyAxisAngle(new Vector3(0, 1, 0), (Math.sign(startView(d).round) * 32 * Math.PI) / 180)
      .multiplyScalar(Math.cos(up))
      .setY(Math.sin(up));
    const away = onFace ? 0.85 : 0.62;
    controls.minDistance = 0.25;
    controls.maxDistance = 3;
    controls.target.copy(target);
    camera.position.copy(target).addScaledVector(from, away);
    camera.near = 0.02;
    camera.far = 60;
    camera.updateProjectionMatrix();
    controls.update();
    light(target, 1.3);
  }

  /** Move in or out, and across, until the whole job fills the part of the view the buttons don't cover. */
  function fit(dir: Vector3) {
    const { h } = size();
    const [top, bottom] = [1 - 2 * ((h > 400 ? 62 : 44) / h), -1 + 2 * (64 / h)];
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

  function solids(target: Object3D, s: SideLayout, l: Layout, d: BarrierDesign, look: { metal: Material; steel: Material; rubber: Material; concrete: Material; board: Material; glass: Material; edge: Material }) {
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
    put(parts.steel, look.steel, true, 0);
    put(parts.rubber, look.rubber, true, 0);
    put(parts.concrete, look.concrete, true, 0);
    // Glass casts no shadow here, so what is fixed to it halfway up casts none either.
    put(parts.onGlass, look.metal, false, 0);
    put(parts.board, look.board, true, 0);
    put(parts.edge, look.edge, false, 2);
    put(parts.glass, look.glass, d.glass === 'frosted', 1);
  }

  /** Which way a gate opens, drawn on the ground outside it as a plan does. */
  function swing(gate: NonNullable<SideLayout['gate']>, z: number): Mesh {
    const wide = (gate.x1 - gate.x0) * M;
    const line = 0.05;
    const open = gate.hinge === 'start' ? 0 : Math.PI / 2;
    const arc = new RingGeometry(wide - line, wide, 40, 1, open, Math.PI / 2).toNonIndexed();
    const leaf = new PlaneGeometry(line, wide).translate(0, wide / 2, 0).toNonIndexed();
    const mesh = new Mesh(mergeGeometries([arc, leaf]), new MeshBasicMaterial({ color: '#12263a', transparent: true, opacity: 0.55, side: DoubleSide, depthWrite: false }));
    [arc, leaf].forEach((g) => g.dispose());
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set((gate.hinge === 'start' ? gate.x0 : gate.x1) * M, 0.015, z * M);
    return mesh;
  }

  /** Measured lengths in a row over the fence, with a tick at each end and thin lines up to it from `from`. */
  function measure(spans: [number, number][], y: number, from: number): Mesh {
    const t = 7;
    const up = (x: number) => box(x - 2.5, x + 2.5, from, y, -2.5, 2.5);
    const bits = spans.flatMap(([a, b]) => [box(a, b, y - t, y + t, -t, t), box(a, a + 2 * t, y - 60, y + 60, -t, t), box(b - 2 * t, b, y - 60, y + 60, -t, t), up(a), up(b)]);
    const mesh = new Mesh(mergeGeometries(bits), new MeshBasicMaterial({ color: '#12263a' }));
    bits.forEach((g) => g.dispose());
    return mesh;
  }

  function build(d: BarrierDesign) {
    const l = layout(d);
    measures = [];
    if (model) {
      scene.remove(model);
      free(model);
    }
    model = new Group();
    scenery = buildScenery(l, d);
    model.add(scenery.group);
    const g = GLASS_LOOK[d.glass];
    const look = {
      ...metalFor(d, l.style),
      steel: new MeshStandardMaterial({ color: '#d3d6d8', metalness: 0.7, roughness: 0.28, envMapIntensity: 1.8 }),
      rubber: new MeshStandardMaterial({ color: '#17191b', roughness: 0.75 }),
      concrete: new MeshStandardMaterial({ color: '#b9b7b1', roughness: 0.95 }),
      glass: new MeshPhysicalMaterial({
        color: g.color,
        alphaMap: d.glass === 'clear' ? streaks() : null,
        transparent: true,
        opacity: g.opacity,
        roughness: g.roughness,
        metalness: 0,
        envMapIntensity: 1.6,
        specularIntensity: 1,
        clearcoat: d.glass === 'frosted' ? 0 : 1,
        clearcoatRoughness: 0.03,
        depthWrite: false,
      }),
      edge: new MeshStandardMaterial({ color: g.edge, transparent: true, opacity: g.edgeOpacity, roughness: 0.25, depthWrite: false }),
    };
    // Round a section the lawn behind is only there for show, so the fence fills the view.
    points = d.project === 'boundary' ? [] : l.area.map((p) => new Vector3(p.x * M, 0, -p.y * M));
    const high = topMm(d);
    const fence = d.project !== 'balustrade';
    labels = [];
    sizes = [];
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
      // Over a fence, or on the deck face under a balustrade.
      const tag = (x: number, y: number, out: number) => new Vector3(x * M, (y + s.slope * x) * M, out).applyMatrix4(group.matrixWorld);
      if (s.gate) {
        // As a drawing has it: each piece over the fence, and the whole side in a row over those.
        const { x0, x1 } = s.gate;
        group.add(swing(s.gate, s.z));
        const low = high + 200;
        // Far enough up for its label to clear the ones below it, however far back you have to stand.
        const total = low + Math.min(700, Math.max(240, s.lengthMm * (size().w < 500 ? 0.1 : 0.075)));
        const lines = [measure([[0, x0], [x0, x1], [x1, s.lengthMm]], low, high + 40), measure([[0, s.lengthMm]], total, low)];
        // Over the fence itself, not the line it was measured on, so the marks sit on the posts.
        lines.forEach((m) => (m.position.z = s.z * M));
        group.add(...lines);
        measures.push(...lines);
        points.push(tag(0, total + 60, 0), tag(s.lengthMm, total + 60, 0));
        labels.push({ key: s.key, at: tag(mid, total, s.z * M) }, { key: `${s.key}-gate`, at: tag((x0 + x1) / 2, low, s.z * M) });
        // On a phone the panel sizes sit further out, so the gate's own label doesn't hide them.
        const inner = size().w < 500 ? 0.7 : 0.5;
        if (x0 > 300) sizes.push({ key: `${s.key}-left`, at: tag(x0 * (1 - inner), low, s.z * M) });
        if (s.lengthMm - x1 > 300) sizes.push({ key: `${s.key}-right`, at: tag(x1 + (s.lengthMm - x1) * inner, low, s.z * M) });
      } else if (s.stair) {
        // On the ground in front of the bottom step, clear of the posts.
        const down = s.slope < 0;
        labels.push({ key: s.key, at: new Vector3((down ? s.lengthMm + 600 : -600) * M, (down ? -s.stair.steps * s.stair.riseMm : -s.stair.riseMm) * M, (-s.stair.widthMm / 2) * M).applyMatrix4(group.matrixWorld) });
      } else labels.push({ key: s.key, at: fence ? tag(mid, high + 170, 0) : tag(mid, -330, 0.12), ...(fence ? {} : { back: { at: tag(mid, high + 150, 0), out: new Vector3(0, 0, 1).transformDirection(group.matrixWorld) } }) });
      if (s === l.sides[l.sides.length - 1] && l.missMm) {
        const [a, b] = [s.to, l.sides[0].from];
        const bar = new Mesh(new BoxGeometry(l.missMm * M, 0.05, 0.08), new MeshBasicMaterial({ color: '#c4281b' }));
        place(bar, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, Math.atan2(b.y - a.y, b.x - a.x), 40);
        model.add(bar);
        labels.push({ key: 'gap', at: bar.position.clone().setY(0.25) });
      }
      for (const x of [0, s.lengthMm]) for (const y of [0, high + 40]) points.push(new Vector3(x * M, (y + s.slope * x) * M, 0.05).applyMatrix4(group.matrixWorld));
      if (s.stair) {
        for (const x of [0, s.lengthMm]) points.push(new Vector3(x * M, (s.slope * x + (s.far ? high : 0)) * M, -s.stair.widthMm * M).applyMatrix4(group.matrixWorld));
        // The feet of both stringers.
        const [x, y] = s.slope < 0 ? [s.lengthMm + 80, -s.stair.steps * s.stair.riseMm] : [-80, -s.stair.riseMm];
        for (const z of [0, -s.stair.widthMm]) points.push(new Vector3(x * M, y * M, z * M).applyMatrix4(group.matrixWorld));
      }
    }
    scene.add(model);

    points.push(...[...labels, ...sizes].map((x) => x.at));
    lightAll();

    // The longest side that faces the first view, and the post nearest the middle of it. With no posts, just the middle.
    const from = (startView(d).round * Math.PI) / 180;
    const front = l.sides.filter((s) => !s.stair).reduce((a, b) => (b.lengthMm * Math.cos(b.angle - from) > a.lengthMm * Math.cos(a.angle - from) + 1 ? b : a));
    const own = front.posts.filter((p) => !p.shared && p.kind !== 'gate').map((p) => p.x);
    const mid = front.lengthMm / 2;
    const x = own.length ? own.reduce((a, b) => (Math.abs(b - mid) < Math.abs(a - mid) ? b : a)) : mid;
    const spot = place(new Group(), front.from, front.angle, front.y0);
    spot.updateMatrixWorld(true);
    foot = { at: new Vector3(x * M, 0, front.z * M).applyMatrix4(spot.matrixWorld), out: new Vector3(0, 0, 1).transformDirection(spot.matrixWorld) };
  }

  /** Best first look: from the side that sees most of the outside, so every side can be seen. */
  function startView(d: BarrierDesign): View {
    const n = d.sides.length;
    const { sides } = layout(d);
    const level = sides.filter((s) => !s.stair);
    const seen = (round: number) => level.reduce((t, s) => t + s.lengthMm * Math.max(0, Math.cos(s.angle - (round * Math.PI) / 180)), 0);
    const flight = [...sides].reverse().find((s) => s.stair);
    if (flight) {
      // Stairs that don't come down to the front: from the foot of them, round to the side that sees most of the deck's edge.
      const down = ((flight.slope < 0 ? flight.angle : flight.angle + Math.PI) * 180) / Math.PI + 90;
      const foot = ((((down + 180) % 360) + 360) % 360) - 180;
      if (Math.abs(foot) > 50) return { round: seen(foot + 52) > seen(foot - 52) ? foot + 52 : foot - 52, up: 22 };
    }
    // Stairs run off to the side, so look from that side or the deck hides them.
    if (n > 1 && (d.stairEnd || d.stairStart)) return { round: d.stairEnd ? 38 : -38, up: 20 };
    if (n === 1) return { round: d.stairStart ? -28 : 28, up: d.project === 'boundary' ? 12 : 16 };
    const [left, right] = [seen(-38), seen(38)];
    const even = Math.abs(left - right) < 1;
    return { round: (even ? Math.abs(level[0].angle) < 0.01 : right > left) ? 38 : -38, up: d.project === 'balustrade' ? 18 : d.project === 'pool' ? 24 : 16 };
  }

  const api: DesignScene = {
    update(d) {
      last = d;
      build(d);
      // Moving a length or a corner reframes it. Changing the style or colour leaves the view alone.
      const sides = JSON.stringify([d.project, d.place, d.sides.length, startView(d).round, !!d.stairStart, !!d.stairEnd]);
      const sizes = JSON.stringify([d.sides.map((s) => [s.lengthMm, s.turn]), d.stairStart, d.stairEnd]);
      const fixing = JSON.stringify([d.style, d.fixing, d.surface, d.sides, d.project, d.place]);
      scenery?.fine.forEach((o) => (o.visible = close));
      if (close) {
        measures.forEach((m) => (m.visible = false));
        if (fixing !== fixed) lookClose(d);
        else light(controls.target, 1.3);
      } else if (sides !== shape) fit(direction(startView(d)));
      else if (sizes !== measured) fit(camera.position.clone().sub(controls.target).normalize());
      shape = sides;
      measured = sizes;
      fixed = fixing;
      ask();
    },
    closeUp(on) {
      if (on === close) return;
      close = on;
      scenery?.fine.forEach((o) => (o.visible = on));
      measures.forEach((m) => (m.visible = !on));
      if (!last) return;
      if (on) lookClose(last);
      else {
        lightAll();
        fit(direction(startView(last)));
      }
      ask();
    },
    reset() {
      if (last && close) lookClose(last);
      else if (last) fit(direction(startView(last)));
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
      if (model && !close && Math.abs(was - camera.aspect) > 0.02) fit(camera.position.clone().sub(controls.target).normalize());
      ask();
    },
    capture(w, h) {
      const keep = { ratio: renderer.getPixelRatio(), aspect: camera.aspect, near: camera.near, far: camera.far, at: camera.position.clone(), target: controls.target.clone(), min: controls.minDistance, max: controls.maxDistance };
      const { w: cw, h: ch } = size();
      measures.forEach((m) => (m.visible = false));
      scenery?.fine.forEach((o) => (o.visible = false));
      renderer.setPixelRatio(1);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      // Always a picture of the whole job.
      if (close) lightAll();
      fit(close && last ? direction(startView(last)) : keep.at.clone().sub(keep.target).normalize());
      scene.background = new Color('#e9eef2');
      render();
      const out = document.createElement('canvas');
      out.width = w;
      out.height = h;
      out.getContext('2d')!.drawImage(canvas, 0, 0);
      scene.background = null;
      renderer.setPixelRatio(keep.ratio);
      renderer.setSize(cw, ch, false);
      camera.aspect = keep.aspect;
      camera.position.copy(keep.at);
      controls.target.copy(keep.target);
      [camera.near, camera.far, controls.minDistance, controls.maxDistance] = [keep.near, keep.far, keep.min, keep.max];
      if (close) light(controls.target, 1.3);
      camera.updateProjectionMatrix();
      controls.update();
      measures.forEach((m) => (m.visible = !close));
      scenery?.fine.forEach((o) => (o.visible = close));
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
