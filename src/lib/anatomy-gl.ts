import { Color, Euler, Matrix4, type BufferGeometry } from "three";
import type { spinalPlate } from "./spinal";

type GL = WebGL2RenderingContext;
type Plate = ReturnType<typeof spinalPlate>;

// Both passes use the same orthographic projection and linear-to-sRGB output.
const vertex = `#version 300 es
  layout(location = 0) in vec3 position;
  uniform mat4 projectionMatrix, modelViewMatrix;
`;
const fragment = `#version 300 es
  precision highp float;
  out vec4 pixel;
  vec3 srgb(vec3 c) {
    return mix(1.055 * pow(c, vec3(.41666)) - .055, c * 12.92, lessThanEqual(c, vec3(.0031308)));
  }
`;

function program(gl: GL, vs: string, fs: string) {
  const id = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex + vs],
    [gl.FRAGMENT_SHADER, fragment + fs],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(id, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(id);
  if (!gl.getProgramParameter(id, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(id);
    gl.deleteProgram(id);
    throw new Error(log || "Could not link anatomy shaders");
  }
  const locations = new Map<string, WebGLUniformLocation>();
  function uniform(name: string) {
    if (!locations.has(name)) locations.set(name, gl.getUniformLocation(id, name)!);
    return locations.get(name)!;
  }
  return {
    use: () => gl.useProgram(id),
    color: (name: string, hex: number) => gl.uniform3fv(uniform(name), new Color(hex).toArray()),
    scalar: (name: string, value: number) => gl.uniform1f(uniform(name), value),
    matrix: (name: string, value: Matrix4) =>
      gl.uniformMatrix4fv(uniform(name), false, value.elements),
    dispose: () => gl.deleteProgram(id),
  };
}

// The plate only needs indexed triangles and lines with float attributes.
// Capture the bindings once per geometry, including the element buffer.
function upload(gl: GL, geometry: BufferGeometry, lines = false) {
  const vao = gl.createVertexArray()!;
  gl.bindVertexArray(vao);
  const buffers: WebGLBuffer[] = [];
  function buffer(target: number, data: ArrayBufferView) {
    const id = gl.createBuffer()!;
    buffers.push(id);
    gl.bindBuffer(target, id);
    gl.bufferData(target, data, gl.STATIC_DRAW);
  }
  const names = lines ? ["position", "signal"] : ["position", "normal", "exposure"];
  names.forEach((name, location) => {
    const attribute = geometry.getAttribute(name);
    buffer(gl.ARRAY_BUFFER, attribute.array);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, attribute.itemSize, gl.FLOAT, false, 0, 0);
  });
  const indices = geometry.index!.array;
  buffer(gl.ELEMENT_ARRAY_BUFFER, indices);
  gl.bindVertexArray(null);
  const type = indices instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
  const mode = lines ? gl.LINES : gl.TRIANGLES;
  return {
    draw() {
      gl.bindVertexArray(vao);
      gl.drawElements(mode, indices.length, type, 0);
    },
    dispose() {
      gl.deleteVertexArray(vao);
      buffers.forEach((id) => gl.deleteBuffer(id));
    },
  };
}

const engraving = {
  vertexShader: `
    layout(location = 1) in vec3 normal;
    layout(location = 2) in float exposure;
    out vec3 n;
    out vec3 p;
    out float ambient;
    void main() {
      n=mat3(modelViewMatrix)*normal;
      p=position;
      ambient=exposure;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader: `
    uniform vec3 ink, paper;
    uniform float density, scroll;
    in vec3 n;
    in vec3 p;
    in float ambient;
    float grain(vec2 pt) {
      return fract(52.982 * fract(dot(pt,vec2(.06711056,.00583715))));
    }
    void main(){
      vec3 N=normalize(n);
      vec2 uv=gl_FragCoord.xy / density - vec2(0.,scroll);
      float shade=dot(N,normalize(vec3(-.55,.8,.58)))*.345+.5;
      shade*=mix(.12,1.,ambient);
      float rim=smoothstep(.04,.31,abs(N.z));
      float hatch=sin(uv.x*1.65 + uv.y*1.38 + p.z*.75);
      float crossHatch=sin(uv.y*2.35 - uv.x*.9 + p.z*.52);
      float dots=grain(uv*density);
      float tone=shade*.94 + (dots-.5)*.51 + hatch*.135 + crossHatch*.065;
      float relief=mix(smoothstep(.15,.64,tone),shade,.26);
      pixel=vec4(srgb(mix(ink,paper,relief*rim)),1.);
    }`,
};

const nerves = {
  vertexShader: `
    layout(location = 1) in vec4 signal;
    uniform float front;
    out vec4 info;
    out vec2 page;
    void main(){
      if (front < signal.y) {
        gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        return;
      }
      info=signal;
      page=vec2(position.x,-position.y);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader: `
    in vec4 info;
    in vec2 page;
    uniform float time, front, lengthY, margin;
    uniform vec3 red, ink;
    void main(){
      float reach=front-info.y-info.x*.94;
      if(reach<0.) discard;
      float wave=fract(time*.32-info.x*.007+info.z);
      float pulse=smoothstep(.86,.99,wave)*(1.-smoothstep(.99,1.,wave));
      float tip=1.-smoothstep(0.,13.,reach);
      float fire=max(pulse,tip);
      float fade=(1.-smoothstep(lengthY-44.,lengthY,page.y))
        *mix(1.,smoothstep(margin-7.,margin+10.,page.x),
          smoothstep(214.,292.,page.y)*(1.-smoothstep(lengthY-176.,lengthY-132.,page.y)));
      vec3 color=mix(ink,red,mix(step(.63,info.z)*.82,1.,fire));
      pixel=vec4(srgb(color),fade*(info.w+fire*.67)*smoothstep(0.,3.,reach));
    }`,
};

export type View = {
  width: number;
  height: number;
  x: number;
  y: number;
  density: number;
  scroll: number;
  front: number;
  length: number;
  margin: number;
};

export function createDrawing(gl: GL, head: BufferGeometry[]) {
  const print = program(gl, engraving.vertexShader, engraving.fragmentShader);
  const network = program(gl, nerves.vertexShader, nerves.fragmentShader);
  const brain = head.map((part) => upload(gl, part));
  // Conservative radius about the brainstem pivot, valid at every drag angle.
  const radius = Math.max(
    ...head.map((part) => {
      const { center, radius } = part.boundingSphere!;
      return (
        center
          .clone()
          .setY(center.y + 37)
          .length() + radius
      );
    }),
  );
  const rotation = new Euler(0, 0, -0.055, "YXZ");
  const pivot = new Matrix4().makeTranslation(0, 37, 0);
  const headView = new Matrix4();
  const base = new Matrix4();
  const projection = new Matrix4();
  let stem: ReturnType<typeof upload> | undefined;
  let bands: ReturnType<typeof uploadBand>[] = [];

  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.enable(gl.CULL_FACE);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  function uploadBand(geometry: BufferGeometry) {
    const { min, max } = geometry.boundingBox!;
    return { ...upload(gl, geometry, true), top: -max.y, bottom: -min.y, depth: min.z + max.z };
  }

  function clearPlate() {
    stem?.dispose();
    bands.forEach((band) => band.dispose());
  }

  return {
    theme(dark: boolean) {
      print.use();
      print.color("ink", dark ? 0x13110f : 0x241f1a);
      print.color("paper", dark ? 0xf2dfbe : 0xfffaf0);
      network.use();
      network.color("ink", dark ? 0xedd4b3 : 0x38271f);
      network.color("red", dark ? 0xff855e : 0xdd3916);
    },
    setPlate(plate: Plate) {
      clearPlate();
      stem = upload(gl, plate.stem);
      // Back to front for alpha blending. The bands only translate on scroll.
      bands = plate.networks.map(uploadBand).sort((a, b) => a.depth - b.depth);
    },
    draw(view: View, yaw: number, pitch: number, seconds: number) {
      const { x, y, width, height } = view;
      projection.makeOrthographic(0, width, 0, -height, 1, 850);
      base.makeTranslation(x, y, -420);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      print.use();
      print.matrix("projectionMatrix", projection);
      print.scalar("density", view.density);
      print.scalar("scroll", view.scroll);
      if (Math.abs(y - 37 + height / 2) <= radius + height / 2) {
        rotation.x = pitch;
        rotation.y = yaw;
        headView
          .makeRotationFromEuler(rotation)
          .setPosition(x, y - 37, -420)
          .multiply(pivot);
        print.matrix("modelViewMatrix", headView);
        for (const part of brain) part.draw();
      }
      print.matrix("modelViewMatrix", base);
      stem?.draw();

      gl.enable(gl.BLEND);
      gl.depthMask(false);
      network.use();
      network.matrix("projectionMatrix", projection);
      network.matrix("modelViewMatrix", base);
      network.scalar("time", seconds);
      network.scalar("front", view.front);
      network.scalar("lengthY", view.length);
      network.scalar("margin", view.margin);
      for (const band of bands) {
        if (band.bottom >= y && band.top <= y + height) band.draw();
      }
    },
    dispose() {
      clearPlate();
      brain.forEach((part) => part.dispose());
      gl.bindVertexArray(null);
      gl.useProgram(null);
      print.dispose();
      network.dispose();
    },
  };
}
