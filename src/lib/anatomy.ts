import { BufferAttribute, BufferGeometry, SphereGeometry } from "three";
import { createDrawing, type View } from "./anatomy-gl";
import { spinalPlate } from "./spinal";

// The local file contains a uint32 vertex count, four int16s per vertex
// (xyz in 1/360 mm and ambient light), then uint16 triangle indices.
function cerebrum(data: ArrayBuffer) {
  const count = new DataView(data).getUint32(0, true);
  const packed = new Int16Array(data, 4, count * 4);
  const positions = new Float32Array(count * 3);
  const light = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    for (let k = 0; k < 3; k++) positions[i * 3 + k] = packed[i * 4 + k]! / 360;
    light[i] = packed[i * 4 + 3]! / 32767;
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(positions, 3));
  geo.setAttribute("exposure", new BufferAttribute(light, 1));
  geo.setIndex(new BufferAttribute(new Uint16Array(data, 4 + count * 8), 1));
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

// A folded pair of lobes below the occipital pole. Each ridge follows
// the curvature of its hemisphere rather than a flat texture.
function cerebellum(side: number, lowPower: boolean) {
  const geo = new SphereGeometry(1, lowPower ? 36 : 48, lowPower ? 48 : 64);
  const pos = geo.getAttribute("position");
  const light = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i);
    const fold = Math.sin(58 * y + 4 * x + 3 * z * z + Math.sin(7 * x));
    const r = 1 + fold * 0.022;
    pos.setXYZ(i, 34 + x * 30 * r, -43 + y * 19 * r + x * 7, side * 19 + z * 28 * r);
    light[i] = 0.77 + 0.21 * fold;
  }
  geo.setAttribute("exposure", new BufferAttribute(light, 1));
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

function isSoftwareRenderer(gl: WebGL2RenderingContext) {
  try {
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    if (!ext) return false;
    const info = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) ?? "");
    return /SwiftShader|llvmpipe|Software|Microsoft Basic Render/i.test(info);
  } catch {
    return false;
  }
}

export function mountAnatomy(
  gl: WebGL2RenderingContext,
  canvas: HTMLCanvasElement,
  data: ArrayBuffer,
  layer: HTMLElement,
  plate: HTMLElement,
) {
  const software = isSoftwareRenderer(gl);
  const lowPower = window.innerWidth <= 800 || navigator.hardwareConcurrency <= 4;
  const head = [cerebrum(data), cerebellum(-1, lowPower), cerebellum(1, lowPower)];
  let drawing = createDrawing(gl, head);
  const view: View = {
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    length: 0,
    margin: 0,
    density: 1,
    scroll: 0,
    front: 0,
  };

  let angle = 0,
    tilt = 0,
    seconds = 0,
    active = false;
  let frame = 0,
    last = 0,
    boostUntil = 0,
    dirty = true,
    lost = false;
  let scale = 1,
    origin = 0,
    cachedHeight = 0;
  let plateKey = "";
  let plateData: ReturnType<typeof spinalPlate> | undefined;
  let rebuildTimer: ReturnType<typeof setTimeout> | undefined;
  const notes = layer.querySelectorAll<HTMLElement>(".plate-notes span");
  const starts: number[] = [];
  const lastOpacity: string[] = [];

  function theme() {
    if (lost) return;
    drawing.theme(document.documentElement.classList.contains("dark"));
    invalidate();
  }

  function placeNotes() {
    notes.forEach((note, i) => {
      const point = plateData?.notes[i];
      if (!point) return;
      starts[i] = -point.y + 32;
      note.style.left = (view.x + point.x) * scale + "px";
      note.style.top = origin - point.y * scale + "px";
    });
  }

  // The sticky canvas is a viewport onto a page-sized plate. Only the
  // visible slice needs a framebuffer, even on very tall mobile layouts.
  function resize() {
    if (lost) return;
    const bounds = layer.getBoundingClientRect();
    const hero = plate.getBoundingClientRect();
    const width = canvas.clientWidth,
      height = canvas.clientHeight;
    if (!width || !height || !hero.width) return;

    cachedHeight = height;
    scale = hero.width / 264;
    origin = hero.top - bounds.top + 77 * scale;
    const center = hero.left - bounds.left + hero.width / 2;
    view.x = center / scale - 4;
    view.length = (bounds.height - origin) / scale;
    view.width = width / scale;
    view.height = height / scale;
    const narrow = width <= 800;
    const offset = narrow ? (width * 0.864 - center) / scale + 4 : 4;
    view.margin = narrow ? offset - 32 : -92;

    const pixelBudget = narrow || lowPower ? 2_000_000 : 3_200_000;
    view.density = Math.min(
      window.devicePixelRatio || 1,
      narrow || lowPower ? 1.5 : 2,
      Math.sqrt(pixelBudget / (width * height)),
    );
    const w = Math.floor(width * view.density),
      h = Math.floor(height * view.density);
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);

    const key = [Math.round(view.length / 4), Math.round(offset / 2), narrow].join(":");
    function rebuild() {
      if (lost) return;
      plateKey = key;
      plateData = spinalPlate(view.length, offset, narrow);
      drawing.setPlate(plateData);
      placeNotes();
      invalidate();
    }
    clearTimeout(rebuildTimer);
    if (!plateData) rebuild();
    else {
      placeNotes();
      if (key !== plateKey) rebuildTimer = setTimeout(rebuild, 120);
    }
    invalidate();
  }

  function track() {
    const top = layer.getBoundingClientRect().top;
    view.scroll = Math.max(0, canvas.getBoundingClientRect().top - top);
    view.y = (view.scroll - origin) / scale;
    const bottom = (Math.min(cachedHeight, window.innerHeight) - top - origin) / scale;
    const remaining = Math.max(0, view.length - bottom);
    view.front = active
      ? Math.max(180, bottom + 28) + Math.max(0, 240 - remaining)
      : view.length + 300;
    notes.forEach((note, i) => {
      const start = starts[i];
      if (start === undefined) return;
      const val = Math.min(1, Math.max(0, (view.front - start) / 24)).toFixed(2);
      if (lastOpacity[i] !== val) {
        lastOpacity[i] = val;
        note.style.opacity = val;
      }
    });
  }

  // One queue for animation and one-off redraws. Multiple scroll, resize and
  // palette events before the next paint require just one layout read and draw.
  function schedule() {
    if (!frame && !lost && !document.hidden && plateData) frame = requestAnimationFrame(update);
  }

  function invalidate() {
    dirty = true;
    schedule();
  }

  function onScroll() {
    boostUntil = performance.now() + 500;
    invalidate();
  }

  const idleInterval = lowPower || software ? 1000 / 20 : 1000 / 26;
  function update(now: number) {
    frame = 0;
    const interval = now < boostUntil && !software ? 1000 / 60 : idleInterval;
    if (dirty || now - last >= interval) {
      if (active) seconds += Math.max(0, Math.min(0.08, (now - last) / 1000));
      last = now;
      if (dirty) track();
      dirty = false;
      drawing.draw(
        view,
        -0.19 + angle + Math.sin(seconds * 0.39) * 0.115,
        0.1 + tilt + Math.sin(seconds * 0.27) * 0.028,
        seconds,
      );
    }
    if (active) schedule();
  }

  function sync() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = performance.now();
    invalidate();
  }

  const size = new ResizeObserver(resize);
  const palette = new MutationObserver(theme);
  theme();
  resize();
  palette.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  size.observe(canvas);
  size.observe(layer);
  size.observe(plate);
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", sync);

  return {
    software,
    play(enabled: boolean) {
      if (active === enabled) return;
      active = enabled;
      sync();
    },
    rotate(dx: number, dy: number) {
      angle += dx;
      tilt = Math.max(-0.25, Math.min(0.28, tilt + dy));
      boostUntil = performance.now() + 500;
      invalidate();
    },
    reset() {
      angle = tilt = 0;
      invalidate();
    },
    pauseForContextLoss() {
      lost = true;
      sync();
    },
    restoreAfterContextLoss() {
      drawing = createDrawing(gl, head);
      if (plateData) drawing.setPlate(plateData);
      lost = false;
      theme();
      resize();
      sync();
    },
    dispose() {
      cancelAnimationFrame(frame);
      clearTimeout(rebuildTimer);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("scroll", onScroll);
      size.disconnect();
      palette.disconnect();
      drawing.dispose();
    },
  };
}
