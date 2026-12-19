const VERTEX = `attribute vec2 at; varying vec2 v; void main() { v = at * .5 + .5; gl_Position = vec4(at, 0, 1); }`;
// Two layers of drifting noise, folded over themselves into thin sheets the way steam is.
const FRAGMENT = `precision highp float; varying vec2 v; uniform float t, strength;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
void main() {
  vec2 p = v; float y = p.y;
  float sway = (fbm(vec2(y * 1.6 - t * .35, t * .12)) - .47) * 1.1 * y;
  float x = (p.x - .5 - sway) / (.16 + y * .26);
  vec2 q = vec2(x * 1.1, y * 2.6 - t * .55);
  q += (vec2(fbm(q + t * .1), fbm(q + 5.2)) - .5) * 1.3;
  float wisp = 1. - abs(fbm(q * 1.5) * 2. - 1.) * 2.6;
  wisp = pow(clamp(wisp, 0., 1.), 1.7);
  float body = exp(-x * x * 2.6) * smoothstep(0., .14, y) * pow(1. - y, 1.1);
  float d = body * (wisp * .85 + .16) * strength;
  vec3 c = mix(vec3(.62), vec3(1.), smoothstep(.0, .55, wisp + fbm(q * 3.) * .25 - .12));
  gl_FragColor = vec4(c * d, d);
}`;

// Steam, drawn to fill a canvas. Returns a function to call every frame.
export function steamer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true });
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
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, "at");
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const time = gl.getUniformLocation(program, "t");
  const amount = gl.getUniformLocation(program, "strength");
  return (seconds: number, strength: number) => {
    const [w, h] = [canvas.clientWidth, canvas.clientHeight];
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.uniform1f(time, seconds % 1000);
    gl.uniform1f(amount, strength);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
