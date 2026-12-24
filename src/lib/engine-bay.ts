import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { DRINKS, engine, PENS, PICKS } from "./engine";

// The engine bay, in 3D. One unit is one pixel and the camera sits exactly where CSS
// puts it, so the real page and this scene line up. Loaded the first time someone
// reaches for the handle.

export interface BayLayout {
  width: number; // the viewport
  height: number;
  nav: number; // where the white sheet hinges
  foot: number; // and where it ends
  lap: number; // how far the white laps over the gray, all the way round
  box: { left: number; top: number; width: number; height: number; radius: number }; // the gray sheet, lap included
  elbow: number; // across the box, in pixels: my drawing arm, then the iris
  iris: number;
  photo: { left: number; top: number; scale: number }; // the café photo, inside the box
  lens: number;
  camera: number; // how far the page moves down when you step back to look in
  color: (token: string) => string;
}

export interface BayPose {
  white: number; // degrees open
  gray: number;
  camera: number;
  whiteFlipped: boolean; // past edge-on, so the page's own sheet has handed over to this one
  grayFlipped: boolean;
}

export type BayPick = { kind: "drink" | "pen" | "pick" | "gear" | "lid" | "manual" | "sip"; id: string };

const DEPTH = 230;
const rad = (d: number) => (d * Math.PI) / 180;

function roundedRect<T extends THREE.Path>(shape: T, x: number, y: number, w: number, h: number, r: number): T {
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  shape.lineTo(x + w, y + h - r);
  shape.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  shape.lineTo(x + r, y + h);
  shape.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(x, y + r);
  shape.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return shape;
}

const circle = (x: number, y: number, r: number) => {
  const p = new THREE.Path();
  p.absarc(x, y, r, 0, Math.PI * 2, true);
  return p;
};

// The female half of a coupling: a collar whose inside is cut with teeth, so the
// motor's gear slides straight up into it and drives it.
function socketShape(teeth: number, radius: number, rim: number) {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, radius * 1.08 + rim, 0, Math.PI * 2, false);
  const cut = new THREE.Path();
  const pitch = (Math.PI * 2) / teeth;
  const clear = 1.05; // a little play, the way a real coupling has
  const [inner, outer] = [radius * 0.87 * clear, radius * 1.08 * clear];
  for (let i = 0; i < teeth; i++) {
    [[inner, -0.34], [outer, -0.16], [outer, 0.16], [inner, 0.34]].forEach(([r, o], j) => {
      const a = (i + o) * pitch;
      if (i || j) cut.lineTo(r * Math.cos(a), r * Math.sin(a));
      else cut.moveTo(r * Math.cos(a), r * Math.sin(a));
    });
  }
  cut.closePath();
  shape.holes.push(cut);
  return shape;
}

function gearShape(teeth: number, radius: number, bore: number, lighten = true) {
  const s = new THREE.Shape();
  const pitch = (Math.PI * 2) / teeth;
  const [inner, outer] = [radius * 0.87, radius * 1.08];
  for (let i = 0; i < teeth; i++) {
    [[inner, -0.34], [outer, -0.16], [outer, 0.16], [inner, 0.34]].forEach(([r, o], j) => {
      const a = (i + o) * pitch;
      if (i || j) s.lineTo(r * Math.cos(a), r * Math.sin(a));
      else s.moveTo(r * Math.cos(a), r * Math.sin(a));
    });
  }
  s.closePath();
  s.holes.push(circle(0, 0, bore));
  // Lightening holes only where they clear the bore: overlapping holes tear the model
  for (let i = 0; lighten && i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    s.holes.push(circle(Math.cos(a) * radius * 0.54, Math.sin(a) * radius * 0.54, radius * 0.15));
  }
  return s;
}

export function createBay(canvas: HTMLCanvasElement, l: BayLayout, onPick: (p: BayPick) => void) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  renderer.setSize(l.width, l.height, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 0.5;
  const camera = new THREE.PerspectiveCamera((2 * Math.atan(l.height / 2 / l.lens) * 180) / Math.PI, l.width / l.height, 100, l.lens * 2);
  camera.position.z = l.lens;

  // Everything that's on the page moves together when you step back to look in.
  const page = new THREE.Group();
  scene.add(page);
  const px = (x: number) => x - l.width / 2;
  const py = (y: number) => l.height / 2 - y;

  // Same light as every shadow on the site: high, a little right of center.
  const sun = new THREE.DirectionalLight(0xffffff, 2.3);
  sun.position.set(360, 520, 1500);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 16;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 1.2;
  Object.assign(sun.shadow.camera, { left: -l.width * 0.75, right: l.width * 0.75, top: l.height, bottom: -l.height, near: 100, far: 3600 });
  // Bounce off the page, so you can see the underside of the lid
  const bounce = new THREE.DirectionalLight(0xffffff, 1.5);
  bounce.position.set(-500, -900, 260);
  scene.add(sun, bounce, new THREE.HemisphereLight(0xffffff, 0x777777, 0.25));

  const { box } = l;
  const cx = px(box.left + box.width / 2);
  const cy = py(box.top + box.height / 2);
  const [bw, bh] = [box.width, box.height];
  const unit = Math.min(bw / 1320, bh / 790);

  const paint = (color: string | number, roughness = 0.5, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const steel = paint(0xc9ccd0, 0.28, 0.95);
  const dark = paint(0x17181a, 0.55, 0.3);
  const charcoal = paint(0x2b2d30, 0.75, 0.2);
  const rubber = paint(0x101010, 0.9);
  const white = paint(0xf4f4f2, 0.55);
  const orange = paint(l.color("--color-accent"), 0.62);
  orange.color.multiplyScalar(0.75);
  orange.envMapIntensity = 0.2;
  const add = (parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geometry, material);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const tube = (points: [number, number, number][], r: number, material: THREE.Material) =>
    add(bay, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, "centripetal"), 60, r, 14), material);
  // Tubing can't kink. A hose leaves straight, bends in one long easy S and goes straight
  // in, and no bend anywhere is tighter than MIN_BEND. In development a hose that breaks
  // the rule says so in the console.
  const MIN_BEND = 48 * unit;
  // `straight` is how much of the run goes straight before the S starts, so lines that
  // run side by side don't all bend in lockstep.
  const hose = (name: string, from: [number, number], to: [number, number], z: [number, number], r: number, material: THREE.Material, straight = 0) => {
    const [x0, y0] = from;
    const [x1, y1] = to;
    const sy = Math.sign(y1 - y0) || 1;
    const sx = Math.sign(x1 - x0);
    const ys = y0 + (y1 - y0) * straight; // where the S starts
    const d = Math.abs(x1 - x0);
    const h = Math.abs(y1 - ys);
    // Two equal arcs meeting halfway: the widest bend that fits the run
    const R = d > 0.5 ? (d * d + h * h) / (4 * d) : Infinity;
    const theta = d > 0.5 ? Math.asin(Math.min(1, h / 2 / R)) : 0;
    const flat: [number, number][] = [[x0, y0]];
    if (d > 0.5) {
      for (let n = 0; n <= 20; n++) {
        const t = (theta * n) / 20;
        flat.push([x0 + sx * R * (1 - Math.cos(t)), ys + sy * R * Math.sin(t)]);
      }
      for (let n = 20; n >= 0; n--) {
        const t = (theta * n) / 20;
        flat.push([x1 - sx * R * (1 - Math.cos(t)), y1 - sy * R * Math.sin(t)]);
      }
    }
    flat.push([x1, y1]);
    const pts = flat.filter((p, n) => n === 0 || Math.hypot(p[0] - flat[n - 1][0], p[1] - flat[n - 1][1]) > 0.01);
    bends[name] = Math.round(R / unit);
    if (R < MIN_BEND && process.env.NODE_ENV !== "production") console.warn(`[hood] ${name} bends to ${Math.round(R / unit)}, tighter than ${Math.round(MIN_BEND / unit)}`);
    const total = pts.length - 1;
    return tube(pts.map(([x, y], n) => [x, y, mixTo(z[0], z[1], n / total)]), r, material);
  };
  // A hose that leaves along `dir`, makes one arc as wide as the room allows, and comes
  // straight down into `to`. (World coordinates here, so down is -y.)
  const lazyHose = (name: string, from: [number, number], dir: [number, number], to: [number, number], z: [number, number], r: number, material: THREE.Material) => {
    const [x0, y0] = from;
    const [x1, y1] = to;
    const sx = Math.sign(x1 - x0);
    const d = Math.abs(x1 - x0);
    const h = y0 - y1;
    const a = Math.atan2(Math.abs(dir[0]), -dir[1]); // how far off straight down it starts
    let R = Infinity;
    let L = 0; // straight run along the way out
    if (d > 0.5 && a > 1e-3) {
      R = d / (1 - Math.cos(a));
      if (R * Math.sin(a) > h) {
        // Not enough height for the widest arc: run out straight a little, then turn
        const det = Math.sin(a) * Math.sin(a) - (1 - Math.cos(a)) * Math.cos(a);
        L = (d * Math.sin(a) - h * (1 - Math.cos(a))) / det;
        R = (h * Math.sin(a) - d * Math.cos(a)) / det;
      }
    }
    // Too far across for that start (a phone's jars sit well left of the pump): turn out
    // flatter first, run across, then one bend down into the inlet. Both bends as wide as
    // fit, never tighter than MIN_BEND. Angles are measured off straight down.
    if (narrow && d > 0.5 && (!(R >= MIN_BEND) || L < 0 || a < 0.2)) {
      const across = (b: number, Rr: number) => (d - Rr * (1 + Math.cos(a) - 2 * Math.cos(b))) / Math.sin(b);
      for (let Rr = 72 * unit; Rr >= MIN_BEND; Rr -= 4 * unit) {
        let found = -1;
        for (let b = Math.max(a, 0.6) + 0.01; b < Math.PI / 2; b += 0.005) {
          const S = across(b, Rr);
          if (S >= 0 && Rr * (2 * Math.sin(b) - Math.sin(a)) + S * Math.cos(b) >= h) { found = b; break; }
        }
        if (found < 0) continue;
        const S = across(found, Rr);
        const path: [number, number][] = [[x0, y0]];
        let [px, py] = [x0, y0];
        const step = (t0: number, t1: number) => {
          for (let n = 1; n <= 20; n++) {
            const [ta, tb] = [t0 + ((t1 - t0) * (n - 1)) / 20, t0 + ((t1 - t0) * n) / 20];
            px += sx * Rr * Math.abs(Math.cos(ta) - Math.cos(tb));
            py -= Rr * Math.abs(Math.sin(tb) - Math.sin(ta));
            path.push([px, py]);
          }
        };
        step(a, found);
        [px, py] = [px + sx * S * Math.sin(found), py - S * Math.cos(found)];
        path.push([px, py]);
        step(found, 0);
        // Whatever height is left over goes straight down into the inlet
        path.push([x1, y1]);
        bends[name] = Math.round(Rr / unit);
        const total = path.length - 1;
        return tube(path.map(([x, y], n) => [x, y, mixTo(z[0], z[1], n / total)]), r, material);
      }
    }
    const flat: [number, number][] = [[x0, y0]];
    const [lx, ly] = [x0 + sx * L * Math.sin(a), y0 - L * Math.cos(a)];
    if (L > 0.5) flat.push([lx, ly]);
    if (Number.isFinite(R)) {
      // On a circle: at angle t off straight down, the point is center + R(cos t, sin t)
      const [ccx, ccy] = [lx - sx * R * Math.cos(a), ly - R * Math.sin(a)];
      for (let n = 1; n <= 24; n++) {
        const t = a * (1 - n / 24);
        flat.push([ccx + sx * R * Math.cos(t), ccy + R * Math.sin(t)]);
      }
    }
    flat.push([x1, y1]);
    const pts = flat.filter((q, n) => n === 0 || Math.hypot(q[0] - flat[n - 1][0], q[1] - flat[n - 1][1]) > 0.01);
    bends[name] = Math.round(R / unit);
    if (R < MIN_BEND && process.env.NODE_ENV !== "production") console.warn(`[hood] ${name} bends to ${Math.round(R / unit)}, tighter than ${Math.round(MIN_BEND / unit)}`);
    const total = pts.length - 1;
    return tube(pts.map(([x, y], n) => [x, y, mixTo(z[0], z[1], n / total)]), r, material);
  };
  const bends: Record<string, number> = {};
  if (typeof window !== "undefined") (window as unknown as { hoodBends: typeof bends }).hoodBends = bends;

  // A riveted tag with stamped letters, like the ones on real motors
  const tag = (text: string, x: number, y: number, z: number, w: number) => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 96;
    const t = c.getContext("2d")!;
    t.fillStyle = "#c4c7cc";
    t.fillRect(0, 0, 512, 96);
    t.font = `700 46px ${getComputedStyle(document.body).fontFamily}`;
    t.textAlign = "center";
    t.textBaseline = "middle";
    t.fillStyle = "rgba(255,255,255,0.6)";
    t.fillText(text, 256, 52);
    t.fillStyle = "#3b3e43";
    t.fillText(text, 256, 49);
    [26, 486].forEach((cx) => {
      t.fillStyle = "#8d9096";
      t.beginPath();
      t.arc(cx, 48, 9, 0, 7);
      t.fill();
    });
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    return add(bay, new RoundedBoxGeometry(w, w * 0.1875, 3, 1, 1), [steel, steel, steel, steel, new THREE.MeshStandardMaterial({ map, roughness: 0.45, metalness: 0.5 }), steel] as unknown as THREE.Material, x, y, z);
  };

  // Shadows land on the real page around the opening.
  const ground = new THREE.Shape();
  ground.moveTo(-l.width, -l.height * 1.5);
  ground.lineTo(l.width, -l.height * 1.5);
  ground.lineTo(l.width, l.height * 1.5);
  ground.lineTo(-l.width, l.height * 1.5);
  ground.holes.push(roundedRect(new THREE.Path(), cx - bw / 2, cy - bh / 2, bw, bh, box.radius));
  const floorShadow = new THREE.Mesh(new THREE.ShapeGeometry(ground, 24), new THREE.ShadowMaterial({ opacity: 0.26 }));
  floorShadow.receiveShadow = true;
  page.add(floorShadow);

  // While only the white sheet's moving, its shadow falls on the gray one too.
  // It fades as the sheet stands up, so it's gone before the gray one starts to move.
  const wholeShadow = new THREE.Mesh(new THREE.PlaneGeometry(l.width * 2, l.height * 3), new THREE.ShadowMaterial({ opacity: 0.26 }));
  wholeShadow.receiveShadow = true;
  page.add(wholeShadow);

  // The bay
  const bay = new THREE.Group();
  bay.position.set(cx, cy, 0);
  page.add(bay);
  const rim = roundedRect(new THREE.Shape(), -bw / 2, -bh / 2, bw, bh, box.radius);
  add(bay, new THREE.ShapeGeometry(rim, 24), charcoal, 0, 0, -DEPTH);
  const ring = (inset: number, width: number, from: number, deep: number, material: THREE.Material) => {
    const s = roundedRect(new THREE.Shape(), -bw / 2 + inset, -bh / 2 + inset, bw - inset * 2, bh - inset * 2, Math.max(2, box.radius - inset));
    s.holes.push(roundedRect(new THREE.Path(), -bw / 2 + inset + width, -bh / 2 + inset + width, bw - (inset + width) * 2, bh - (inset + width) * 2, Math.max(2, box.radius - inset - width)));
    return add(bay, new THREE.ExtrudeGeometry(s, { depth: deep, bevelEnabled: false, curveSegments: 20 }), material, 0, 0, from - deep);
  };
  ring(0, 2, 0, DEPTH, paint(0x3a3c40, 0.7, 0.2)); // walls
  ring(0, 12, -4, 10, paint(0xd8d8d8, 0.5, 0.1)); // the painted lip
  ring(14, 9, 0, 22, rubber); // and the seal

  const bolt = (x: number, y: number, z: number, r = 8, parent: THREE.Object3D = bay) => {
    const b = add(parent, new THREE.CylinderGeometry(r, r, 8, 6), steel, x, y, z);
    b.rotation.x = Math.PI / 2;
    b.rotation.y = x;
  };
  const washerPlate = (x: number, y: number, w: number, h: number, bolted = true) => {
    add(bay, new RoundedBoxGeometry(w, h, 14, 3, 6), paint(0x3b3e42, 0.6, 0.35), x, y, -DEPTH + 7);
    if (bolted) [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => bolt(x + sx * (w / 2 - 16), y + sy * (h / 2 - 16), -DEPTH + 18));
  };
  // Pressed ribs in the floor
  for (let i = -3; i <= 3; i++) add(bay, new RoundedBoxGeometry(10, bh * 0.86, 10, 2, 4), charcoal, (i * bw) / 7.4, 0, -DEPTH + 3);

  const at = (x: number, y: number): [number, number] => [x - bw / 2, bh / 2 - y]; // from the box's top left
  const anchors: Record<string, THREE.Object3D> = {};
  const anchor = (id: string, x: number, y: number, z: number, parent: THREE.Object3D = bay) => {
    const o = new THREE.Object3D();
    o.position.set(x, y, z);
    parent.add(o);
    anchors[id] = o;
  };
  const hit: THREE.Object3D[] = [];
  const clickable = (o: THREE.Object3D, pick: BayPick) => {
    o.userData.pick = pick;
    hit.push(o);
  };

  // Everything that reaches up through the hood lines up with what it moves in the photo
  // above: my right shoulder, my other elbow, the cup and the spout.
  // My drawing arm is a two-joint robot arm (SCARA): both of its motors live down here at
  // the shoulder. One turns the upper arm; the other turns a shaft up the middle of the
  // first, and a belt along the back of my upper arm carries that to the elbow.
  const P = (x: number, y: number): [number, number] => [l.photo.left + x * l.photo.scale, l.photo.top + y * l.photo.scale];
  const [erx, ery] = P(118, 585); // the shoulder pin (desk.tsx's SHOULDER)
  const [elx, ely] = P(630, 475);
  // On a phone the spout's spot is past the bay's right wall (there's no spout there), so
  // the pump moves in just far enough to sit inside it
  // The button that shuts the hood is always at the bottom, in the middle of the window
  // (.hood-shut). On a laptop that's over the pump, so the drinks, the pump and the cup's
  // servo all move up together, into the space under the panel, until the button is clear.
  const [spoutX, spoutY] = P(1095, 930);
  const lift = (() => {
    if (bw < 640) return 0; // a phone's button has its own place: see "shut" below
    const near = l.lens / (l.lens + DEPTH - 134); // things down there look a little smaller
    const floor = Math.min(l.height, box.top + box.height + l.camera); // the bay's near edge, or the window's
    const buttonTop = floor - 24 - 46 - 14;
    const allowed = (buttonTop - l.height / 2) / near + l.height / 2 - box.top - l.camera;
    const spare = spoutY - (74 + 165 + 78 + 257 + 24) * unit; // from the panel to the drinks
    return Math.max(0, Math.min(spare, spoutY + 93 * unit - allowed));
  })();
  const irx = Math.min(spoutX, bw - 64 * unit * 1.3 - 16);
  const iry = spoutY - lift;
  const [cupX, cupY] = ((x, y) => [x, y - lift])(...P(945, 900));

  // Motor and gearhead, right under my shoulder. The lid carries a toothed socket over the
  // shoulder; when the hood shuts the motor's gear slides up into it and swings my arm.
  // The drive train is sized so the lid's gears sit well inside the hood's frame, clear
  // of its rim and the struts
  const G = 0.66;
  const M = 118 * unit * G;
  const motorX = erx;
  const motorY = ery;
  const [mx, my] = at(motorX, motorY);
  // The motor clips onto the DIN rail, so its plate has no screws: just the rail clip,
  // showing either side, where it grips the rail
  washerPlate(mx, my, M * 2.24, M * 2.24, false);
  [-1, 1].forEach((k) => add(bay, new RoundedBoxGeometry(14 * unit, 44 * unit, 12, 2, 3), dark, mx + k * (M * 1.12 + 6 * unit), my, -DEPTH + 12));
  tag("SHOULDER", mx, my - M * 1.12 - 22 * unit, -DEPTH + 10, 150 * unit);
  const motor = new THREE.Group();
  motor.position.set(mx, my, 0);
  bay.add(motor);
  const square = (half: number, chamfer: number) => {
    const s = new THREE.Shape();
    s.moveTo(-half + chamfer, -half);
    s.lineTo(half - chamfer, -half);
    s.lineTo(half, -half + chamfer);
    s.lineTo(half, half - chamfer);
    s.lineTo(half - chamfer, half);
    s.lineTo(-half + chamfer, half);
    s.lineTo(-half, half - chamfer);
    s.lineTo(-half, -half + chamfer);
    s.closePath();
    return s;
  };
  const slab = (half: number, deep: number, z: number, material: THREE.Material) =>
    add(motor, new THREE.ExtrudeGeometry(square(half, half * 0.22), { depth: deep, bevelEnabled: true, bevelSize: 3, bevelThickness: 3, bevelSegments: 2 }), material, 0, 0, z);
  slab(M, 30, -DEPTH + 14, steel);
  slab(M * 0.96, 60, -DEPTH + 46, dark);
  for (let i = 0; i < 4; i++) slab(M * 0.99, 2, -DEPTH + 56 + i * 13, dark);
  slab(M, 22, -DEPTH + 110, steel);
  const disc = (r: number, h: number, z: number, material: THREE.Material, parent: THREE.Object3D = motor) => {
    const d = add(parent, new THREE.CylinderGeometry(r, r, h, 48), material, 0, 0, z);
    d.rotation.x = Math.PI / 2;
    return d;
  };
  disc(M * 0.62, 12, -DEPTH + 138, paint(0x9b9fa5, 0.35, 0.9));
  disc(15 * unit * G, 30, -DEPTH + 150, steel); // shaft, hollow: it ends under the gear
  const gear = new THREE.Group();
  gear.position.z = -DEPTH + 165;
  motor.add(gear);
  const gearBody = add(gear, new THREE.ExtrudeGeometry(gearShape(18, 82 * unit * G, 15 * unit * G), { depth: 26, bevelEnabled: true, bevelSize: 2, bevelThickness: 2, bevelSegments: 2 }), orange);
  // The elbow's shaft comes up the middle of the shoulder's, with its own small gear on
  // top, and the ink comes up the middle of that, into my arm. Its pulley sits just under
  // the shoulder gear, where the belt from the elbow motor comes in.
  const elbowDrive = new THREE.Group();
  motor.add(elbowDrive);
  // A solid gear: its only bore is the ink's passage
  const INK_R = 8 * unit;
  add(elbowDrive, new THREE.ExtrudeGeometry(gearShape(12, 36 * unit * G, INK_R + 3 * unit, false), { depth: 12, bevelEnabled: true, bevelSize: 1.5, bevelThickness: 1.5, bevelSegments: 2 }), steel, 0, 0, -DEPTH + 193);
  // The ink tube stands a little proud of the gear: a short collar with a lip, and the
  // channel down its middle that the ink rises in.
  const inkCollar = new THREE.Shape();
  inkCollar.absarc(0, 0, INK_R + 3.5 * unit, 0, Math.PI * 2, false);
  inkCollar.holes.push(circle(0, 0, INK_R));
  add(elbowDrive, new THREE.ExtrudeGeometry(inkCollar, { depth: 7, bevelEnabled: true, bevelSize: 0.8, bevelThickness: 0.8, bevelSegments: 2, curveSegments: 40 }), steel, 0, 0, -DEPTH + 206);
  const lip = new THREE.Shape();
  lip.absarc(0, 0, INK_R + 4.5 * unit, 0, Math.PI * 2, false);
  lip.holes.push(circle(0, 0, INK_R));
  add(elbowDrive, new THREE.ExtrudeGeometry(lip, { depth: 1.5, bevelEnabled: false, curveSegments: 40 }), steel, 0, 0, -DEPTH + 213);
  // The channel's wall, dark inside, so it reads as a hole going down
  const inkBore = add(elbowDrive, new THREE.CylinderGeometry(INK_R, INK_R, 24, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0x1a1c1f, side: THREE.BackSide, roughness: 0.6 }), 0, 0, -DEPTH + 202);
  inkBore.rotation.x = Math.PI / 2;
  const PULLEY = 40 * unit * G;
  const pulley = (parent: THREE.Object3D, z: number) => {
    const g = new THREE.Group();
    g.position.z = z;
    parent.add(g);
    const d = add(g, new THREE.CylinderGeometry(PULLEY, PULLEY, 14, 40), steel);
    d.rotation.x = Math.PI / 2;
    [-8, 8].forEach((f) => {
      const flange = add(g, new THREE.CylinderGeometry(PULLEY + 5 * unit, PULLEY + 5 * unit, 2, 40), steel, 0, 0, f);
      flange.rotation.x = Math.PI / 2;
    });
    // A mark on the flange, so you can see it turn
    add(g, new THREE.BoxGeometry(PULLEY * 0.9, 4 * unit, 2), orange, PULLEY * 0.45, 0, 9);
    return g;
  };
  pulley(elbowDrive, -DEPTH + 152);
  // The ink rides up the very middle, inside the elbow's shaft: it shows as a small,
  // glossy core in the centre of the elbow's gear, the colour of whatever ink is loaded.
  // The ink itself, inside the channel, its surface a little below the lip
  const inkCore = disc(INK_R * 0.98, 18, -DEPTH + 203.5, new THREE.MeshPhysicalMaterial({ color: 0x222222, roughness: 0.15, clearcoat: 1 }), elbowDrive);
  clickable(gearBody, { kind: "gear", id: "" });
  anchor("motor", 0, -M * 1.5, -DEPTH + 60, motor);
  // Reservoirs, pump and the tube that fills my cup
  const liquid: Record<string, number> = { espresso: 0x2a150a, matcha: 0x7fa32b, beer: 0xe39a12 };
  const surfaceArt = (id: string) => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const x = c.getContext("2d")!;
    const tone: Record<string, string[]> = { espresso: ["#3b1f10", "#8a5427", "#c08a4e"], matcha: ["#7fa32b", "#a3bd57", "#c3d58b"], beer: ["#e39a12", "#f3e6c4", "#ffffff"] };
    const [mid, edge, froth] = tone[id];
    const g = x.createRadialGradient(128, 128, 10, 128, 128, 128);
    g.addColorStop(0, mid);
    g.addColorStop(id === "beer" ? 0.45 : 0.72, mid);
    g.addColorStop(0.95, edge);
    x.fillStyle = g;
    x.fillRect(0, 0, 256, 256);
    x.fillStyle = froth;
    for (let i = 0; i < 260; i++) {
      const a = i * 2.39996;
      const d = id === "beer" ? 70 + Math.sqrt(i / 260) * 54 : 92 + ((i * 53) % 34);
      x.globalAlpha = 0.15 + ((i * 37) % 50) / 100;
      x.beginPath();
      x.arc(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 1.5 + ((i * 29) % 40) / 10, 0, 7);
      x.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const [ux, uy] = at(irx, iry);
  const U = 64 * unit;
  const F = -DEPTH; // the floor
  washerPlate(ux, uy, U * 2.6, U * 2.9);
  add(bay, new RoundedBoxGeometry(U * 2, U * 2.3, 120, 5, 16), white, ux, uy, F + 74);
  add(bay, new RoundedBoxGeometry(U * 2.02, 16, 122, 3, 6), orange, ux, uy - U * 0.82, F + 74);
  const collar = add(bay, new THREE.TorusGeometry(38 * unit, 9, 18, 48), steel, ux, uy, F + 138);
  collar.castShadow = false;
  // The gooseneck that comes up through the iris, seen from straight above: its rings
  // stacked, the nozzle, and the drink down the middle
  const pipeTop = F + 162; // it stops in the bay: nothing comes up through the hood here
  for (let z = F + 136; z < pipeTop; z += 9) {
    const ringOf = add(bay, new THREE.CylinderGeometry(25 * unit, 25 * unit, 6.5, 40, 1), steel, ux, uy, z);
    ringOf.rotation.x = Math.PI / 2;
  }
  const nozzle = add(bay, new THREE.TorusGeometry(24 * unit, 7 * unit, 18, 48), paint(0x55585c, 0.3, 0.9), ux, uy, pipeTop);
  nozzle.castShadow = false;
  const level = add(bay, new THREE.CylinderGeometry(18 * unit, 18 * unit, 4, 40), paint(liquid.espresso, 0.15), ux, uy, pipeTop + 3);
  level.rotation.x = Math.PI / 2;

  // Cables lie on the floor, held down by clips, and turn corners the way a cable does.
  const cable = (points: [number, number][], color: number, r = 5, z = F + 8) => {
    const pts = points.map(([x, y]) => at(x, y));
    const smooth: [number, number, number][] = [];
    pts.forEach(([x, y], i) => {
      if (i === 0 || i === pts.length - 1) return smooth.push([x, y, z]);
      const [px0, py0] = pts[i - 1];
      const [nx0, ny0] = pts[i + 1];
      const k = 18 * unit;
      const lenA = Math.hypot(x - px0, y - py0) || 1;
      const lenB = Math.hypot(nx0 - x, ny0 - y) || 1;
      smooth.push([x - ((x - px0) / lenA) * k, y - ((y - py0) / lenA) * k, z]);
      smooth.push([x + ((nx0 - x) / lenB) * k, y + ((ny0 - y) / lenB) * k, z]);
    });
    tube(smooth, r, paint(color, 0.6));
    // Plugged in at both ends, so you can see where it goes
    [smooth[0], smooth[smooth.length - 1]].forEach(([x, y]) => add(bay, new RoundedBoxGeometry(r * 2.6, r * 2.6, 10, 2, 2), dark, x, y, z + 2));
    // A clip partway along the longest run
    let best = 0;
    for (let i = 1; i < pts.length; i++) if (Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) > Math.hypot(pts[best + 1][0] - pts[best][0], pts[best + 1][1] - pts[best][1])) best = i - 1;
    const [c0, c1] = [pts[best], pts[best + 1]];
    if (Math.hypot(c1[0] - c0[0], c1[1] - c0[1]) < 90 * unit) return; // too short to need one
    const clip = add(bay, new RoundedBoxGeometry(c0[0] === c1[0] ? 24 : 10, c0[0] === c1[0] ? 10 : 24, 12, 2, 3), steel, (c0[0] + c1[0]) / 2, (c0[1] + c1[1]) / 2, z + 2);
    clip.castShadow = false;
  };

  // Everything that's powered clips onto a DIN rail. The rails are screwed down; the
  // parts aren't.
  const face = paint(0xc3c6cb, 0.42, 0.6);
  const rail = (y: number, from: number, to: number) => {
    const [x0, ry0] = at(from, y);
    const [x1] = at(to, y);
    add(bay, new RoundedBoxGeometry(x1 - x0, 34 * unit, 8, 2, 2), steel, (x0 + x1) / 2, ry0, F + 6);
    [x0 + 14, x1 - 14].forEach((x) => bolt(x, ry0, F + 12, 6));
  };
  const onRail = (bx: number, railAt: number, w: number, h: number, tall = 38) => {
    const [x, y] = at(bx, railAt);
    add(bay, new RoundedBoxGeometry(w, h, tall, 4, 8), paint(0x2f3135, 0.6, 0.3), x, y, F + 10 + tall / 2);
    add(bay, new RoundedBoxGeometry(w - 14, h - 14, 4, 2, 5), face, x, y, F + 12 + tall);
    return [x, y, F + 14 + tall] as const;
  };
  // Red carries power, blue carries data: the same as the board this was planned on
  const RED = 0xb3261e, BLACK = 0x161616, BLUE = 0x2f6fd6;
  const led = (x: number, y: number, z: number) => {
    const m = add(bay, new THREE.SphereGeometry(5 * unit, 12, 8), new THREE.MeshStandardMaterial({ color: 0x3a3a3a, emissive: 0x33ff66, emissiveIntensity: 0.8 }), x, y, z);
    m.castShadow = false;
    return m;
  };

  // The motor that drives my drawing arm, on its rail
  const plateHalf = M * 1.12;
  rail(motorY, Math.max(30 * unit, motorX - plateHalf - 50 * unit), motorX + plateHalf + 16 * unit);

  // The motor for my other arm, the one that moves the drawings around. Smaller, its own
  // rail, its gear sliding into the socket over my other elbow.
  const M2 = M * 0.62;
  const arm2X = elx;
  const arm2Y = ely;
  rail(arm2Y, arm2X - M2 * 1.12 - 40 * unit, arm2X + M2 * 1.12 + 40 * unit);
  const [ax2, ay2] = at(arm2X, arm2Y);
  washerPlate(ax2, ay2, M2 * 2.24, M2 * 2.24, false);
  tag("PAPER ARM", ax2, ay2 - M2 * 1.12 - 20 * unit, F + 10, 120 * unit);
  const motor2 = new THREE.Group();
  motor2.position.set(ax2, ay2, 0);
  bay.add(motor2);
  const slab2 = (half: number, deep: number, z: number, material: THREE.Material) =>
    add(motor2, new THREE.ExtrudeGeometry(square(half, half * 0.22), { depth: deep, bevelEnabled: true, bevelSize: 3, bevelThickness: 3, bevelSegments: 2 }), material, 0, 0, z);
  slab2(M2, 24, F + 14, steel);
  slab2(M2 * 0.96, 50, F + 40, dark);
  slab2(M2, 18, F + 92, steel);
  const gear2 = new THREE.Group();
  gear2.position.z = F + 116;
  motor2.add(gear2);
  add(gear2, new THREE.ExtrudeGeometry(gearShape(14, 52 * unit * G, 11 * unit * G), { depth: 20, bevelEnabled: true, bevelSize: 2, bevelThickness: 2, bevelSegments: 2 }), orange);
  disc(18 * unit * G, 34, 12, steel, gear2);

  // The elbow motor, beside the shoulder's on its own rail. A toothed belt runs from its
  // pulley to the one on the shoulder shaft.
  const M3 = M * 0.62;
  const e2X = motorX + plateHalf + M3 * 1.12 + 40 * unit;
  const e2Y = motorY + 150 * unit;
  rail(e2Y, e2X - M3 * 1.12 - 30 * unit, e2X + M3 * 1.12 + 30 * unit);
  const [ex2, ey2] = at(e2X, e2Y);
  washerPlate(ex2, ey2, M3 * 2.24, M3 * 2.24, false);
  tag("ELBOW", ex2, ey2 - M3 * 1.12 - 20 * unit, F + 10, 110 * unit);
  const motor3 = new THREE.Group();
  motor3.position.set(ex2, ey2, 0);
  bay.add(motor3);
  const slab3 = (half: number, deep: number, z: number, material: THREE.Material) =>
    add(motor3, new THREE.ExtrudeGeometry(square(half, half * 0.22), { depth: deep, bevelEnabled: true, bevelSize: 3, bevelThickness: 3, bevelSegments: 2 }), material, 0, 0, z);
  slab3(M3, 24, F + 14, steel);
  slab3(M3 * 0.96, 50, F + 40, dark);
  slab3(M3, 18, F + 92, steel);
  disc(10 * unit, 50, F + 130, steel, motor3); // the shaft up to the belt's height
  const elbowPulley = pulley(motor3, -DEPTH + 152);
  // The belt: two straight runs and the wraps round each pulley, seen from above
  {
    const [dx, dy] = [ex2 - mx, ey2 - my];
    const len = Math.hypot(dx, dy);
    const band = (r: number) => {
      const sh = new THREE.Shape();
      sh.absarc(0, 0, r, Math.PI / 2, Math.PI * 1.5, false);
      sh.absarc(len, 0, r, -Math.PI / 2, Math.PI / 2, false);
      sh.closePath();
      return sh;
    };
    const belt = band(PULLEY + 8 * unit);
    const inside = band(PULLEY);
    belt.holes.push(new THREE.Path(inside.getPoints(48).reverse()));
    const b = add(bay, new THREE.ExtrudeGeometry(belt, { depth: 12, bevelEnabled: false, curveSegments: 32 }), paint(0x1c1c1e, 0.7), mx, my, -DEPTH + 146);
    b.rotation.z = Math.atan2(dy, dx);
  }

  // Power and every control live in one panel across the top: the ink buttons, the
  // drawing dial and the drink selector, left to right, the way you'd reach for them.
  // Plenty of panel around every control, as a real one would have.
  // On a phone the bay is tall and thin, so the three sections stack, one under the next,
  // and the panel gets a unit of its own (pu) so the buttons and labels still fit a finger.
  const psuX = 84 * unit;
  const left = psuX + 56 * unit + 30 * unit;
  const narrow = bw < 640;
  // Clear of the lid's gas strut on the right, which a thin bay brings close
  const room = bw - left - (narrow ? 46 : 30 * unit);
  const pu = narrow ? Math.min(1, room / 380) : unit;
  // The names don't shrink with the panel, so the room around them can't either: on the
  // narrowest phones the spacing for names stays what a 390 wide phone gets (0.62), and
  // only the buttons and the dial get smaller
  const lp = narrow ? Math.max(pu, 0.62) : pu;
  // Close together (a tablet, a narrow phone), the pen names won't fit side by side:
  // every other one drops a line and none wrap, so they read like a staggered row of stamps
  // (On a phone a name like BALLPOINT needs about 70 px, so below that they stagger.)
  const tightPens = 76 * pu < (narrow ? 70 : 56);
  // On a narrow phone the open lid's latch hangs down over the top of the bay, so the
  // panel starts below it, and the pen row is taller for the second line of names
  const DROP = narrow && tightPens ? 34 : 0;
  // On a phone each section's heading sits in its top left corner, so what's under it
  // starts low enough not to share its line: the dial and the lever sit lower there
  const ROWS = { pen: (tightPens && narrow ? 165 : 120) * lp, pick: (narrow ? 195 : 185) * lp, drink: (narrow ? 172 : 150) * lp };
  const PANEL_H = narrow ? ROWS.pen + ROWS.pick + ROWS.drink : 225 * unit;
  const railY = 26 * unit + DROP + PANEL_H / 2;
  rail(railY, 30 * unit, bw - 30 * unit);
  const [, , psuTop] = onRail(psuX, railY, 112 * unit, 130 * unit, 46);
  led(...at(psuX + 34 * unit, railY - 44 * unit), psuTop);
  const vents = at(psuX - 8 * unit, railY + 14 * unit);
  for (let i = 0; i < 5; i++) add(bay, new RoundedBoxGeometry(62 * unit, 5, 3, 1, 1), dark, vents[0], vents[1] + (i - 2) * 11 * unit, psuTop);
  cable([[14, railY + 44 * unit], [psuX - 62 * unit, railY + 44 * unit]], BLACK, 6);
  cable([[14, railY + 58 * unit], [psuX - 62 * unit, railY + 58 * unit]], RED, 6);

  const INK_W = 350 * unit, DIAL_W = 310 * unit, DRINK_W = 320 * unit;
  const panelW = narrow ? room : INK_W + DIAL_W + DRINK_W;
  const [pcx, pcy, panelTop] = onRail(left + panelW / 2, railY, panelW, PANEL_H, 40);
  // Each section's middle across and its top edge, from the panel's top left
  const top0 = railY - PANEL_H / 2;
  const section = narrow
    ? { pen: [panelW / 2, top0], pick: [panelW / 2, top0 + ROWS.pen], drink: [panelW / 2, top0 + ROWS.pen + ROWS.pick] }
    : { pen: [INK_W / 2, top0], pick: [INK_W + DIAL_W / 2, top0], drink: [INK_W + DIAL_W + DRINK_W / 2, top0] };
  const divider = paint(0x8a8e94, 0.5);
  if (narrow) [section.pick[1], section.drink[1]].forEach((y) => add(bay, new RoundedBoxGeometry(panelW - 40, 3, 2, 1, 1), divider, pcx, at(0, y)[1], panelTop));
  else [INK_W, INK_W + DIAL_W].forEach((x) => add(bay, new RoundedBoxGeometry(3, PANEL_H - 40, 2, 1, 1), divider, at(left + x, railY)[0], pcy, panelTop));
  led(pcx + panelW / 2 - 22 * pu, pcy + PANEL_H / 2 - 22 * pu, panelTop);
  cable([[psuX + 56 * unit, railY + 24 * unit], [left - 6, railY + 24 * unit]], RED, 5);
  cable([[psuX + 56 * unit, railY + 38 * unit], [left - 6, railY + 38 * unit]], BLACK, 5);
  const panelEdge = railY + PANEL_H / 2 + 6; // just below the panel's bottom edge
  // What each section changes, stamped along its top (on a phone, in its top left corner)
  (["pen", "pick", "drink"] as const).forEach((id) => {
    const [x, y] = section[id];
    anchor(`title-${id}`, ...at(left + (narrow ? Math.max(64 * pu, 56) : x), y + 24 * lp), panelTop);
  });
  // A red and a blue to everything that moves, from the panel
  const pair = (x: number, path: (x: number) => [number, number][]) => {
    cable(path(x), RED, 4.5);
    cable(path(x + 16 * unit), BLUE, 4.5);
  };

  // Ink: each button holds its ink's cartridge inside the panel. Press one and its ink
  // runs down its line, into the middle of the motor and up my arm. The old ink is
  // flushed into a waste jar first.
  const inkOf = (id: string) => l.color(id === "marker" ? "--color-accent" : `--ink-${id}`);
  const IB = 76 * pu;
  document.documentElement.toggleAttribute("data-hood-tight-pens", tightPens);
  const inkX = (i: number) => (narrow ? left + section.pen[0] + (i - 1.5) * IB : left + 60 * unit + i * IB);
  const inkY = narrow ? section.pen[1] + 62 * lp : railY - 26 * unit;
  const empty = new THREE.Color(0x2b2e33); // empty tubing: smoky and dark
  const plateTop = motorY - plateHalf - 4;
  const inks = PENS.map(({ id }, i) => {
    const color = new THREE.Color(inkOf(id));
    const into = motorX + (i - 1.5) * 16 * unit;
    // The cartridges' lines leave the bottom of the panel side by side on the left, clear
    // of the paper arm, and fan in to the motor. Each settles a little differently, the
    // way real tubing does, but they never cross.
    const out = left + 62 * unit + i * 24 * unit;
    const lineMat = new THREE.MeshPhysicalMaterial({ color: empty.clone(), roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.1 });
    hose(`ink-${id}`, at(out, panelEdge), at(into, plateTop), [F + 10, F + 10], 7 * unit, lineMat, 0.1 + i * 0.07);
    const [bx, by] = at(inkX(i), inkY);
    add(bay, new THREE.TorusGeometry(19 * pu, 3, 10, 36), steel, bx, by, panelTop + 1);
    const cap = add(bay, new THREE.CylinderGeometry(15 * pu, 15 * pu, 14, 36), paint(color.getHex(), 0.45), bx, by, panelTop + 6);
    cap.rotation.x = Math.PI / 2;
    clickable(cap, { kind: "pen", id });
    const lamp = add(bay, new THREE.SphereGeometry(4 * pu, 12, 8), new THREE.MeshStandardMaterial({ color: 0x444444, roughness: 0.3 }), bx + 22 * pu, by + 18 * pu, panelTop + 2);
    lamp.castShadow = false;
    // Tight, the last name leans left a little to stay clear of the divider
    anchor(`pen-${id}`, bx - (tightPens && i === PENS.length - 1 ? 9 : 0), by - 38 * lp - (tightPens && i % 2 ? (narrow ? 20 : 24) : 0), panelTop);
    return { id, color, lineMat, cap, lamp, z: panelTop + 6 };
  });
  // The waste jar beside the motor, and the flush line into it
  const jarX = motorX + plateHalf + 44 * unit;
  const jarY = motorY - 40 * unit;
  const [jx, jy] = at(jarX, jarY);
  const jarGlass = add(bay, new THREE.CylinderGeometry(30 * unit, 30 * unit, 80, 40, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.28, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false }), jx, jy, F + 40);
  jarGlass.rotation.x = Math.PI / 2;
  jarGlass.castShadow = false;
  add(bay, new THREE.TorusGeometry(30 * unit, 5, 12, 40), steel, jx, jy, F + 80);
  const waste = add(bay, new THREE.CylinderGeometry(26 * unit, 26 * unit, 1, 40), paint(0x4a4e55, 0.3), jx, jy, F + 2);
  waste.rotation.x = Math.PI / 2;
  const flushMat = new THREE.MeshPhysicalMaterial({ color: empty.clone(), roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.1 });
  tube([[...at(motorX + plateHalf - 4, jarY), F + 30], [...at(jarX - 30 * unit, jarY), F + 30]], 5 * unit, flushMat);

  // Power and data down to each motor, from the panel right above it
  // The drawing motor's pair comes down left of every ink line, then steps over to the
  // motor, so they never cross
  const onPlate = motorX - plateHalf + 16 * unit;
  const drop = Math.min(left + 8 * unit, onPlate);
  pair(drop, (x) => [[x, panelEdge], [x, plateTop - 30 * unit - (x - drop)], [onPlate + (x - drop), plateTop - 30 * unit - (x - drop)], [onPlate + (x - drop), plateTop]]);
  pair(arm2X - 24 * unit, (x) => [[x, panelEdge], [x, arm2Y - M2 * 1.12 - 4]]);
  // The elbow motor's come off the shoulder motor's, a short jumper across
  const jx0 = motorX + plateHalf * 0.72;
  pair(jx0, (x) => [[x, motorY + plateHalf + 4], [x, e2Y + (x - jx0) - 8 * unit], [e2X - M3 * 1.12 - 4, e2Y + (x - jx0) - 8 * unit]]);

  // The drawing dial, in the middle of the panel
  const [kx, dialY] = narrow ? at(left + section.pick[0], section.pick[1] + 128 * lp) : [at(left + section.pick[0], railY)[0], pcy - 24 * unit];
  const knob = new THREE.Group();
  knob.position.set(kx, dialY, panelTop);
  bay.add(knob);
  const K = 34 * pu;
  const knurl = new THREE.Shape();
  for (let i = 0; i <= 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    const r = K + Math.cos(a * 30) * 2.2 * pu;
    if (i) knurl.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else knurl.moveTo(r, 0);
  }
  disc(K * 1.22, 5, 3, steel, knob); // skirt
  const grips = add(knob, new THREE.ExtrudeGeometry(knurl, { depth: 22, bevelEnabled: true, bevelSize: 2, bevelThickness: 3, bevelSegments: 3 }), paint(0x202225, 0.5, 0.4), 0, 0, 5);
  const cap = disc(K * 0.8, 4, 32, paint(0xb9bdc2, 0.32, 0.95), knob);
  add(knob, new RoundedBoxGeometry(6 * pu, K * 0.7, 4, 2, 3), orange, 0, K * 0.4, 35);
  [grips, cap].forEach((o) => clickable(o, { kind: "pick", id: "" }));
  const spread = 45;
  PICKS.forEach(({ id }, i) => {
    const a = rad(90 - (i - 2) * spread);
    add(bay, new RoundedBoxGeometry(3 * pu, 10 * pu, 2, 1, 1), dark, kx + Math.cos(a) * 46 * pu, dialY + Math.sin(a) * 46 * pu, panelTop).rotation.z = a - Math.PI / 2;
    // On a phone the top name (Surprise me) stands higher, clear of the two either side
    anchor(`pick-${id}`, kx + Math.cos(a) * (narrow ? Math.min(100 * lp, panelW / 2 - 30) : 100 * pu), dialY + Math.sin(a) * (narrow && i === 2 ? 82 : 64) * lp, panelTop);
  });

  // The drink selector, on the right of the panel: a lever that points at the drink
  const TAP = 50;
  const [vx, pivotY] = narrow ? at(left + section.drink[0], section.drink[1] + 140 * lp) : [at(left + section.drink[0], railY)[0], pcy - 34 * unit];
  const valve = new THREE.Group();
  valve.position.set(vx, pivotY, panelTop + 2);
  bay.add(valve);
  disc(16 * pu, 10, 4, steel, valve);
  const lever = add(valve, new RoundedBoxGeometry(20 * pu, 40 * pu, 14, 2, 6), dark, 0, 22 * pu, 12);
  const pointer = new THREE.Shape();
  pointer.moveTo(-5 * pu, 40 * pu);
  pointer.lineTo(5 * pu, 40 * pu);
  pointer.lineTo(0, 70 * pu);
  pointer.closePath();
  const grip = add(valve, new THREE.ExtrudeGeometry(pointer, { depth: 4, bevelEnabled: false }), orange, 0, 0, 16);
  [lever, grip].forEach((o) => clickable(o, { kind: "drink", id: "" }));
  DRINKS.forEach(({ id }, i) => {
    const a = rad(90 - (i - 1) * TAP);
    anchor(`drink-${id}`, vx + Math.cos(a) * 100 * lp, pivotY + Math.sin(a) * 92 * lp, panelTop);
  });

  // The cup's servo, beside the cup, its horn reaching under the lever over the cup
  const servoX = cupX - 74 * unit;
  const servoY = cupY;
  rail(servoY, servoX - 60 * unit, servoX + 50 * unit);
  const [sx0, sy0] = at(servoX, servoY);
  const servoBody = add(bay, new RoundedBoxGeometry(86 * unit, 52 * unit, 44, 3, 6), dark, sx0, sy0, F + 30);
  add(bay, new RoundedBoxGeometry(100 * unit, 20 * unit, 8, 2, 3), dark, sx0, sy0, F + 12);
  disc(12 * unit, 10, 0, steel, bay).position.set(sx0 + 20 * unit, sy0, F + 56);
  const horn = new THREE.Group();
  horn.position.set(sx0 + 20 * unit, sy0, F + 62);
  bay.add(horn);
  const hornArm = add(horn, new RoundedBoxGeometry(64 * unit, 14 * unit, 5, 1, 4), orange, 30 * unit, 0, 0);
  // Press it and the horn lifts the cup lever: when the hood shuts, I take a sip
  [hornArm, servoBody].forEach((o) => clickable(o, { kind: "sip", id: "" }));
  anchor("sip", sx0, sy0 - 52 * unit, F + 40);
  // Its power and data come down from the drink end of the panel, clear of the jars
  // The three drink jars stand in a row right over the pump, so each hose drops nearly
  // straight in. The row slides left if the bay's right wall is close, so nothing hangs
  // past the opening.
  const JAR = 156 * unit;
  // High enough for each hose to bend easily. On a phone the row sits left of the pump,
  // so the hoses run further across and need more height to do it.
  const tankY = iry - U * 1.15 - (narrow ? 285 : 165) * unit;
  // Raised, the row sits beside the paper arm's motor, so it steps right to stay clear of it
  const rowX = Math.min(irx + (lift > 0 ? 18 * unit : 0), bw - 110 * unit - JAR - 72 * unit); // room on the right for the pump's cables
  const tankX = (i: number) => rowX + (i - 1) * JAR;
  // On a phone, the gap between the panel and the drinks is for the button that shuts the hood
  if (narrow) anchor("shut", 0, at(0, (panelEdge + tankY - JAR / 2) / 2)[1], panelTop);
  // The cup servo is part of the drink module: a short jumper from the pump's side into the
  // servo's underside carries its power and data, clear of the jars and the cup lever.
  const servoIn = servoX - 8 * unit;
  const jumperY = servoY + 52 * unit;
  pair(servoIn, (x) => [[irx - U - 6, jumperY - (x - servoIn)], [x, jumperY - (x - servoIn)], [x, servoY + 26 * unit + 4]]);

  // Drinks: three jars feed the pump straight, each line full of its own drink. The
  // pump takes whichever the selector's on, and that's what rises at its top.
  // The pump's power and data come round the right of the jars
  // Right of the jars if there's room, else down between the servo's cables and the jars
  const roomRight = tankX(2) + 72 * unit + 70 * unit < bw - 30 * unit;
  const pumpRun = roomRight ? tankX(2) + 72 * unit + 30 * unit : tankX(0) - 72 * unit - 50 * unit;
  pair(pumpRun, (x) => roomRight
    ? [[x, panelEdge], [x, iry + 20 * unit + (x - pumpRun)], [irx + U + 6, iry + 20 * unit + (x - pumpRun)]]
    : [[x, panelEdge], [x, iry + 20 * unit + (x - pumpRun)], [irx - U - 6, iry + 20 * unit + (x - pumpRun)]]);
  const tanks = DRINKS.map(({ id }, i) => {
    const x = at(tankX(i), 0)[0];
    const y = at(0, tankY)[1];
    const [r, tall] = [58 * unit, 168];
    const tank = new THREE.Group();
    tank.position.set(x, y, F);
    bay.add(tank);
    const upright = (top: number, bottom: number, h: number, z: number, m: THREE.Material, openEnded = false) => {
      const c = add(tank, new THREE.CylinderGeometry(top, bottom, h, 56, 1, openEnded), m, 0, 0, z);
      c.rotation.x = Math.PI / 2;
      return c;
    };
    upright(r * 1.16, r * 1.2, 26, 13, steel);
    const juice = upright(r * 0.94, r * 0.94, tall - 50, 26 + (tall - 50) / 2, paint(liquid[id], 0.25));
    const surface = add(tank, new THREE.CircleGeometry(r * 0.94, 56), new THREE.MeshStandardMaterial({ map: surfaceArt(id), roughness: 0.4 }), 0, 0, tall - 22);
    const glass = upright(r, r, tall, 14 + tall / 2, new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.28, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false }), true);
    glass.castShadow = false;
    const lip = add(tank, new THREE.TorusGeometry(r, 6, 16, 64), steel, 0, 0, tall + 14);
    // The outer jars' spigots lean toward the pump, so their hoses only have a little way
    // to turn
    const lean = rad((i - 1) * 38);
    const spigot = add(tank, new THREE.CylinderGeometry(12 * unit, 12 * unit, 36 * unit, 24), steel, -Math.sin(lean) * r * 1.25, -Math.cos(lean) * r * 1.25, 24);
    spigot.rotation.z = -lean;
    spigot.castShadow = true;
    const bubbles = Array.from({ length: 10 }, (_, j) => {
      const b = add(tank, new THREE.SphereGeometry((3 + (j % 3)) * unit, 12, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 }), Math.cos(j * 2.4) * r * 0.2 * ((j % 4) + 1), Math.sin(j * 2.4) * r * 0.2 * ((j % 4) + 1), tall - 20);
      b.castShadow = false;
      return b;
    });
    // A drink seen through tubing is darker than the drink
    const hoseColor = new THREE.Color(liquid[id]).lerp(new THREE.Color(0x000000), id === "espresso" ? 0 : 0.35);
    const hoseMat = new THREE.MeshPhysicalMaterial({ color: hoseColor, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.08 });
    const mouth: [number, number] = [x - Math.sin(lean) * r * 1.45, y - Math.cos(lean) * r * 1.45];
    const pumpTop = uy + U * 1.15 - 4;
    // Each hose drops, turns at its own height and comes into its own inlet, so none touch
    const inlet = ux + (i - 1) * 40 * unit;
    // Down from the spigot, one long easy bend over to its inlet, and down into the pump
    const pipe = lazyHose(`drink-${id}`, mouth, [-Math.sin(lean), -Math.cos(lean)], [inlet, pumpTop], [F + 24, F + 30], 9 * unit, hoseMat);
    [juice, surface, glass, lip, pipe].forEach((o) => clickable(o, { kind: "drink", id }));
    return { id, bubbles, surface, tall };
  });

  // The owner's manual, left in the bay. Take it out and it opens the page about how
  // this site is made.
  // Landscape, with the accent band down the spine; the cover is its own leaf, so it can
  // peel back a little now and then and show the first page, which invites a click.
  const typeface = getComputedStyle(document.body).fontFamily;
  const printed = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
    const art = document.createElement("canvas");
    art.width = w;
    art.height = h;
    draw(art.getContext("2d")!);
    const map = new THREE.CanvasTexture(art);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    return new THREE.MeshStandardMaterial({ map, roughness: 0.6 });
  };
  const logoDots: [number, number, number][] = [[78, 78, 46], [68, 188, 36], [0, 132, 20], [188, 68, 36], [178, 178, 46], [256, 128, 20], [128, 0, 16], [128, 256, 16]];
  const drawLogo = (c: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) => {
    c.fillStyle = color;
    logoDots.forEach(([dx, dy, r]) => {
      c.beginPath();
      c.arc(x + (dx / 256) * size, y + (dy / 256) * size, (r / 256) * size, 0, 7);
      c.fill();
    });
  };
  const accent = l.color("--color-accent");
  const coverMat = printed(720, 500, (c) => {
    c.fillStyle = "#f4f4f2";
    c.fillRect(0, 0, 720, 500);
    c.fillStyle = accent;
    c.fillRect(0, 0, 44, 500);
    c.fillStyle = "#222";
    c.font = `700 78px ${typeface}`;
    c.fillText("Owner’s manual", 90, 170);
    c.font = `400 36px ${typeface}`;
    c.fillStyle = "#555";
    c.fillText("How this page is made", 92, 228);
    c.font = `700 32px ${typeface}`;
    c.fillStyle = accent;
    c.fillText("Open it  →", 92, 430);
    drawLogo(c, 560, 330, 110, accent);
  });
  const insideMat = printed(720, 500, (c) => {
    c.fillStyle = "#fbfbf9";
    c.fillRect(0, 0, 720, 500);
    c.fillStyle = "#222";
    c.font = `700 40px ${typeface}`;
    c.fillText("Contents", 70, 100);
    c.font = `400 28px ${typeface}`;
    c.fillStyle = "#555";
    ["1  The hood and its latch", "2  The arm: shafts, belt, gears", "3  Pens and the ink line", "4  Drinks and the pump", "5  The design system"].forEach((t, i) => c.fillText(t, 70, 170 + i * 56));
  });
  // As big as the strip right of the drink cables allows; on a narrow bay it goes in the
  // bottom corner.
  const BOOK_W = 210 * unit;
  const BOOK_H = 146 * unit;
  const stripLeft = roomRight ? pumpRun + 16 * unit + 26 * unit : 0;
  const stripW = bw - 40 * unit - stripLeft;
  const inStrip = roomRight && stripW > BOOK_W * 0.7;
  const bookScale = inStrip ? Math.min(1.35, stripW / (BOOK_W * 1.06)) : 0.75;
  const [bookX, bookY] = inStrip ? at(stripLeft + stripW / 2, mixTo(panelEdge, bh, 0.5)) : at(100 * unit + (BOOK_W * 0.75) / 2, bh - 90 * unit);
  const book = new THREE.Group();
  book.position.set(bookX, bookY, F + 4);
  book.scale.set(bookScale, bookScale, 1);
  book.rotation.z = rad(2);
  bay.add(book);
  // The pages, with the first one showing on top
  const pages = add(book, new THREE.BoxGeometry(BOOK_W, BOOK_H, 14), [white, white, white, white, insideMat, white] as unknown as THREE.Material, 0, 0, 7);
  // The cover hinges on the spine, its left edge
  const hinge = new THREE.Group();
  hinge.position.set(-BOOK_W / 2, 0, 15);
  book.add(hinge);
  const cover = add(hinge, new THREE.BoxGeometry(BOOK_W, BOOK_H, 2), [white, white, white, white, coverMat, white] as unknown as THREE.Material, BOOK_W / 2, 0, 1);
  // The page's own link over the book matches its size
  document.documentElement.style.setProperty("--hood-manual-w", `${Math.round(BOOK_W * bookScale)}px`);
  document.documentElement.style.setProperty("--hood-manual-h", `${Math.round(BOOK_H * bookScale)}px`);
  [pages, cover].forEach((o) => clickable(o, { kind: "manual", id: "" }));
  anchor("manual", bookX, bookY, F + 22);


  // The two sheets. Until each one's past edge-on you see the real page, so these only
  // cast its shadow.
  const hidden: { sheet: THREE.Group; flipped: boolean | null }[] = [];
  const sheet = (y: number) => {
    const g = new THREE.Group();
    g.position.set(0, y, 0);
    page.add(g);
    hidden.push({ sheet: g, flipped: null });
    return g;
  };
  const top = sheet(py(l.nav));
  const tall = l.foot - l.nav;
  const topShape = new THREE.Shape();
  topShape.moveTo(-l.width / 2, 0);
  topShape.lineTo(l.width / 2, 0);
  topShape.lineTo(l.width / 2, -tall);
  topShape.lineTo(-l.width / 2, -tall);
  topShape.holes.push(roundedRect(new THREE.Path(), cx - bw / 2 + l.lap, py(box.top + bh) - py(l.nav) + l.lap, bw - l.lap * 2, bh - l.lap * 2, box.radius - l.lap));
  add(top, new THREE.ExtrudeGeometry(topShape, { depth: 6, bevelEnabled: false, curveSegments: 20 }), paint(0xffffff, 0.8), 0, 0, 0);
  top.children.at(-1)!.userData.cap = true;
  top.children.at(-1)!.renderOrder = -1; // the mask has to be in the depth buffer before what it hides

  const lid = sheet(py(box.top));
  lid.position.x = cx;
  const gearHole = { x: at(erx, ery)[0], y: at(erx, ery)[1] - bh / 2, r: 106 * unit * G };
  // One clearance hole for each thing that reaches up through the hood: the gear on my
  // drawing arm, the cup's lift, and the gear on my other arm
  const servoHole = { x: at(cupX, cupY)[0], y: at(cupX, cupY)[1] - bh / 2, r: 40 * unit };
  const arm2Hole = { x: at(elx, ely)[0], y: at(elx, ely)[1] - bh / 2, r: 72 * unit * G };
  const holes = [gearHole, servoHole, arm2Hole];
  const skin = roundedRect(new THREE.Shape(), -bw / 2, -bh, bw, bh, box.radius);
  holes.forEach(({ x, y, r }) => skin.holes.push(circle(x, y, r)));
  // Clean white underneath, so it looks like the table itself opened
  const lidPaint = paint(0xffffff, 0.6, 0);
  // Its edge is drawn the whole way up, so the hood has its thickness from the moment
  // it lifts, not only once you can see under it
  const skinMesh = add(lid, new THREE.ExtrudeGeometry(skin, { depth: 14, bevelEnabled: false, curveSegments: 24 }), [lidPaint, paint(0xd4d6d9, 0.5)] as unknown as THREE.Material, 0, 0, -14);
  skinMesh.userData.edge = true;
  skinMesh.userData.cap = true;
  skinMesh.renderOrder = -1;
  // The pressed frame inside a hood: a border, two cross members and holes to save weight
  const frame = roundedRect(new THREE.Shape(), -bw / 2 + 26, -bh + 26, bw - 52, bh - 52, 24);
  const [fw, fh] = [bw - 52, bh - 52];
  // Just a stiffening rim around the edge. No holes for show: every hole has a job.
  frame.holes.push(roundedRect(new THREE.Path(), -fw / 2 + 40, -26 - fh + 40, fw - 80, fh - 80, 20));
  add(lid, new THREE.ExtrudeGeometry(frame, { depth: 16, bevelEnabled: true, bevelSize: 6, bevelThickness: 8, bevelSegments: 4, curveSegments: 20 }), paint(0xffffff, 0.5, 0), 0, 0, -34);
  holes.forEach(({ x, y, r }) => add(lid, new THREE.TorusGeometry(r + 4, 6, 16, 60), paint(0xd9d9d9, 0.6), x, y, -12));
  const cupLever = add(lid, new RoundedBoxGeometry(14 * unit, servoHole.r * 1.5, 8, 2, 4), orange, servoHole.x, servoHole.y, -20);
  cupLever.castShadow = false;
  // The gear on my arm, waiting in its hole for the motor's
  const armGear = add(lid, new THREE.ExtrudeGeometry(socketShape(18, 82 * unit * G, 12 * unit * G), { depth: 22, bevelEnabled: true, bevelSize: 2, bevelThickness: 2, curveSegments: 24 }), orange, gearHole.x, gearHole.y, -36);
  add(lid, new THREE.BoxGeometry(gearHole.r * 2.1, 12, 8), steel, gearHole.x, gearHole.y, -12);
  // and in its middle, the elbow shaft's socket, which turns the belt up my arm
  const elbowSocket = add(lid, new THREE.ExtrudeGeometry(socketShape(12, 36 * unit * G, 6 * unit * G), { depth: 14, bevelEnabled: true, bevelSize: 1.5, bevelThickness: 1.5, curveSegments: 24 }), steel, gearHole.x, gearHole.y, -30);
  // And the one on my other arm
  const arm2Gear = add(lid, new THREE.ExtrudeGeometry(socketShape(14, 52 * unit * G, 10 * unit * G), { depth: 18, bevelEnabled: true, bevelSize: 2, bevelThickness: 2, curveSegments: 24 }), orange, arm2Hole.x, arm2Hole.y, -32);
  add(lid, new THREE.BoxGeometry(arm2Hole.r * 2.1, 10, 8), steel, arm2Hole.x, arm2Hole.y, -12);
  const latch = add(lid, new THREE.TorusGeometry(26, 6, 12, 30), steel, 0, -bh + 60, -60);
  latch.rotation.y = Math.PI / 2;
  // The bottom of its front edge: labels it has passed over are covered (see hood.tsx)
  const edge = new THREE.Object3D();
  edge.position.set(0, -bh, -42);
  lid.add(edge);
  anchors["lid-edge"] = edge;
  clickable(lid.children[0], { kind: "lid", id: "" });
  clickable(lid.children[1], { kind: "lid", id: "" });

  // Gas struts. Each end turns on a pin through a clevis: one bracket riveted to the
  // bay's side wall, one on the hood's frame. The strut ends at its pin, short of the hood.
  const STRUT = { x: bw / 2 - 34, foot: -bh * 0.36, footZ: -60, head: -bh * 0.3, headZ: -58 };
  const pinAlongX = (parent: THREE.Object3D, x: number, y: number, z: number, r: number, len: number, material: THREE.Material) => {
    const m = add(parent, new THREE.CylinderGeometry(r, r, len, 20), material, x, y, z);
    m.rotation.z = Math.PI / 2;
    return m;
  };
  const rivet = (parent: THREE.Object3D, x: number, y: number, z: number, r = 6) => {
    const d = add(parent, new THREE.SphereGeometry(r, 18, 10), steel, x, y, z);
    d.scale.x = 0.45;
    return d;
  };
  // Two cheeks either side of the strut's eye, a base joining them, and the pin through
  // all three with a rivet head on each end
  const clevis = (parent: THREE.Object3D, x: number, y: number, z: number, back: number) => {
    add(parent, new RoundedBoxGeometry(26, 24, 4, 2, 1), steel, x, y, z + back * 14);
    [-1, 1].forEach((k) => add(parent, new RoundedBoxGeometry(4, 20, 22, 2, 1.5), steel, x + k * 9, y, z + back * 4));
    pinAlongX(parent, x, y, z, 3, 26, steel);
    [-1, 1].forEach((k) => rivet(parent, x + k * 13, y, z));
  };
  const feet = new THREE.Group();
  page.add(feet);
  const struts = [-1, 1].map((side) => {
    const x = cx + side * STRUT.x;
    // At the foot, an angle bracket riveted to the side wall
    const footY = py(box.top) + STRUT.foot;
    clevis(feet, x, footY, STRUT.footZ, -1);
    add(feet, new RoundedBoxGeometry(34, 22, 5, 2, 1.5), steel, x + side * 20, footY, STRUT.footZ - 12);
    add(feet, new RoundedBoxGeometry(4, 34, 36, 2, 1.5), steel, cx + side * (bw / 2 - 3), footY, STRUT.footZ - 6);
    [-1, 1].forEach((k) => rivet(feet, cx + side * (bw / 2 - 5), footY + k * 10, STRUT.footZ - 6, 4));
    // At the head, a clevis screwed to the frame on the hood's underside
    clevis(lid, side * STRUT.x, STRUT.head, STRUT.headZ, 1);
    const g = new THREE.Group();
    page.add(g);
    const barrel = add(g, new THREE.CylinderGeometry(11, 11, 1, 24), dark);
    const piston = add(g, new THREE.CylinderGeometry(5, 5, 1, 20), steel);
    const eyes = [0, 1].map(() => pinAlongX(g, 0, 0, 0, 8, 12, dark));
    return { side, barrel, piston, eyes };
  });
  const stretch = (m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => {
    m.position.copy(a).lerp(b, 0.5);
    m.scale.y = a.distanceTo(b);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  };

  // Until a sheet is past edge-on, the page's own flat sheet is what you see, so this
  // one's faces draw nothing. But they still fill the depth buffer: they hide whatever
  // of the hood's thickness (its edge, frame, latch, gears) the flat sheet would be in
  // front of, and the rest is drawn. So the thickness comes into view bit by bit as it
  // lifts, and handing over to the 3D sheet past edge-on doesn't jump. (It used to hide
  // all of it, and the frame's 60 px or so appeared in one frame.)
  const show = (i: number, flipped: boolean) => {
    const h = hidden[i];
    if (h.flipped === flipped) return;
    h.flipped = flipped;
    h.sheet.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      o.userData.seen ??= o.material;
      const seen = o.userData.seen;
      o.material = flipped || !o.userData.cap ? seen : [mask, Array.isArray(seen) ? seen[1] : seen];
    });
  };
  const mask = new THREE.MeshBasicMaterial({ colorWrite: false });

  // Pointer
  const ray = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  const under = (e: MouseEvent) => {
    const r = canvas.getBoundingClientRect();
    mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    ray.setFromCamera(mouse, camera);
    return ray.intersectObjects(hit, false)[0]?.object.userData.pick as BayPick | undefined;
  };
  let spinning: { last: number } | null = null;
  let pushed = 0;
  const around = (e: PointerEvent) => {
    const v = motor.getWorldPosition(new THREE.Vector3()).project(camera);
    const r = canvas.getBoundingClientRect();
    return Math.atan2(-(e.clientY - r.top - ((1 - v.y) / 2) * r.height), e.clientX - r.left - ((v.x + 1) / 2) * r.width);
  };
  const down = (e: PointerEvent) => {
    const p = under(e);
    if (p?.kind === "gear") {
      spinning = { last: around(e) };
      canvas.setPointerCapture(e.pointerId);
    } else if (p) onPick(p);
  };
  const move = (e: PointerEvent) => {
    if (!spinning) {
      const p = under(e);
      canvas.style.cursor = p ? (p.kind === "gear" ? "grab" : "pointer") : "";
      return;
    }
    canvas.style.cursor = "grabbing";
    const a = around(e);
    const d = Math.atan2(Math.sin(a - spinning.last), Math.cos(a - spinning.last));
    spinning.last = a;
    pushed = Math.max(-0.7, Math.min(0.7, pushed + d));
  };
  const up = () => { spinning = null; };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);

  const state = { turn: 0, knob: 0 };
  const kick = { at: -100, asked: false }; // when the servo was last pressed
  const ink = { now: "", from: "", since: -10, waste: 0 };
  const drink = { now: "", from: "", since: -10 };
  // Change what I'm drawing and the drawing motor stops, turns back to its start and
  // waits there until the hood shuts
  const reset = { pick: "", parked: false };
  const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
  const chosen = { pick: "surprise", pen: "pencil", drink: "espresso" };
  const lit = new THREE.Color(l.color("--color-accent"));
  let then = 0;

  return {
    choose(next: typeof chosen) {
      Object.assign(chosen, next);
    },
    turn: () => state.turn,
    sip() {
      kick.asked = true;
    },
    // Is there something here to press?
    over: (e: MouseEvent) => !!under(e),
    where() {
      const r: Record<string, { x: number; y: number }> = {};
      Object.entries(anchors).forEach(([id, o]) => {
        const v = o.getWorldPosition(new THREE.Vector3()).project(camera);
        r[id] = { x: ((v.x + 1) / 2) * l.width, y: ((1 - v.y) / 2) * l.height };
      });
      return r;
    },
    render(p: BayPose, seconds: number) {
      const dt = then ? Math.min(0.05, seconds - then) : 0;
      then = seconds;
      page.position.y = -p.camera;
      top.rotation.x = -rad(p.white);
      lid.rotation.x = -rad(p.gray);
      const shut = p.gray <= 0;
      bay.visible = lid.visible = floorShadow.visible = !shut;
      wholeShadow.visible = shut;
      (wholeShadow.material as THREE.ShadowMaterial).opacity = 0.26 * clamp01((88 - p.white) / 45);
      top.traverse((o) => { o.castShadow = shut; });
      show(0, p.whiteFlipped);
      show(1, p.grayFlipped);
      feet.visible = bay.visible;
      struts.forEach(({ side, barrel, piston, eyes }) => {
        const x = cx + side * STRUT.x;
        const foot = new THREE.Vector3(x, py(box.top) + STRUT.foot, STRUT.footZ);
        // The head's pin rides on the hood, so it turns with it
        const [c, sn] = [Math.cos(rad(p.gray)), Math.sin(rad(p.gray))];
        const head = new THREE.Vector3(x, py(box.top) + STRUT.head * c + STRUT.headZ * sn, -STRUT.head * sn + STRUT.headZ * c);
        const halfway = foot.clone().lerp(head, 0.58);
        stretch(barrel, foot, halfway);
        stretch(piston, halfway.clone().lerp(foot, 0.1), head);
        eyes[0].position.copy(foot);
        eyes[1].position.copy(head);
        barrel.visible = piston.visible = p.gray > 12;
        eyes.forEach((e) => (e.visible = p.gray > 12));
      });

      // Back and forth, the way a hand draws: short strokes with a longer one now and then.
      // Grab it and it follows you, then springs back.
      if (!spinning) pushed *= Math.exp(-dt * 5);
      if (shut) reset.parked = false;
      if (reset.pick && chosen.pick !== reset.pick) reset.parked = true;
      reset.pick = chosen.pick;
      const drawing = (Math.sin(seconds * 5.2) * 0.16 + Math.sin(seconds * 1.7) * 0.14) * (spinning ? 0.2 : 1) + pushed;
      // As the hood comes down the motor eases to its home angle, so the socket on the lid
      // (which can't turn by itself) meets it tooth to tooth
      const meeting = clamp01(p.gray / 18);
      state.turn = reset.parked ? state.turn * Math.exp(-dt * 4) + pushed : drawing * meeting;
      // The gears show my arm's real angles. The shoulder motor turns the upper arm. The
      // elbow shaft runs up the middle of the shoulder's and drives a 1:1 belt along the
      // upper arm, so it has to turn by the shoulder's angle plus the elbow's: that is,
      // the forearm's own angle on the page. Pushing the motor round moves my forearm.
      const toBay = (degrees: number) => -rad(degrees) * meeting;
      const shoulderTurn = toBay(engine.shoulder);
      const elbowTurn = toBay(engine.fore);
      gear.rotation.z = shoulderTurn;
      armGear.rotation.z = shut ? shoulderTurn : 0; // only driven once it's meshed
      const slot = PICKS.findIndex((x) => x.id === chosen.pick) - 2;
      state.knob += (slot - state.knob) * (1 - Math.exp(-dt * 14));
      knob.rotation.z = rad(-state.knob * spread);
      const settle = 1 - Math.exp(-dt * 10);
      // Ink: the chosen line fills with its ink and its button stays in, lit. Switching
      // flushes first: the old ink drains to the waste jar, then the new one rises up the
      // middle of the motor.
      if (chosen.pen !== ink.now) {
        ink.from = ink.now;
        ink.now = chosen.pen;
        ink.since = seconds;
      }
      const since = seconds - ink.since;
      const flushing = since < 0.7 && ink.from !== "";
      const rise = flushing ? 0 : clamp01((since - (ink.from ? 0.7 : 0)) / 0.8);
      inks.forEach(({ id, color, lineMat, cap, lamp, z }) => {
        const on = id === chosen.pen;
        lineMat.color.lerp(on && !flushing ? color : empty, settle * 0.6);
        cap.position.z += (z - (on ? 6 : 0) - cap.position.z) * settle;
        (lamp.material as THREE.MeshStandardMaterial).emissive.copy(lit).multiplyScalar(on ? 0.9 : 0);
      });
      const nowInk = inks.find((i) => i.id === chosen.pen)?.color ?? empty;
      const coreMat = inkCore.material as THREE.MeshPhysicalMaterial;
      coreMat.color.lerp(flushing ? new THREE.Color(0x9aa0a6) : nowInk, settle);
      inkCore.scale.y = flushing ? Math.max(0.05, 1 - since / 0.7) : Math.max(0.05, rise);
      flushMat.color.lerp(flushing ? new THREE.Color(0x6b7078) : empty, settle);
      if (flushing) ink.waste = Math.min(1, ink.waste + dt * 0.04);
      waste.scale.y = 1 + ink.waste * 40;
      waste.position.z = F + 2 + ink.waste * 20;
      // Every few seconds the cover lifts off the pages a little and settles back
      const beat = (seconds % 3.6) / 3.6;
      const smooth = (x: number) => x * x * (3 - 2 * x);
      const lift = beat < 0.22 ? smooth(beat / 0.22) : beat < 0.45 ? 1 : beat < 0.62 ? 1 - smooth((beat - 0.45) / 0.17) : 0;
      hinge.rotation.y = -rad(4 + 50 * lift) * clamp01(p.gray / 40);
      gear2.rotation.z = toBay(engine.left);
      elbowDrive.rotation.z = elbowTurn; // the inner shaft, its gear and the shoulder's pulley
      elbowPulley.rotation.z = elbowTurn;
      elbowSocket.rotation.z = shut ? elbowTurn : 0;
      arm2Gear.rotation.z = shut ? gear2.rotation.z : 0;
      const tap = DRINKS.findIndex((d) => d.id === chosen.drink) - 1;
      valve.rotation.z += (-tap * rad(TAP) - valve.rotation.z) * settle;
      if (kick.asked) [kick.at, kick.asked] = [seconds, false];
      const k = seconds - kick.at;
      horn.rotation.z = k < 1.6 ? Math.sin((Math.PI * k) / 1.6) * 0.9 : 0;
      tanks.forEach(({ id, bubbles, surface, tall }) => {
        const on = id === chosen.drink;
        if (on) surface.rotation.z += dt * 0.5; // being drawn down
        bubbles.forEach((b, j) => {
          const u = (seconds * (0.5 + (j % 4) * 0.14) + j * 0.37) % 1;
          b.visible = on;
          b.scale.setScalar(Math.sin(u * Math.PI));
          b.position.z = tall - 22;
        });
      });
      // A new drink: the pump empties what it had, then the new one comes up, ready
      if (chosen.drink !== drink.now) {
        drink.from = drink.now;
        drink.now = chosen.drink;
        drink.since = seconds;
      }
      const dSince = seconds - drink.since;
      const draining = drink.from !== "" && dSince < 0.6;
      const filled = draining ? Math.max(0.05, 1 - dSince / 0.6) : clamp01((dSince - (drink.from ? 0.6 : 0)) / 0.7);
      const levelMat = level.material as THREE.MeshStandardMaterial;
      if (!draining) levelMat.color.lerp(new THREE.Color(liquid[chosen.drink]), settle);
      level.scale.set(Math.max(0.05, filled), 1, Math.max(0.05, filled));
      renderer.render(scene, camera);
    },
    // Gets the graphics card ready without holding up the page: the browser compiles the
    // shaders in the background.
    warm() {
      return renderer.compileAsync(scene, camera);
    },
    dispose() {
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      scene.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); });
      pmrem.dispose();
      renderer.dispose();
    },
  };
}

function mixTo(a: number, b: number, u: number) {
  return a + (b - a) * u;
}
