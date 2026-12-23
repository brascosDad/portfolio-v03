// Bends cutouts of a photo at a joint, like an arm, instead of turning them on a pin.
// Every point turns by how far past the joint it is, so skin and sleeve stretch across
// the joint and there's never a seam.

export interface Joint {
  x: number;
  y: number;
  toward: [number, number]; // which way the limb runs from here
  from: number; // where the bend starts and ends along it, in photo pixels
  to: number;
}

interface Limb {
  src: string;
  box: [number, number, number, number]; // left, top, width, height on the photo
  joints: Joint[]; // furthest from the body first
}

export function bend(x: number, y: number, joints: Joint[], degrees: number[]): { x: number; y: number } {
  let [px, py] = [x, y];
  joints.forEach((j, i) => {
    const along = (x - j.x) * j.toward[0] + (y - j.y) * j.toward[1];
    const t = Math.max(0, Math.min(1, (along - j.from) / (j.to - j.from)));
    const a = t * t * (3 - 2 * t) * degrees[i] * (Math.PI / 180);
    const [dx, dy] = [px - j.x, py - j.y];
    px = j.x + dx * Math.cos(a) - dy * Math.sin(a);
    py = j.y + dx * Math.sin(a) + dy * Math.cos(a);
  });
  return { x: px, y: py };
}

const VERTEX = `attribute vec2 at; attribute vec2 uv; uniform vec2 photo; varying vec2 v;
void main() { v = uv; gl_Position = vec4(at.x / photo.x * 2. - 1., 1. - at.y / photo.y * 2., 0, 1); }`;
const FRAGMENT = `precision mediump float; varying vec2 v; uniform sampler2D image;
void main() { gl_FragColor = texture2D(image, v); }`;
const CELL = 10;

export function puppet(canvas: HTMLCanvasElement, photo: { w: number; h: number }, limbs: Limb[], ready: () => void) {
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: true });
  if (!gl) return null;
  const program = gl.createProgram()!;
  [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].forEach(([type, source]) => {
    const shader = gl.createShader(type as number)!;
    gl.shaderSource(shader, source as string);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  });
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.uniform2f(gl.getUniformLocation(program, "photo"), photo.w, photo.h);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const at = gl.getAttribLocation(program, "at");
  const uv = gl.getAttribLocation(program, "uv");
  gl.enableVertexAttribArray(at);
  gl.enableVertexAttribArray(uv);

  let waiting = limbs.length;
  let dirty = true;
  let last = "";
  const parts = limbs.map((limb) => {
    const [x0, y0, w, h] = limb.box;
    const [nx, ny] = [Math.ceil(w / CELL), Math.ceil(h / CELL)];
    const rest: number[] = [];
    const index: number[] = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      rest.push(x0 + (i / nx) * w, y0 + (j / ny) * h);
      if (i < nx && j < ny) {
        const n = j * (nx + 1) + i;
        index.push(n, n + 1, n + nx + 1, n + 1, n + nx + 2, n + nx + 1);
      }
    }
    const uvs = new Float32Array(rest.map((v, i) => (i % 2 ? (v - y0) / h : (v - x0) / w)));
    const [points, coords, faces] = [gl.createBuffer(), gl.createBuffer(), gl.createBuffer()];
    gl.bindBuffer(gl.ARRAY_BUFFER, coords);
    gl.bufferData(gl.ARRAY_BUFFER, uvs, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, faces);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
    const texture = gl.createTexture();
    const load = (src: string) => {
      const img = new Image();
      img.onload = () => {
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        dirty = true;
        waiting -= 1;
      };
      img.src = src;
    };
    load(limb.src);
    return { load, limb, rest, moved: new Float32Array(rest.length), points, coords, faces, count: index.length, texture };
  });

  let shown = false;
  // A different picture of the same limb, like one holding another pen.
  const dress = (n: number, src: string) => {
    waiting += 1;
    parts[n].load(src);
  };
  const draw = (degrees: number[][]) => {
    const scale = Math.min(2, devicePixelRatio || 1);
    const [w, h] = [Math.round(canvas.clientWidth * scale), Math.round(canvas.clientHeight * scale)];
    if (waiting) {
      // Resizing wipes the canvas. If that happens while a picture is still loading,
      // the still photos of my arms stand in until it can be drawn again.
      if (shown && (canvas.width !== w || canvas.height !== h)) {
        shown = false;
        canvas.classList.remove("ready");
      }
      return;
    }
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      dirty = true;
    }
    const key = degrees.flat().map((d) => d.toFixed(2)).join();
    if (!dirty && key === last) return;
    dirty = false;
    last = key;
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT);
    parts.forEach((p, n) => {
      for (let i = 0; i < p.rest.length; i += 2) {
        const b = bend(p.rest[i], p.rest[i + 1], p.limb.joints, degrees[n]);
        p.moved[i] = b.x;
        p.moved[i + 1] = b.y;
      }
      gl.bindTexture(gl.TEXTURE_2D, p.texture);
      gl.bindBuffer(gl.ARRAY_BUFFER, p.points);
      gl.bufferData(gl.ARRAY_BUFFER, p.moved, gl.DYNAMIC_DRAW);
      gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, p.coords);
      gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, p.faces);
      gl.drawElements(gl.TRIANGLES, p.count, gl.UNSIGNED_SHORT, 0);
    });
    if (!shown) {
      shown = true;
      ready();
    }
  };
  return { draw, dress };
}
