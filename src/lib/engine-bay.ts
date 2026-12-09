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

export type BayPick = { kind: "drink" | "pen" | "pick" | "gear" | "lid" | "manual"; id: string };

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
  const [mx, my] = at(l.elbow, bh * 0.56);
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
  const [ux, uy] = at(l.iris, bh * 0.64);
  const U = 82 * unit;
  const F = -DEPTH; // the floor
  washerPlate(ux, uy, U * 2.6, U * 2.9);
  add(bay, new RoundedBoxGeometry(U * 2, U * 2.3, 120, 5, 16), white, ux, uy, F + 74);
  add(bay, new RoundedBoxGeometry(U * 2.02, 16, 122, 3, 6), orange, ux, uy - U * 0.82, F + 74);
  const collar = add(bay, new THREE.TorusGeometry(44 * unit, 10, 18, 48), steel, ux, uy, F + 138);
  collar.castShadow = false;
  // The gooseneck that comes up through the iris, seen from straight above: its rings
  // stacked, the nozzle, and the drink down the middle
  const pipeTop = -28;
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
    // A clip partway along the longest run
    let best = 0;
    for (let i = 1; i < pts.length; i++) if (Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) > Math.hypot(pts[best + 1][0] - pts[best][0], pts[best + 1][1] - pts[best][1])) best = i - 1;
    const [c0, c1] = [pts[best], pts[best + 1]];
    const clip = add(bay, new RoundedBoxGeometry(c0[0] === c1[0] ? 24 : 10, c0[0] === c1[0] ? 10 : 24, 12, 2, 3), steel, (c0[0] + c1[0]) / 2, (c0[1] + c1[1]) / 2, z + 2);
    clip.castShadow = false;
  };
  const RED = 0xb3261e, BLACK = 0x161616, GRAY_WIRE = 0x8d9196;

  // Modules clip onto one DIN rail along the bottom. The rail's screwed down; they aren't.
  const railY = bh * 0.79;
  const [, ry] = at(0, railY);
  add(bay, new RoundedBoxGeometry(bw - 150, 34 * unit, 8, 2, 2), steel, 0, ry, F + 6);
  [-1, 0, 1].forEach((k) => bolt(k * (bw / 2 - 100), ry, F + 12, 6));
  const face = paint(0xc3c6cb, 0.42, 0.6);
  const onRail = (bx: number, w: number, h: number, tall = 38) => {
    const [x, y] = at(bx, railY);
    add(bay, new RoundedBoxGeometry(w, h, tall, 4, 8), paint(0x2f3135, 0.6, 0.3), x, y, F + 10 + tall / 2);
    add(bay, new RoundedBoxGeometry(w - 14, h - 14, 4, 2, 5), face, x, y, F + 12 + tall);
    return [x, y, F + 14 + tall] as const;
  };

  // Power: in through the left wall, to the supply
  const psuX = Math.max(110 * unit, l.elbow - 150 * unit);
  const [, , psuTop] = onRail(psuX, 130 * unit, 110 * unit, 46);
  const psuLed = add(bay, new THREE.SphereGeometry(6 * unit, 16, 12), new THREE.MeshStandardMaterial({ color: 0x3a3a3a, emissive: 0x33ff66, emissiveIntensity: 0.8 }), ...at(psuX + 38 * unit, railY - 34 * unit), psuTop);
  psuLed.castShadow = false;
  const vents = at(psuX - 10 * unit, railY + 14 * unit);
  for (let i = 0; i < 5; i++) add(bay, new RoundedBoxGeometry(70 * unit, 5, 3, 1, 1), dark, vents[0], vents[1] + (i - 2) * 11 * unit, psuTop);
  cable([[-10, railY - 18 * unit], [psuX - 65 * unit, railY - 18 * unit]], BLACK, 7);
  cable([[-10, railY - 6 * unit], [psuX - 65 * unit, railY - 6 * unit]], RED, 7);

  // The controller is the brain: the drawing dial is on it, and everything that moves
  // is wired to it.
  const ctlX = mixTo(l.elbow + 140 * unit, l.iris - 90 * unit, 0.5);
  const [kx, ky, ctlTop] = onRail(ctlX, 290 * unit, 150 * unit, 40);
  cable([[psuX + 65 * unit, railY + 20 * unit], [ctlX - 145 * unit, railY + 20 * unit]], RED, 6);
  cable([[psuX + 65 * unit, railY + 32 * unit], [ctlX - 145 * unit, railY + 32 * unit]], BLACK, 6);

  // Drinks: three jars feed a selector valve, the valve feeds the pump, the pump fills
  // my cup.
  const tankY = bh * 0.2;
  const valveY = bh * 0.41;
  const [vx, vy] = at(l.iris, valveY);
  const VW = 290 * unit;
  const VH = 112 * unit;
  add(bay, new RoundedBoxGeometry(VW, VH, 40, 4, 10), paint(0x2f3135, 0.6, 0.3), vx, vy, F + 30);
  add(bay, new RoundedBoxGeometry(VW - 14, VH - 14, 4, 2, 6), face, vx, vy, F + 52);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => bolt(vx + sx * (VW / 2 - 16), vy + sy * (VH / 2 - 16), F + 56, 5));
  const inletX = (i: number) => vx + (i - 1) * 92 * unit;
  // Down to the pump
  tube([[vx, vy - VH / 2 + 4, F + 30], [vx, uy + U * 1.15 - 2, F + 30]], 14 * unit, steel);
  // The valve handle points at the jar it's drawing from
  const valve = new THREE.Group();
  valve.position.set(vx, vy - 24 * unit, F + 58);
  bay.add(valve);
  disc(16 * unit, 10, 4, steel, valve);
  const lever = add(valve, new RoundedBoxGeometry(16 * unit, 62 * unit, 10, 2, 4), dark, 0, 30 * unit, 10);
  const grip = add(valve, new RoundedBoxGeometry(18 * unit, 22 * unit, 14, 2, 6), orange, 0, 54 * unit, 12);
  [lever, grip].forEach((o) => clickable(o, { kind: "drink", id: "" }));
  DRINKS.forEach(({ id }, i) => anchor(`drink-${id}`, inletX(i), vy + 30 * unit, F + 56));
  // Wired to the controller, so the dial can also switch it
  cable([[l.iris - 132 * unit, valveY + 20 * unit], [ctlX + 100 * unit, valveY + 20 * unit], [ctlX + 100 * unit, railY - 80 * unit]], GRAY_WIRE, 4);

  const tanks = DRINKS.map(({ id }, i) => {
    const x = ux + (i - 1) * 156 * unit;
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
    const spigot = add(tank, new THREE.CylinderGeometry(12 * unit, 12 * unit, 36 * unit, 24), steel, 0, -r * 1.25, 24);
    spigot.castShadow = true;
    const bubbles = Array.from({ length: 10 }, (_, j) => {
      const b = add(tank, new THREE.SphereGeometry((3 + (j % 3)) * unit, 12, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 }), Math.cos(j * 2.4) * r * 0.2 * ((j % 4) + 1), Math.sin(j * 2.4) * r * 0.2 * ((j % 4) + 1), tall - 20);
      b.castShadow = false;
      return b;
    });
    // The hose is the drink's own color, the whole way to the valve
    const hoseColor = new THREE.Color(liquid[id]).lerp(new THREE.Color(0xffffff), id === "espresso" ? 0.15 : 0);
    const hose = new THREE.MeshPhysicalMaterial({ color: hoseColor, roughness: 0.3, clearcoat: 1 });
    const mouth = y - r * 1.45;
    const into = vy + VH / 2 - 4;
    const pipe = tube([[x, mouth, F + 24], [x, mixTo(mouth, into, 0.45), F + 24], [inletX(i), mixTo(mouth, into, 0.7), F + 28], [inletX(i), into, F + 30]], 10 * unit, hose);
    [juice, surface, glass, lip, pipe].forEach((o) => clickable(o, { kind: "drink", id }));
    return { id, bubbles, surface, tall };
  });

  // The other arm: a servo that lifts my cup, run off the controller
  const [sx0, sy0] = at(Math.max(l.elbow + 200 * unit, l.iris - 330 * unit), bh * 0.34);
  add(bay, new RoundedBoxGeometry(86 * unit, 46 * unit, 44, 3, 6), dark, sx0, sy0, F + 22);
  [-1, 1].forEach((k) => add(bay, new RoundedBoxGeometry(14 * unit, 58 * unit, 6, 1, 2), dark, sx0 + k * 50 * unit, sy0, F + 6));
  disc(12 * unit, 10, 0, steel, bay).position.set(sx0 + 20 * unit, sy0, F + 48);
  const horn = new THREE.Group();
  horn.position.set(sx0 + 20 * unit, sy0, F + 54);
  bay.add(horn);
  add(horn, new RoundedBoxGeometry(14 * unit, 64 * unit, 5, 1, 4), orange, 0, 24 * unit, 0);
  const servoBX = (sx0 + bw / 2) / unit;
  cable([[servoBX * unit - 20 * unit, bh * 0.34 + 23 * unit], [servoBX * unit - 20 * unit, railY - 80 * unit]], GRAY_WIRE, 4);

  // Motor, wired to the controller
  cable([[l.elbow + 60 * unit, bh * 0.56 + 118 * unit], [l.elbow + 60 * unit, railY - 96 * unit], [ctlX - 100 * unit, railY - 96 * unit], [ctlX - 100 * unit, railY - 80 * unit]], RED, 5);
  cable([[l.elbow + 80 * unit, bh * 0.56 + 118 * unit], [l.elbow + 80 * unit, railY - 104 * unit], [ctlX - 80 * unit, railY - 104 * unit], [ctlX - 80 * unit, railY - 80 * unit]], BLACK, 5);
  // Pump, wired to the controller
  cable([[l.iris - 72 * unit, bh * 0.64 + 40 * unit], [ctlX + 120 * unit, bh * 0.64 + 40 * unit], [ctlX + 120 * unit, railY - 80 * unit]], RED, 5);

  // Pens lie in clips in a tray, up out of the way of the hood's struts
  const inkOf = (id: string) => l.color(id === "marker" ? "--color-accent" : `--ink-${id}`);
  const trayX = at(bw - 220 * unit, 0)[0];
  const penY = (i: number) => at(0, bh * 0.12 + i * 66 * unit)[1];
  add(bay, new RoundedBoxGeometry(210 * unit, 66 * unit * 4 + 10, 20, 3, 10), dark, trayX, mixTo(penY(0), penY(3), 0.5), F + 10);
  const pens = PENS.map(({ id }, i) => {
    const pen = new THREE.Group();
    const y = penY(i);
    pen.position.set(trayX + 80 * unit, y, F + 40);
    bay.add(pen);
    [-40, 50].forEach((dx) => add(bay, new RoundedBoxGeometry(12 * unit, 44 * unit, 30, 2, 3), steel, trayX + dx * unit, y, F + 30));
    const ink = paint(inkOf(id), 0.4);
    const rod = (r1: number, r2: number, from: number, to: number, material: THREE.Material, sides = 32) => {
      const g = new THREE.CylinderGeometry(r1 * unit, r2 * unit, (to - from) * unit, sides);
      const m = add(pen, g, material, -((from + to) / 2) * unit, 0, 0);
      m.rotation.z = Math.PI / 2;
      clickable(m, { kind: "pen", id });
    };
    if (id === "marker") {
      rod(15, 15, -20, 120, white);
      rod(15.4, 15.4, -20, 60, ink);
      rod(8, 14, 120, 142, white);
      rod(6, 7, 142, 164, ink);
    } else if (id === "ballpoint") {
      rod(10, 10, -20, 128, new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, roughness: 0.1, clearcoat: 1, flatShading: true }), 6);
      rod(4, 4, -20, 128, ink);
      rod(4, 9, 128, 152, ink);
      rod(1.5, 3, 152, 164, steel);
    } else if (id === "pencil") {
      rod(11, 11, -20, 120, new THREE.MeshStandardMaterial({ color: 0xf0b323, roughness: 0.45, flatShading: true }), 6);
      rod(4, 11, 120, 150, paint(l.color("--ink-wood"), 0.8));
      rod(0.6, 4, 150, 164, dark);
    } else {
      rod(17, 17, -20, 96, ink);
      rod(12, 16, 96, 128, dark);
      rod(6, 9, 128, 158, ink, 4);
    }
    return { id, pen, z: pen.position.z };
  });

  // Pen buttons, one per pen, on their own module
  const penX = Math.min(bw - 215 * unit, l.iris + 265 * unit);
  const [px0, , penTop] = onRail(penX, 372 * unit, 116 * unit, 36);
  const buttons = PENS.map(({ id }, i) => {
    const bx = px0 + (i - 1.5) * 86 * unit;
    const by = at(0, railY - 16 * unit)[1];
    add(bay, new THREE.TorusGeometry(19 * unit, 3, 10, 36), steel, bx, by, penTop + 1);
    const cap = add(bay, new THREE.CylinderGeometry(15 * unit, 15 * unit, 14, 36), paint(inkOf(id), 0.45), bx, by, penTop + 6);
    cap.rotation.x = Math.PI / 2;
    clickable(cap, { kind: "pen", id });
    const led = add(bay, new THREE.SphereGeometry(4 * unit, 12, 8), new THREE.MeshStandardMaterial({ color: 0x444444, roughness: 0.3 }), bx + 22 * unit, by + 18 * unit, penTop + 2);
    led.castShadow = false;
    anchor(`pen-${id}`, bx, by - 36 * unit, penTop);
    return { id, cap, led, z: penTop + 6 };
  });
  cable([[ctlX + 145 * unit, railY + 30 * unit], [penX - 186 * unit, railY + 30 * unit]], GRAY_WIRE, 4);

  // The drawing dial, on the controller
  const knob = new THREE.Group();
  knob.position.set(kx, ky - 14 * unit, ctlTop);
  bay.add(knob);
  const K = 40 * unit;
  const knurl = new THREE.Shape();
  for (let i = 0; i <= 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    const r = K + Math.cos(a * 30) * 2.2 * unit;
    if (i) knurl.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else knurl.moveTo(r, 0);
  }
  const grips = add(knob, new THREE.ExtrudeGeometry(knurl, { depth: 40, bevelEnabled: true, bevelSize: 3, bevelThickness: 4, bevelSegments: 3 }), paint(0x202225, 0.5, 0.4));
  const cap = disc(K * 0.78, 6, 46, paint(0xb9bdc2, 0.32, 0.95), knob);
  add(knob, new RoundedBoxGeometry(7 * unit, K * 0.62, 6, 2, 3), orange, 0, K * 0.42, 50);
  [grips, cap].forEach((o) => clickable(o, { kind: "pick", id: "" }));
  const spread = 40;
  PICKS.forEach(({ id }, i) => {
    const a = rad(90 - (i - 2) * spread);
    anchor(`pick-${id}`, kx + Math.cos(a) * 92 * unit, ky - 14 * unit + Math.sin(a) * 74 * unit, ctlTop);
  });
  const ctlLed = add(bay, new THREE.SphereGeometry(5 * unit, 12, 8), new THREE.MeshStandardMaterial({ color: 0x3a3a3a, emissive: 0x33ff66, emissiveIntensity: 0.8 }), kx + 120 * unit, ky + 62 * unit, ctlTop);
  ctlLed.castShadow = false;

  // The owner's manual, left in the bay. Take it out and it opens the page about how
  // this site is made.
  const manualArt = document.createElement("canvas");
  manualArt.width = 480;
  manualArt.height = 340;
  const mc = manualArt.getContext("2d")!;
  mc.fillStyle = "#f4f4f2";
  mc.fillRect(0, 0, 480, 340);
  mc.fillStyle = l.color("--color-accent");
  mc.fillRect(0, 0, 38, 340);
  mc.fillStyle = "#222";
  const typeface = getComputedStyle(document.body).fontFamily;
  mc.font = `700 46px ${typeface}`;
  mc.fillText("Owner’s", 74, 130);
  mc.fillText("manual", 74, 182);
  mc.font = `400 24px ${typeface}`;
  mc.fillStyle = "#555";
  mc.fillText("How this page is made", 74, 238);
  const logoDots: [number, number, number][] = [[78, 78, 46], [68, 188, 36], [0, 132, 20], [188, 68, 36], [178, 178, 46], [256, 128, 20], [128, 0, 16], [128, 256, 16]];
  const drawLogo = (c: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) => {
    c.fillStyle = color;
    logoDots.forEach(([dx, dy, r]) => {
      c.beginPath();
      c.arc(x + (dx / 256) * size, y + (dy / 256) * size, (r / 256) * size, 0, 7);
      c.fill();
    });
  };
  drawLogo(mc, 380, 270, 50, l.color("--color-accent"));
  const manualMap = new THREE.CanvasTexture(manualArt);
  manualMap.colorSpace = THREE.SRGBColorSpace;
  manualMap.anisotropy = 8;
  const [bookX, bookY] = at(Math.max(150 * unit, l.elbow - 60 * unit), bh * 0.19);
  const book = add(bay, new THREE.BoxGeometry(200 * unit, 142 * unit, 18), [white, white, white, white, new THREE.MeshStandardMaterial({ map: manualMap, roughness: 0.6 }), white] as unknown as THREE.Material, bookX, bookY, F + 12);
  book.rotation.z = rad(-6);
  clickable(book, { kind: "manual", id: "" });
  anchor("manual", bookX, bookY, F + 22);

  // Stamped into the floor, bottom right: the logo, and nothing else
  const stamp = document.createElement("canvas");
  stamp.width = stamp.height = 256;
  drawLogo(stamp.getContext("2d")!, 0, 0, 256, l.color("--color-accent"));
  const stampMap = new THREE.CanvasTexture(stamp);
  stampMap.colorSpace = THREE.SRGBColorSpace;
  const [lx, ly] = at(bw - 70 * unit, bh - 62 * unit);
  const mark = add(bay, new THREE.PlaneGeometry(44 * unit, 44 * unit), new THREE.MeshStandardMaterial({ map: stampMap, transparent: true, roughness: 0.6 }), lx, ly, F + 2);
  mark.castShadow = false;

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
  // One clearance hole for each thing that reaches up through the hood: the gear on my
  // drawing arm, the pipe that fills the cup, and the lever on my other arm
  const servoHole = { x: sx0 + 20 * unit, y: sy0 - bh / 2, r: 46 * unit };
  const holes = [gearHole, tubeHole, servoHole];
  const skin = roundedRect(new THREE.Shape(), -bw / 2, -bh, bw, bh, box.radius);
  holes.forEach(({ x, y, r }) => skin.holes.push(circle(x, y, r)));
  // Clean white underneath, so it looks like the table itself opened
  const lidPaint = paint(0xffffff, 0.6, 0);
  add(lid, new THREE.ExtrudeGeometry(skin, { depth: 10, bevelEnabled: false, curveSegments: 24 }), lidPaint, 0, 0, -10);
  // The pressed frame inside a hood: a border, two cross members and holes to save weight
  const frame = roundedRect(new THREE.Shape(), -bw / 2 + 26, -bh + 26, bw - 52, bh - 52, 24);
  const [fw, fh] = [bw - 52, bh - 52];
  // Just a stiffening rim around the edge. No holes for show: every hole has a job.
  frame.holes.push(roundedRect(new THREE.Path(), -fw / 2 + 40, -26 - fh + 40, fw - 80, fh - 80, 20));
  add(lid, new THREE.ExtrudeGeometry(frame, { depth: 16, bevelEnabled: true, bevelSize: 6, bevelThickness: 8, bevelSegments: 4, curveSegments: 20 }), paint(0xffffff, 0.5, 0), 0, 0, -34);
  holes.forEach(({ x, y, r }) => add(lid, new THREE.TorusGeometry(r + 4, 6, 16, 60), paint(0xd9d9d9, 0.6), x, y, -12));
  const cupLever = add(lid, new RoundedBoxGeometry(14 * unit, servoHole.r * 1.5, 8, 2, 4), orange, servoHole.x, servoHole.y, -20);
  cupLever.castShadow = false;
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
      const settle = 1 - Math.exp(-dt * 10);
      // The chosen pen lifts out of its clips; its button stays pushed in, lit
      pens.forEach(({ id, pen, z }) => {
        pen.position.z += (z + (id === chosen.pen ? 22 : 0) - pen.position.z) * settle;
      });
      buttons.forEach(({ id, cap, led, z }) => {
        const on = id === chosen.pen;
        cap.position.z += (z - (on ? 6 : 0) - cap.position.z) * settle;
        const m = led.material as THREE.MeshStandardMaterial;
        m.emissive.copy(lit).multiplyScalar(on ? 0.9 : 0);
      });
      const tap = DRINKS.findIndex((d) => d.id === chosen.drink) - 1;
      valve.rotation.z += (-tap * rad(34) - valve.rotation.z) * settle;
      const servoSwing = Math.sin(seconds * 0.6) * 0.15;
      horn.rotation.z = servoSwing;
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
