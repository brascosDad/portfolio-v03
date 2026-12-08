import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { DRINKS, PENS, PICKS } from "./engine";

// The engine bay, in 3D. One unit is one pixel and the camera sits exactly where CSS
// puts it, so the real page and this scene line up. Loaded the first time someone
// reaches for the handle.

export interface BayLayout {
  width: number; // the viewport
  height: number;
  nav: number; // where the white sheet hinges
  foot: number; // and where it ends
  box: { left: number; top: number; width: number; height: number; radius: number };
  elbow: number; // across the box, in pixels: my drawing arm, then the iris
  iris: number;
  lens: number;
  color: (token: string) => string;
}

export interface BayPose {
  white: number; // degrees open
  gray: number;
  camera: number;
  whiteFlipped: boolean; // past edge-on, so the page's own sheet has handed over to this one
  grayFlipped: boolean;
}

export type BayPick = { kind: "drink" | "pen" | "pick" | "gear" | "lid"; id: string };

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

function gearShape(teeth: number, radius: number, bore: number) {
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
  for (let i = 0; i < 5; i++) {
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
  const wholeShadow = new THREE.Mesh(new THREE.PlaneGeometry(l.width * 2, l.height * 3), floorShadow.material);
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
  const washerPlate = (x: number, y: number, w: number, h: number) => {
    add(bay, new RoundedBoxGeometry(w, h, 14, 3, 6), paint(0x3b3e42, 0.6, 0.35), x, y, -DEPTH + 7);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => bolt(x + sx * (w / 2 - 16), y + sy * (h / 2 - 16), -DEPTH + 18));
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

  // Motor and gearhead
  const [mx, my] = at(l.elbow, bh * 0.66);
  const M = 118 * unit;
  washerPlate(mx, my, M * 2.24, M * 2.24);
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
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => bolt(sx * M * 0.76, sy * M * 0.76, -DEPTH + 138, 10 * unit, motor));
  disc(15 * unit, 90, -DEPTH + 180, steel); // shaft
  const gear = new THREE.Group();
  gear.position.z = -DEPTH + 165;
  motor.add(gear);
  const gearBody = add(gear, new THREE.ExtrudeGeometry(gearShape(18, 82 * unit, 15 * unit), { depth: 26, bevelEnabled: true, bevelSize: 2, bevelThickness: 2, bevelSegments: 2 }), orange);
  disc(30 * unit, 44, 14, steel, gear);
  clickable(gearBody, { kind: "gear", id: "" });
  anchor("motor", 0, -M * 1.5, -DEPTH + 60, motor);
  // Wires to the wall
  [[0xb3261e, 10], [0x111111, -10], [0xe8e8e8, 30]].forEach(([c, o]) =>
    tube([[mx - M * 0.9, my + o, -DEPTH + 70], [mx - M * 1.35, my + o * 1.5, -DEPTH + 60], [-bw / 2 + 60, my + 46 + o, -DEPTH + 50], [-bw / 2 - 4, my + 40 + o, -DEPTH + 60]], 5, paint(c, 0.6)));

  // Reservoirs, pump and the tube that fills my cup
  const liquid: Record<string, number> = { espresso: 0x2a150a, matcha: 0x7fa32b, beer: 0xe39a12 };
  const [ux, uy] = at(l.iris, bh * 0.72);
  const U = 82 * unit;
  washerPlate(ux, uy, U * 2.6, U * 2.9);
  add(bay, new RoundedBoxGeometry(U * 2, U * 2.3, 120, 5, 16), white, ux, uy, -DEPTH + 74);
  add(bay, new RoundedBoxGeometry(U * 2.02, 16, 122, 3, 6), orange, ux, uy - U * 0.82, -DEPTH + 74);
  const collar = add(bay, new THREE.TorusGeometry(44 * unit, 10, 18, 48), steel, ux, uy, -DEPTH + 138);
  collar.castShadow = false;
  // The pipe that comes up through the iris, seen from above: a gooseneck, its rings, and
  // the drink down the middle
  const pipeTop = -28;
  for (let z = -DEPTH + 136; z < pipeTop; z += 9) {
    const ringOf = add(bay, new THREE.CylinderGeometry(25 * unit, 25 * unit, 6.5, 40, 1), steel, ux, uy, z);
    ringOf.rotation.x = Math.PI / 2;
  }
  const nozzle = add(bay, new THREE.TorusGeometry(24 * unit, 7 * unit, 18, 48), paint(0x55585c, 0.3, 0.9), ux, uy, pipeTop);
  nozzle.castShadow = false;
  const level = add(bay, new THREE.CylinderGeometry(18 * unit, 18 * unit, 4, 40), paint(liquid.espresso, 0.15), ux, uy, pipeTop + 3);
  level.rotation.x = Math.PI / 2;
  anchor("pump", ux, uy - U * 1.75, -DEPTH + 20);
  // Three jars standing on the floor, so from above you look down into them
  const tankAt = Math.min(ux, bw / 2 - 560 * unit);
  const surfaceArt = (id: string) => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const x = c.getContext("2d")!;
    const tone: Record<string, string[]> = { espresso: ["#3b1f10", "#8a5427", "#c08a4e"], matcha: ["#8aa83a", "#a3bd57", "#c3d58b"], beer: ["#f3e6c4", "#fdf6e3", "#ffffff"] };
    const [mid, edge, froth] = tone[id];
    const g = x.createRadialGradient(128, 128, 10, 128, 128, 128);
    g.addColorStop(0, mid);
    g.addColorStop(0.72, mid);
    g.addColorStop(0.95, edge);
    x.fillStyle = g;
    x.fillRect(0, 0, 256, 256);
    x.fillStyle = froth;
    for (let i = 0; i < 260; i++) {
      const a = i * 2.39996;
      const d = id === "beer" ? Math.sqrt(i / 260) * 124 : 92 + ((i * 53) % 34);
      x.globalAlpha = 0.15 + ((i * 37) % 50) / 100;
      x.beginPath();
      x.arc(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 1.5 + ((i * 29) % 40) / 10, 0, 7);
      x.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const tanks = DRINKS.map(({ id }, i) => {
    const x = tankAt + (i - 1) * 176 * unit;
    const y = at(0, bh * 0.27)[1];
    const [r, tall] = [66 * unit, 168];
    const tank = new THREE.Group();
    tank.position.set(x, y, -DEPTH);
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
    const lamp = add(tank, new THREE.SphereGeometry(10 * unit, 24, 16), new THREE.MeshStandardMaterial({ color: 0x444444, roughness: 0.3 }), 0, -r * 1.02, 34);
    // Valve and hose at the foot
    const spigot = add(tank, new THREE.CylinderGeometry(14 * unit, 14 * unit, 44 * unit, 24), steel, 0, -r * 1.3, 30);
    spigot.castShadow = true;
    const bubbles = Array.from({ length: 10 }, (_, j) => {
      const b = add(tank, new THREE.SphereGeometry((3 + (j % 3)) * unit, 12, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 }), Math.cos(j * 2.4) * r * 0.2 * ((j % 4) + 1), Math.sin(j * 2.4) * r * 0.2 * ((j % 4) + 1), tall - 20);
      b.castShadow = false;
      return b;
    });
    const hose = new THREE.MeshPhysicalMaterial({ color: 0xdddddd, roughness: 0.2, transparent: true, opacity: 0.5, clearcoat: 1 });
    const mouth = y - r * 1.55;
    const inlet: [number, number, number] = [ux + (i - 1) * 40 * unit, uy + U * 1.1, -DEPTH + 60];
    const pipe = tube([[x, mouth, -DEPTH + 30], [x, mouth - 50 * unit, -DEPTH + 30], [mixTo(x, inlet[0], 0.75), inlet[1] + 70 * unit, -DEPTH + 46], [inlet[0], inlet[1] + 24 * unit, -DEPTH + 60], inlet], 11 * unit, hose);
    [juice, surface, glass, lip, pipe].forEach((o) => clickable(o, { kind: "drink", id }));
    anchor(`drink-${id}`, 0, r * 1.72, 60, tank);
    return { id, lamp, hose, bubbles, surface, tall };
  });

  // Pens in a rack on the right wall
  const inkOf = (id: string) => l.color(id === "marker" ? "--color-accent" : `--ink-${id}`);
  const [, rackTop] = at(0, bh * 0.14);
  const rackX = bw / 2 - 46;
  const gap = 86 * unit;
  add(bay, new RoundedBoxGeometry(78, gap * 4 + 24, 110, 4, 10), dark, rackX, rackTop - gap * 1.5, -DEPTH + 60);
  const pens = PENS.map(({ id }, i) => {
    const pen = new THREE.Group();
    const y = rackTop - i * gap;
    pen.position.set(rackX - 20, y, -DEPTH + 118);
    bay.add(pen);
    const ink = paint(inkOf(id), 0.4);
    const rod = (r1: number, r2: number, from: number, to: number, material: THREE.Material, sides = 32) => {
      const g = new THREE.CylinderGeometry(r1 * unit, r2 * unit, (to - from) * unit, sides);
      const m = add(pen, g, material, -((from + to) / 2) * unit, 0, 0);
      m.rotation.z = Math.PI / 2;
      clickable(m, { kind: "pen", id });
    };
    if (id === "marker") {
      rod(17, 17, -20, 120, white);
      rod(17.4, 17.4, -20, 60, ink);
      rod(9, 16, 120, 142, white);
      rod(7, 8, 142, 164, ink);
    } else if (id === "ballpoint") {
      rod(11, 11, -20, 128, new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, roughness: 0.1, clearcoat: 1, flatShading: true }), 6);
      rod(4, 4, -20, 128, ink);
      rod(4, 10, 128, 152, ink);
      rod(1.5, 3, 152, 164, steel);
    } else if (id === "pencil") {
      rod(12, 12, -20, 120, new THREE.MeshStandardMaterial({ color: 0xf0b323, roughness: 0.45, flatShading: true }), 6);
      rod(4, 12, 120, 150, paint(l.color("--ink-wood"), 0.8));
      rod(0.6, 4, 150, 164, dark);
    } else {
      rod(20, 20, -20, 96, ink);
      rod(13, 19, 96, 128, dark);
      rod(6, 10, 128, 158, ink, 4);
    }
    anchor(`pen-${id}`, -78 * unit, -36 * unit, 0, pen);
    return { id, pen, x: pen.position.x };
  });

  // The drawing selector
  const [kx, ky] = [mixTo(mx, ux, 0.53), at(0, bh * 0.74)[1]];
  washerPlate(kx, ky, 160 * unit, 160 * unit);
  const knob = new THREE.Group();
  knob.position.set(kx, ky, -DEPTH + 14);
  bay.add(knob);
  const K = 50 * unit;
  const grip = new THREE.Shape();
  for (let i = 0; i <= 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    const r = K + Math.cos(a * 30) * 2.4 * unit;
    if (i) grip.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else grip.moveTo(r, 0);
  }
  const grips = add(knob, new THREE.ExtrudeGeometry(grip, { depth: 62, bevelEnabled: true, bevelSize: 4, bevelThickness: 5, bevelSegments: 3 }), paint(0x202225, 0.5, 0.4));
  const cap = disc(K * 0.8, 6, 70, paint(0xb9bdc2, 0.32, 0.95), knob);
  add(knob, new RoundedBoxGeometry(8 * unit, K * 0.62, 6, 2, 3), orange, 0, K * 0.42, 75);
  [grips, cap].forEach((o) => clickable(o, { kind: "pick", id: "" }));
  const spread = 52;
  PICKS.forEach(({ id }, i) => {
    const a = rad(90 - (i - 2) * spread);
    anchor(`pick-${id}`, kx + Math.cos(a) * 138 * unit, ky + Math.sin(a) * 128 * unit, -DEPTH + 14);
  });

  // Maker's plate
  const plateArt = document.createElement("canvas");
  plateArt.width = 640;
  plateArt.height = 300;
  const ctx = plateArt.getContext("2d")!;
  ctx.fillStyle = "#c9ccd0";
  ctx.fillRect(0, 0, 640, 300);
  ctx.strokeStyle = ctx.fillStyle = "#222";
  ctx.lineWidth = 5;
  ctx.strokeRect(20, 20, 600, 260);
  const face = getComputedStyle(document.body).fontFamily;
  ctx.font = `700 62px ${face}`;
  ctx.fillText("Ernest Leeson", 52, 112);
  ctx.font = `400 34px ${face}`;
  ctx.fillText("Mechanical engineering, then UX.", 52, 176);
  ctx.fillText("Designed and built in Atlanta.", 52, 226);
  const map = new THREE.CanvasTexture(plateArt);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const [nx, ny] = at(Math.max(190, l.elbow), bh * 0.23);
  const plate = add(bay, new THREE.BoxGeometry(270 * unit, 126 * unit, 4), [steel, steel, steel, steel, new THREE.MeshStandardMaterial({ map, roughness: 0.4, metalness: 0.5 }), steel] as unknown as THREE.Material, nx, ny, -DEPTH + 14);
  plate.castShadow = false;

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
  topShape.holes.push(roundedRect(new THREE.Path(), cx - bw / 2, py(box.top + bh) - py(l.nav), bw, bh, box.radius));
  add(top, new THREE.ExtrudeGeometry(topShape, { depth: 6, bevelEnabled: false, curveSegments: 20 }), paint(0xffffff, 0.8), 0, 0, 0);

  const lid = sheet(py(box.top));
  lid.position.x = cx;
  const gearHole = { x: mx, y: my - bh / 2, r: 104 * unit };
  const tubeHole = { x: ux, y: uy - bh / 2, r: 60 * unit };
  const skin = roundedRect(new THREE.Shape(), -bw / 2, -bh, bw, bh, box.radius);
  skin.holes.push(circle(gearHole.x, gearHole.y, gearHole.r), circle(tubeHole.x, tubeHole.y, tubeHole.r));
  const lidPaint = paint(0xe6e6e4, 0.55, 0.05);
  add(lid, new THREE.ExtrudeGeometry(skin, { depth: 10, bevelEnabled: false, curveSegments: 24 }), lidPaint, 0, 0, -10);
  // The pressed frame inside a hood: a border, two cross members and holes to save weight
  const frame = roundedRect(new THREE.Shape(), -bw / 2 + 26, -bh + 26, bw - 52, bh - 52, 24);
  const [fw, fh] = [bw - 52, bh - 52];
  const windows: [number, number, number, number][] = [[0.03, 0.06, 0.28, 0.36], [0.36, 0.06, 0.28, 0.36], [0.69, 0.06, 0.28, 0.36]];
  windows.forEach(([x, y, w, h]) => frame.holes.push(roundedRect(new THREE.Path(), -fw / 2 + x * fw, -26 - (y + h) * fh, w * fw, h * fh, 40 * unit)));
  frame.holes.push(circle(gearHole.x, gearHole.y, gearHole.r), circle(tubeHole.x, tubeHole.y, tubeHole.r));
  add(lid, new THREE.ExtrudeGeometry(frame, { depth: 16, bevelEnabled: true, bevelSize: 6, bevelThickness: 8, bevelSegments: 4, curveSegments: 20 }), paint(0xffffff, 0.5, 0), 0, 0, -34);
  [gearHole, tubeHole].forEach(({ x, y, r }) => add(lid, new THREE.TorusGeometry(r + 4, 8, 16, 60), rubber, x, y, -42));
  // The iris the pipe comes up through
  for (let k = 0; k < 8; k++) {
    const blade = new THREE.Shape();
    const R = tubeHole.r;
    blade.moveTo(R * 0.34, -R * 0.14);
    blade.lineTo(R, -R * 0.5);
    blade.absarc(0, 0, R * 1.12, -0.46, 0.5, false);
    blade.closePath();
    const b = add(lid, new THREE.ExtrudeGeometry(blade, { depth: 2, bevelEnabled: false }), paint(0x6b6f75, 0.35, 0.8), tubeHole.x, tubeHole.y, -22 - k * 1.2);
    b.rotation.z = (k / 8) * Math.PI * 2;
  }
  // The gear on my arm, waiting in its hole for the motor's
  const armGear = add(lid, new THREE.ExtrudeGeometry(gearShape(18, 66 * unit, 12 * unit), { depth: 14, bevelEnabled: true, bevelSize: 2, bevelThickness: 2 }), orange, gearHole.x, gearHole.y, -30);
  add(lid, new THREE.BoxGeometry(gearHole.r * 2.1, 12, 8), steel, gearHole.x, gearHole.y, -12);
  const latch = add(lid, new THREE.TorusGeometry(26, 6, 12, 30), steel, 0, -bh + 60, -60);
  latch.rotation.y = Math.PI / 2;
  clickable(lid.children[0], { kind: "lid", id: "" });
  clickable(lid.children[1], { kind: "lid", id: "" });

  // Gas struts
  const struts = [-1, 1].map((side) => {
    const g = new THREE.Group();
    page.add(g);
    const barrel = add(g, new THREE.CylinderGeometry(11, 11, 1, 24), dark);
    const piston = add(g, new THREE.CylinderGeometry(6, 6, 1, 20), steel);
    return { side, barrel, piston };
  });
  const stretch = (m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => {
    m.position.copy(a).lerp(b, 0.5);
    m.scale.y = a.distanceTo(b);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  };

  const show = (i: number, flipped: boolean) => {
    const h = hidden[i];
    if (h.flipped === flipped) return;
    h.flipped = flipped;
    h.sheet.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      o.userData.seen ??= o.material;
      o.material = flipped ? o.userData.seen : ghost;
    });
  };
  const ghost = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });

  // Pointer
  const ray = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  const under = (e: PointerEvent) => {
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
  const chosen = { pick: "surprise", pen: "marker", drink: "espresso" };
  const lit = new THREE.Color(l.color("--color-accent"));
  let then = 0;

  return {
    choose(next: typeof chosen) {
      Object.assign(chosen, next);
    },
    turn: () => state.turn,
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
      show(0, p.whiteFlipped);
      show(1, p.grayFlipped);
      struts.forEach(({ side, barrel, piston }) => {
        const foot = new THREE.Vector3(cx + side * (bw / 2 - 34), py(box.top) - bh * 0.36, -60);
        const reach = bh * 0.3;
        const head = new THREE.Vector3(cx + side * (bw / 2 - 34), py(box.top) - reach * Math.cos(rad(p.gray)), reach * Math.sin(rad(p.gray)) - 14);
        const halfway = foot.clone().lerp(head, 0.58);
        stretch(barrel, foot, halfway);
        stretch(piston, foot, head);
        barrel.visible = piston.visible = p.gray > 12;
      });

      // Back and forth, the way a hand draws: short strokes with a longer one now and then.
      // Grab it and it follows you, then springs back.
      if (!spinning) pushed *= Math.exp(-dt * 5);
      state.turn = (Math.sin(seconds * 5.2) * 0.16 + Math.sin(seconds * 1.7) * 0.14) * (spinning ? 0.2 : 1) + pushed;
      gear.rotation.z = state.turn;
      armGear.rotation.z = -state.turn;
      const slot = PICKS.findIndex((x) => x.id === chosen.pick) - 2;
      state.knob += (slot - state.knob) * (1 - Math.exp(-dt * 14));
      knob.rotation.z = rad(-state.knob * spread);
      pens.forEach(({ id, pen, x }) => {
        pen.position.x += (x - (id === chosen.pen ? 46 * unit : 0) - pen.position.x) * (1 - Math.exp(-dt * 10));
      });
      tanks.forEach(({ id, lamp, hose, bubbles, surface, tall }) => {
        const on = id === chosen.drink;
        const m = lamp.material as THREE.MeshStandardMaterial;
        m.color.lerp(on ? lit : new THREE.Color(0x444444), 0.15);
        m.emissive.copy(lit).multiplyScalar(on ? 0.7 : 0);
        hose.color.lerp(new THREE.Color(on ? liquid[id] : 0xdddddd), 0.08);
        hose.opacity += ((on ? 1 : 0.4) - hose.opacity) * 0.08;
        if (on) surface.rotation.z += dt * 0.5; // being drawn down
        bubbles.forEach((b, j) => {
          const u = (seconds * (0.5 + (j % 4) * 0.14) + j * 0.37) % 1;
          b.visible = on;
          b.scale.setScalar(Math.sin(u * Math.PI));
          b.position.z = tall - 22;
        });
      });
      (level.material as THREE.MeshStandardMaterial).color.lerp(new THREE.Color(liquid[chosen.drink]), 0.08);
      renderer.render(scene, camera);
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
