/** What the design stands on: a raised deck with a house behind it, or a pool with its surround. */
import {
  BoxGeometry, CanvasTexture, CircleGeometry, Group, Mesh, MeshStandardMaterial, Path, PlaneGeometry, RepeatWrapping, Shape, ShapeGeometry, SRGBColorSpace, Vector3, type Material, type Object3D, type Texture,
} from "three";
import type { Design } from "@/data/designer/design";
import type { Layout, Pt, SideLayout } from "@/data/designer/layout";
import { box, sweep, rect } from "./geometry";
import { boundsOf } from "./plan";

const M = 0.001;
const FASCIA_MM = 240;
/** A wall that is in the way is cut down to this far above the deck. */
const CUT_MM = 110;

function paint(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  const t = new CanvasTexture(canvas);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
/** The same speckle every time, so a design never looks different on a second visit. */
function random(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}
const speckle = (c: CanvasRenderingContext2D, w: number, h: number, n: number, colours: string[], size: number) => {
  const r = random(7);
  for (let i = 0; i < n; i++) {
    c.fillStyle = colours[Math.floor(r() * colours.length)];
    c.fillRect(r() * w, r() * h, size * (0.5 + r()), size * (0.5 + r()));
  }
};

/** Each texture covers this many metres. */
const boards = () => {
  const t = paint(1024, 1024, (c) => {
    const r = random(3);
    for (let i = 0; i < 8; i++) {
      const tone = 0.92 + r() * 0.16;
      c.fillStyle = `rgb(${Math.round(158 * tone)},${Math.round(130 * tone)},${Math.round(104 * tone)})`;
      c.fillRect(0, i * 128, 1024, 128);
      for (let k = 0; k < 26; k++) {
        c.fillStyle = `rgba(${r() > 0.5 ? "90,60,38" : "225,190,150"},${0.05 + r() * 0.07})`;
        c.fillRect(r() * 700 - 100, i * 128 + r() * 122, 300 + r() * 700, 1 + r() * 2.5);
      }
      c.fillStyle = "rgba(52,34,22,0.85)";
      c.fillRect(0, i * 128 + 123, 1024, 5);
    }
  });
  t.repeat.set(1 / 1.12, 1 / 1.12);
  return t;
};
const concrete = () => {
  const t = paint(512, 512, (c) => {
    c.fillStyle = "#b1b0ac";
    c.fillRect(0, 0, 512, 512);
    speckle(c, 512, 512, 5000, ["rgba(120,120,116,0.18)", "rgba(255,255,255,0.22)"], 3);
  });
  t.repeat.set(0.6, 0.6);
  return t;
};
const tiles = () => {
  const t = paint(512, 512, (c) => {
    c.fillStyle = "#b5b0a7";
    c.fillRect(0, 0, 512, 512);
    speckle(c, 512, 512, 2600, ["rgba(140,132,120,0.16)", "rgba(255,255,255,0.25)"], 4);
    c.fillStyle = "#89847a";
    c.fillRect(0, 0, 512, 6);
    c.fillRect(0, 0, 6, 512);
  });
  t.repeat.set(1 / 0.6, 1 / 0.6);
  return t;
};
const grass = (scale: number) => {
  const t = paint(512, 512, (c) => {
    c.fillStyle = "#84936f";
    c.fillRect(0, 0, 512, 512);
    speckle(c, 512, 512, 22000, ["rgba(70,88,54,0.16)", "rgba(176,188,150,0.14)", "rgba(104,122,82,0.18)"], 3);
  });
  t.repeat.set(scale, scale);
  return t;
};

const weatherboards = () =>
  paint(8, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#a9aeb0");
    g.addColorStop(0.1, "#cdd1d2");
    g.addColorStop(1, "#d6d9da");
    c.fillStyle = g;
    c.fillRect(0, 0, 8, 256);
  });
const palings = () =>
  paint(256, 8, (c) => {
    c.fillStyle = "#6f5b49";
    c.fillRect(0, 0, 256, 8);
    for (let i = 0; i < 2; i++) {
      c.fillStyle = i ? "#7a6552" : "#66533f";
      c.fillRect(i * 128, 0, 122, 8);
    }
    c.fillStyle = "#2e251d";
    c.fillRect(122, 0, 6, 8);
    c.fillRect(250, 0, 6, 8);
  });

const fadeOut = () => {
  const t = paint(256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 30, 128, 128, 127);
    g.addColorStop(0, "#fff");
    g.addColorStop(0.55, "#fff");
    g.addColorStop(1, "#000");
    c.fillStyle = "#000";
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
  return t;
};

const shapeOf = (pts: Pt[]) => {
  const s = new Shape();
  pts.forEach((p, i) => (i ? s.lineTo(p.x * M, p.y * M) : s.moveTo(p.x * M, p.y * M)));
  return s;
};
const flat = (shape: Shape, material: Material, y: number) => {
  const m = new Mesh(new ShapeGeometry(shape), material);
  m.rotation.x = -Math.PI / 2;
  m.position.y = y * M;
  m.receiveShadow = true;
  return m;
};
export function place(o: Object3D, p: Pt, angle: number, y = 0) {
  o.position.set(p.x * M, y * M, -p.y * M);
  o.rotation.y = angle;
  return o;
}

const halfway = (a: Pt, b: Pt) => new Vector3(((a.x + b.x) / 2) * M, 0, (-(a.y + b.y) / 2) * M);

type Bounds = ReturnType<typeof boundsOf>;

export interface Scenery {
  group: Group;
  /** The house and side walls. Each is hidden when looking from behind it: `n` points to the side it is seen from, from `at`, halfway along its foot. */
  walls: { object: Object3D; at: Vector3; n: Vector3 }[];
}

export function buildScenery(l: Layout, d: Design): Scenery {
  const group = new Group();
  const b = boundsOf(l.area);
  const pool = d.project === "pool";
  const surface = d.surface === "unsure" ? (pool ? "concrete" : "timber") : d.surface;
  const top: Texture = surface === "timber" ? boards() : surface === "tiles" ? tiles() : concrete();
  const topMaterial = new MeshStandardMaterial({ map: top, roughness: 0.85 });
  const wood = new MeshStandardMaterial({ color: "#8d7258", roughness: 0.85 });
  const plaster = new MeshStandardMaterial({ color: "#b9b7b1", roughness: 0.95 });
  const cut = new MeshStandardMaterial({ color: "#7c8287", roughness: 0.9 });
  const dark = new MeshStandardMaterial({ color: "#2b2d30", roughness: 0.6 });
  const add = (o: Mesh, cast = true) => {
    o.castShadow = cast;
    o.receiveShadow = true;
    group.add(o);
    return o;
  };

  // Ground, fading out into the background.
  const groundMm = pool ? (surface === "lawn" ? 0 : -170) : -(l.dropMm || 1300);
  const reach = (Math.max(b.x1 - b.x0, b.y1 - b.y0) * M) / 2 + 7;
  const lawn = new Mesh(new CircleGeometry(reach, 64), new MeshStandardMaterial({ map: grass(reach / 1.6), alphaMap: fadeOut(), transparent: true, roughness: 1 }));
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.set(((b.x0 + b.x1) / 2) * M, groundMm * M, -((b.y0 + b.y1) / 2) * M);
  lawn.receiveShadow = true;
  lawn.renderOrder = -2;
  group.add(lawn);

  const walls: Scenery["walls"] = [];
  if (pool) {
    addPool();
    if (d.rest) l.walls.forEach((w) => addWall(w.from, w.to, d.rest === "fence"));
  } else {
    group.add(flat(shapeOf(l.area), topMaterial, 0));
    const face = surface === "timber" ? wood : plaster;
    l.area.forEach((p, i) => {
      const q = l.area[(i + 1) % l.area.length];
      const len = Math.hypot(q.x - p.x, q.y - p.y);
      const angle = Math.atan2(q.y - p.y, q.x - p.x);
      const back = Math.abs(p.y - b.y1) < 1 && Math.abs(q.y - b.y1) < 1;
      // A concrete deck is solid down to the ground. A timber one stands on posts.
      place(add(new Mesh(box(0, len, surface === "timber" ? -FASCIA_MM : groundMm, -1, -40, 0), face)), p, angle);
      if (back) return;
      if (surface === "timber") {
        const n = Math.max(1, Math.ceil(len / 2600));
        const after = l.area[(i + 2) % l.area.length];
        const lastSide = Math.abs(after.y - b.y1) < 1 && Math.abs(q.y - b.y1) < 1;
        // One post under each corner: the next side starts with the one at this side's end.
        for (let k = 0; k < (lastSide ? n + 1 : n); k++) {
          const x = Math.min(len - 140, Math.max(140, (len * k) / n));
          place(add(new Mesh(box(x - 60, x + 60, groundMm, -FASCIA_MM, -200, -80), wood)), p, angle);
        }
      }
    });
    for (const s of l.sides) if (s.stair) addStairs(s);
    addHouse();
  }

  function addStairs(s: SideLayout) {
    const { steps, riseMm, goingMm, widthMm: W } = s.stair!;
    const g = new Group();
    const down = s.slope < 0;
    const part = (geometry: ReturnType<typeof box>, m: Material) => {
      const mesh = new Mesh(geometry, m);
      mesh.castShadow = mesh.receiveShadow = true;
      g.add(mesh);
    };
    const timber = surface === "timber";
    const tread = timber ? new MeshStandardMaterial({ color: "#9c8168", roughness: 0.85 }) : plaster;
    const span = (a: number, c: number): [number, number] => (down ? [a, c] : [s.lengthMm - c, s.lengthMm - a]);
    const lift = down ? 0 : (steps - 1) * riseMm; // Heights here are from the bottom of the group, which sits at the side's start.
    for (let k = 1; k < steps; k++) {
      const y = lift - k * riseMm;
      const [a, c] = span((k - 1) * goingMm - 25, k * goingMm);
      if (timber) {
        part(box(a, c, y - 40, y, -W + 10, -10), tread);
        const [ra, rc] = span(k * goingMm - 45, k * goingMm - 25);
        part(box(ra, rc, y - riseMm, y - 40, -W + 10, -10), wood);
      } else part(box(a, c, lift - steps * riseMm, y, -W, 0), tread);
    }
    // Stringers come up beside the treads for side fixed posts. Otherwise they sit under them, so posts stand on a flat tread.
    const face = d.fixing === "side" ? [-250, -2] : [-riseMm - 190, -riseMm - 2];
    if (timber)
      for (const [a, c] of [[-45, 0], [-W, -W + 45]]) {
        part(sweep(rect(a, c, face[0], face[1]), 0, s.lengthMm, s.slope), wood);
        // Cut to the steps, so there is timber right up under each tread.
        if (d.fixing !== "side") for (let k = 1; k < steps; k++) part(box(...span((k - 1) * goingMm, k * goingMm - 25), lift - (k + 1) * riseMm, lift - k * riseMm - 40, a, c), wood);
      }
    group.add(place(g, s.from, s.angle, s.y0));
  }

  /** Weatherboards, or palings, along an edge of the area and just outside it. Its middle is `out` metres from the edge. */
  function wallPiece(from: Pt, to: Pt, low: number, high: number, fence: boolean, thick: number, out: number, cap: Material) {
    const len = Math.hypot(to.x - from.x, to.y - from.y);
    const map = fence ? palings() : weatherboards();
    if (fence) map.repeat.set(len / 300, 1);
    else map.repeat.set(1, (high - low) / 180);
    const g = new Group();
    const wall = new Mesh(new BoxGeometry(len * M, (high - low) * M, thick), new MeshStandardMaterial({ map, roughness: 0.9 }));
    wall.position.set((len / 2) * M, ((high + low) / 2) * M, out);
    wall.receiveShadow = true;
    const top = new Mesh(new PlaneGeometry(len * M, thick), cap);
    top.rotation.x = -Math.PI / 2;
    top.position.set((len / 2) * M, high * M + 0.001, out);
    g.add(wall, top);
    return place(g, from, Math.atan2(to.y - from.y, to.x - from.x));
  }

  /** A wall, or a paling fence, along an edge of the area. Cut down low when it would be in the way. */
  function addWall(from: Pt, to: Pt, fence: boolean) {
    const len = Math.hypot(to.x - from.x, to.y - from.y);
    if (len < 150) return;
    const high = fence ? 1500 : pool ? 2300 : 2400;
    const low = pool ? 0 : groundMm;
    const wall = wallPiece(from, to, low, high, fence, fence ? 0.03 : 0.12, 0.065, dark);
    const top = new Mesh(new BoxGeometry(len * M + (fence ? 0 : 0.12), 0.05, fence ? 0.07 : 0.18), fence ? wood : dark);
    top.position.set((len / 2) * M, high * M + 0.025, 0.065);
    wall.add(top);
    // The rest of it, just inside the full wall so it only shows when that is hidden.
    group.add(wall, wallPiece(from, to, low, CUT_MM, fence, fence ? 0.026 : 0.114, 0.065, cut));
    // The area is walked with its inside on the left.
    const angle = Math.atan2(to.y - from.y, to.x - from.x);
    walls.push({ object: wall, at: halfway(from, to), n: new Vector3(-Math.sin(angle), 0, -Math.cos(angle)) });
  }

  function addHouse() {
    const wide = b.x1 - b.x0;
    const backWall = l.walls.find((w) => w.from.x > w.to.x + 1 && Math.abs(w.from.y - w.to.y) < 1);
    for (const w of l.walls) if (w !== backWall) addWall(w.from, w.to, false);
    // Stairs running past the back would go through the house, so leave it out.
    if (!backWall || l.sides.some((s) => s.stair && Math.max(s.from.y, s.to.y) > b.y1 + 1)) return;
    group.add(wallPiece(backWall.from, backWall.to, groundMm, CUT_MM, false, 0.11, 0.065, cut));
    const h = new Group();
    const x0 = b.x0 - 700;
    const x1 = b.x1 + 700;
    const z = -b.y1 * M;
    const high = 2550;
    const map = weatherboards();
    map.repeat.set(1, (high - groundMm) / 180);
    const wall = new Mesh(new BoxGeometry((x1 - x0) * M, (high - groundMm) * M, 0.12), new MeshStandardMaterial({ map, roughness: 0.9 }));
    wall.position.set(((x0 + x1) / 2) * M, ((high + groundMm) / 2) * M, z - 0.061);
    wall.receiveShadow = true;
    h.add(wall);
    const eave = new Mesh(new BoxGeometry((x1 - x0 + 500) * M, 0.17, 0.62), dark);
    eave.position.set(((x0 + x1) / 2) * M, (high + 85) * M, z + 0.17);
    h.add(eave);
    if (wide > 2600) {
      const dw = Math.min(2700, wide - 900) * M;
      const dh = 2.05;
      const cx = ((b.x0 + b.x1) / 2) * M;
      const pane = new Mesh(new PlaneGeometry(dw, dh), new MeshStandardMaterial({ color: "#65757e", roughness: 0.12, metalness: 0.5 }));
      pane.position.set(cx, dh / 2 + 0.03, z + 0.012);
      h.add(pane);
      const bar = (w: number, ht: number, x: number, y: number) => {
        const m = new Mesh(new BoxGeometry(w, ht, 0.05), dark);
        m.position.set(x, y, z + 0.02);
        h.add(m);
      };
      bar(dw + 0.1, 0.06, cx, dh + 0.05);
      bar(dw + 0.1, 0.05, cx, 0.03);
      for (const x of [-dw / 2, 0, dw / 2]) bar(0.07, dh, cx + x, dh / 2 + 0.03);
    }
    group.add(h);
    walls.push({ object: h, at: halfway(backWall.from, backWall.to), n: new Vector3(0, 0, 1) });
  }

  function addPool() {
    const edge = 1100;
    const outer = { x0: b.x0 - edge, x1: b.x1 + edge, y0: b.y0 - edge, y1: b.y1 + edge };
    // The water keeps a metre clear of the fence line all round.
    let w = { x0: b.x0 + 1100, x1: b.x1 - 1100, y0: b.y0 + 1100, y1: b.y1 - 1000 };
    const fits = () => w.x1 - w.x0 > 1500 && w.y1 - w.y0 > 1200;
    const crossed = () =>
      l.sides.some((s) => {
        for (let i = 0; i <= 20; i++) {
          const x = s.from.x + ((s.to.x - s.from.x) * i) / 20;
          const y = s.from.y + ((s.to.y - s.from.y) * i) / 20;
          if (x > w.x0 - 700 && x < w.x1 + 700 && y > w.y0 - 700 && y < w.y1 + 700) return true;
        }
        return false;
      });
    for (let i = 0; i < 12 && fits() && crossed(); i++) w = { ...w, y0: w.y0 + 400 };
    const water = fits() && !crossed();
    const ring = (r: Bounds): Pt[] => [{ x: r.x0, y: r.y0 }, { x: r.x1, y: r.y0 }, { x: r.x1, y: r.y1 }, { x: r.x0, y: r.y1 }];
    const hole = (r: Bounds) => {
      const p = new Path();
      ring(r).reverse().forEach((q, i) => (i ? p.lineTo(q.x * M, q.y * M) : p.moveTo(q.x * M, q.y * M)));
      return p;
    };
    if (surface !== "lawn") {
      const paving = shapeOf(ring(outer));
      if (water) paving.holes.push(hole(w));
      group.add(flat(paving, topMaterial, 0));
      const side = surface === "timber" ? wood : plaster;
      ring(outer).forEach((p, i, all) => {
        const q = all[(i + 1) % 4];
        place(add(new Mesh(box(0, Math.hypot(q.x - p.x, q.y - p.y), -170, -1, -40, 0), side), false), p, Math.atan2(q.y - p.y, q.x - p.x));
      });
    }
    if (!water) return;
    const c = 300;
    const coping = shapeOf(ring({ x0: w.x0 - c, x1: w.x1 + c, y0: w.y0 - c, y1: w.y1 + c }));
    coping.holes.push(hole(w));
    group.add(flat(coping, new MeshStandardMaterial({ color: "#e3e1da", roughness: 0.8 }), 6));
    const ripple = paint(512, 512, (k) => {
      k.fillStyle = "#4fb0bf";
      k.fillRect(0, 0, 512, 512);
      const r = random(11);
      for (let i = 0; i < 260; i++) {
        k.strokeStyle = `rgba(255,255,255,${0.05 + r() * 0.12})`;
        k.lineWidth = 1 + r() * 3;
        k.beginPath();
        k.ellipse(r() * 512, r() * 512, 20 + r() * 40, 8 + r() * 18, r() * 3, 0, 4 + r() * 2);
        k.stroke();
      }
    });
    ripple.repeat.set(0.45, 0.45);
    const surfaceMesh = flat(shapeOf(ring(w)), new MeshStandardMaterial({ map: ripple, roughness: 0.12, metalness: 0.05 }), -90);
    // Lawn is a flat sheet with no hole in it, so the water has to sit over it.
    if (surface === "lawn") surfaceMesh.position.y = 0.004;
    group.add(surfaceMesh);
    const tile = new MeshStandardMaterial({ color: "#cfe3e6", roughness: 0.5 });
    if (surface !== "lawn") {
      ring(w).forEach((p, i, all) => {
        const q = all[(i + 1) % 4];
        place(add(new Mesh(box(0, Math.hypot(q.x - p.x, q.y - p.y), -160, 4, 0, 30), tile), false), p, Math.atan2(q.y - p.y, q.x - p.x));
      });
    }
  }

  return { group, walls };
}
