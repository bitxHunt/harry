import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  Group,
  BufferGeometry,
  BufferAttribute,
  ShaderMaterial,
  AdditiveBlending,
  NormalBlending,
  Color,
  Points,
  Clock,
  Vector2,
} from "three";
import type { FormId } from "@/data";
import { buildShape } from "./shapes/index.ts";
import { TONE } from "./shape.ts";
import { THEME_EVENT, accentColors, isLightTheme } from "@/lib/theme";

export type SceneApi = { morphTo: (id: FormId) => void; dispose: () => void };

// Morph timing shared by the shader and its CPU copy in takeOff.
const DELAY_MAX = 0.35; // latest per-particle start, as a fraction of the morph
const FLIGHT = 0.65; // how long each particle's own flight lasts, same units

const VERTEX = /* glsl */ `
  uniform float uSize;
  uniform float uSizeMul;
  uniform float uPixelRatio;
  uniform float uTime;
  uniform float uProgress;
  uniform float uMotion;
  uniform vec2 uPointer;
  uniform float uPush;
  uniform float uAspect;
  attribute vec3 aFrom;
  attribute vec3 aDir;
  attribute float aDelay;
  attribute float aMix;
  attribute float aTone;
  varying float vMix;
  varying float vTone;
  const float PI = 3.14159265;
  float easeInOut(float t) { return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0; }
  void main() {
    // morph from aFrom to position: each particle starts late by aDelay and flies on a curve
    // (out along aDir, bent sideways by its own swirl), which is zero at both ends
    float l = clamp((uProgress - aDelay) / ${FLIGHT.toFixed(2)}, 0.0, 1.0);
    vec3 p = mix(aFrom, position, easeInOut(l));
    float seed = aMix * 6.2831;
    vec3 bend = vec3(sin(seed + l * 3.0), cos(seed * 1.7 + l * 2.0), sin(seed * 2.3 + l * 2.5));
    p += (aDir * 1.3 + bend * 0.25) * sin(PI * l) * uMotion;
    // landed shapes keep breathing: a slow wave through the shape, so neighbours move
    // together and the even spacing between dots is kept
    p += vec3(sin(uTime * 0.6 + p.y * 2.5), cos(uTime * 0.5 + p.x * 2.5), sin(uTime * 0.4 + p.x * 2.0 + p.y * 2.0)) * 0.012 * uMotion;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    // cursor: particles near it on screen lean gently away from it
    vec4 clip = projectionMatrix * mv;
    vec2 d = (clip.xy / clip.w - uPointer) * vec2(uAspect, 1.0);
    float dist = length(d);
    vec2 away = d / (dist + 0.0001);
    float f = exp(-dist * dist / 0.06) * uPush;
    mv.xy += away * f * 0.12;
    gl_Position = projectionMatrix * mv;
    // "fine" particles (Tux's eye whites) are drawn small so the pupil gaps stay dark
    float fine = abs(aTone - ${TONE.fine.toFixed(1)}) < 0.5 ? 0.38 : 1.0;
    gl_PointSize = uSize * uSizeMul * fine * uPixelRatio * (1.0 / -mv.z);
    vMix = aMix;
    vTone = aTone;
  }
`;

const FRAGMENT = /* glsl */ `
  uniform vec3 uCyan;
  uniform vec3 uViolet;
  uniform vec3 uPink;
  uniform float uAlpha;
  uniform float uLight;
  varying float vMix;
  varying float vTone;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float alpha = smoothstep(0.5, 0.32, d); // crisp edge, no fuzzy halo
    vec3 col = mix(uCyan, uViolet, smoothstep(0.0, 0.75, vMix));
    col = mix(col, uPink, smoothstep(0.85, 1.0, vMix));
    float a = uAlpha;
    // per-particle colour roles (TONE in shape.ts); white turns into the accent on light themes
    int tone = int(vTone + 0.5);
    if (tone == ${TONE.hidden}) discard; // spare particle a sparse shape doesn't draw
    if (tone == ${TONE.fine}) { col = mix(vec3(1.0), uViolet, uLight); a = max(a, 0.85); }
    else if (tone == ${TONE.dim}) { a *= 0.4; }
    else if (tone == ${TONE.warm}) { col = vec3(1.0, 0.72, 0.22); a = max(a, 0.7); }
    else if (tone == ${TONE.white}) { col = mix(vec3(1.0), uViolet, uLight); a = max(a, 0.6); }
    gl_FragColor = vec4(col, alpha * a);
  }
`;

/*
  Builds the three.js scene. This module is imported dynamically by FormHologram, and
  uses named imports so the bundler only ships the parts of three.js used here.
  One Points cloud morphs between shapes on the GPU: each particle takes off with its own
  delay, curves out along its own direction, and lands in the next shape.
*/
export const createScene = (host: HTMLDivElement, initial: FormId, reduced: boolean): SceneApi => {
  const small = host.clientWidth < 420;
  // many small, crisp dots read as a fine structure; fewer big soft ones read as clutter
  const N = small ? 2400 : 4200;

  const renderer = new WebGLRenderer({ antialias: false, alpha: true, powerPreference: "low-power" });
  const pixelRatio = Math.min(window.devicePixelRatio, 1.75);
  renderer.setPixelRatio(pixelRatio);
  renderer.setClearColor(0x000000, 0);
  host.appendChild(renderer.domElement);
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";

  const scene = new Scene();
  const camera = new PerspectiveCamera(38, 1, 0.1, 50);
  camera.position.set(0, 0.35, 7);

  const group = new Group();
  scene.add(group);

  // particles
  const initialShape = buildShape(initial, N);
  const current = initialShape.positions;
  // shapes that move by themselves (orca, pipeline) take over once a morph lands
  let motion = initialShape.motion;
  let pendingMotion: typeof motion;
  let motionStart = 0;
  // per-particle randomness only shapes the morph flight (direction, start delay, colour mix);
  // the shapes themselves are placed evenly
  const dirs = new Float32Array(N * 3);
  const delays = new Float32Array(N);
  const mixes = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const x = Math.random() * 2 - 1, y = Math.random() * 2 - 1, z = Math.random() * 2 - 1;
    const len = Math.hypot(x, y, z) || 1;
    dirs[i * 3] = x / len; dirs[i * 3 + 1] = y / len; dirs[i * 3 + 2] = z / len;
    delays[i] = Math.random() * DELAY_MAX;
    mixes[i] = Math.random();
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(current, 3)); // the shape being flown to
  geometry.setAttribute("aFrom", new BufferAttribute(current.slice(), 3)); // where each particle took off
  geometry.setAttribute("aDir", new BufferAttribute(dirs, 3));
  geometry.setAttribute("aDelay", new BufferAttribute(delays, 1));
  geometry.setAttribute("aMix", new BufferAttribute(mixes, 1));
  geometry.setAttribute("aTone", new BufferAttribute(initialShape.tones.slice(), 1));
  const material = new ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uSize: { value: small ? 26 : 30 },
      uSizeMul: { value: 1 },
      uAlpha: { value: 0 },
      uLight: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uTime: { value: 0 },
      uProgress: { value: 1 },
      uMotion: { value: reduced ? 0 : 1 },
      uPointer: { value: new Vector2(10, 10) },
      uPush: { value: 0 },
      uAspect: { value: 1 },
      uCyan: { value: new Color(accentColors().cyan || "#7cf2ff") },
      uViolet: { value: new Color(accentColors().violet || "#a78bfa") },
      uPink: { value: new Color(accentColors().pink || "#f0abfc") },
    },
  });
  const u = material.uniforms;
  // glow on dark backgrounds, solid ink on light ones
  const applyMode = () => {
    const light = isLightTheme();
    material.blending = light ? NormalBlending : AdditiveBlending;
    u.uAlpha.value = light ? 0.38 : 0.62;
    u.uLight.value = light ? 1 : 0;
    material.needsUpdate = true;
  };
  applyMode();
  const points = new Points(geometry, material);
  points.frustumCulled = false; // the shader moves particles, so three.js's bounds are stale
  group.add(points);

  // morph state: the shader does the flight, the CPU only swaps the start and end shapes
  let morphStart = -1;
  const DURATION = reduced ? 0.001 : 1.5;
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  // where the shader is drawing each particle right now (same maths as VERTEX, minus drift
  // and cursor), so a morph that interrupts another one takes off from the visible spot
  const takeOff = (out: Float32Array) => {
    const from = geometry.getAttribute("aFrom").array as Float32Array;
    const to = geometry.getAttribute("position").array as Float32Array;
    const progress = u.uProgress.value as number;
    const motionOn = u.uMotion.value as number;
    for (let i = 0; i < N; i++) {
      const l = Math.min(Math.max((progress - delays[i]) / FLIGHT, 0), 1);
      const e = ease(l);
      const arc = Math.sin(Math.PI * l) * motionOn;
      const seed = mixes[i] * 6.2831;
      const bend = [Math.sin(seed + l * 3), Math.cos(seed * 1.7 + l * 2), Math.sin(seed * 2.3 + l * 2.5)];
      for (let c = 0; c < 3; c++) {
        const k = i * 3 + c;
        out[k] = from[k] + (to[k] - from[k]) * e + (dirs[k] * 1.3 + bend[c] * 0.25) * arc;
      }
    }
  };
  const morphTo = (id: FormId) => {
    const fromAttr = geometry.getAttribute("aFrom");
    takeOff(fromAttr.array as Float32Array);
    fromAttr.needsUpdate = true;
    const next = buildShape(id, N);
    const toAttr = geometry.getAttribute("position");
    (toAttr.array as Float32Array).set(next.positions);
    toAttr.needsUpdate = true;
    u.uProgress.value = 0;
    // particles take the next shape's colour roles as the morph starts
    const toneAttr = geometry.getAttribute("aTone");
    (toneAttr.array as Float32Array).set(next.tones);
    toneAttr.needsUpdate = true;
    pendingMotion = next.motion;
    motion = undefined;
    morphStart = clock.getElapsedTime();
  };

  // pointer (desktop only): the whole page tilts the scene, and over the canvas the cursor
  // pushes particles. The push grows with cursor speed, so a still cursor barely disturbs it.
  let tx = 0, ty = 0;
  let px = 10, py = 10, speed = 0, overCanvas = false;
  const pointerTarget = new Vector2();
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    tx = (e.clientX / window.innerWidth) * 2 - 1;
    ty = (e.clientY / window.innerHeight) * 2 - 1;
    const r = host.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = -(((e.clientY - r.top) / r.height) * 2 - 1);
    overCanvas = Math.abs(nx) <= 1 && Math.abs(ny) <= 1;
    if (overCanvas && px < 5) speed += Math.hypot(nx - px, ny - py);
    px = nx; py = ny;
  };
  window.addEventListener("pointermove", onPointer, { passive: true });

  // follow the accent theme picked in the About section
  const onTheme = () => {
    const c = accentColors();
    u.uCyan.value.set(c.cyan);
    u.uViolet.value.set(c.violet);
    u.uPink.value.set(c.pink);
    applyMode();
  };
  window.addEventListener(THEME_EVENT, onTheme);

  // sizing
  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    u.uAspect.value = w / h;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  // only render while visible
  let onScreen = true;
  const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }, { threshold: 0.05 });
  io.observe(host);

  const clock = new Clock();
  let raf = 0;

  const tick = () => {
    raf = requestAnimationFrame(tick);
    if (!onScreen || document.hidden) return;
    const t = clock.getElapsedTime();
    u.uTime.value = t;
    // light themes draw ink, not glow: smaller dots so the shape stays readable
    u.uSizeMul.value += ((isLightTheme() ? 0.7 : 1) - u.uSizeMul.value) * 0.06;

    // cursor push follows the pointer smoothly and fades out when it stops or leaves
    if (!reduced) {
      u.uPointer.value.lerp(pointerTarget.set(px, py), 0.2);
      const pushTarget = overCanvas ? Math.min(0.2 + speed * 4, 0.7) : 0;
      u.uPush.value += (pushTarget - u.uPush.value) * 0.08;
      speed *= 0.85;
    }

    if (morphStart >= 0) {
      const progress = Math.min((t - morphStart) / DURATION, 1);
      u.uProgress.value = progress;
      if (progress >= 1) {
        morphStart = -1;
        motion = pendingMotion;
        motionStart = t;
      }
    } else if (motion && !reduced) {
      motion(geometry.getAttribute("position").array as Float32Array, t - motionStart);
      geometry.getAttribute("position").needsUpdate = true;
    }

    // swing gently instead of spinning, so flat shapes (heart, infinity) stay readable
    const swing = reduced ? 0 : Math.sin(t * 0.45) * 0.55;
    group.rotation.y += (swing + tx * 0.5 - group.rotation.y) * 0.05;
    group.rotation.x += (0.18 + ty * 0.3 - group.rotation.x) * 0.05;
    group.position.x += (tx * 0.25 - group.position.x) * 0.05;
    group.position.y = Math.sin(t * 0.8) * 0.06;
    renderer.render(scene, camera);
  };
  tick();

  return {
    morphTo,
    dispose: () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener(THEME_EVENT, onTheme);
      ro.disconnect();
      io.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
};

