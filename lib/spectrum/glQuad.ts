import { createGlTracker, createUniformCache } from '../viz/glContext.ts';

/**
 * Full-screen fragment-shader renderer on WebGL 1 (GLSL ES 1.00).
 * Tracks and deletes all GPU objects on dispose, handles context loss cleanly,
 * and avoids preserveDrawingBuffer overhead.
 */
type UniformValue = number | readonly number[];

export interface Quad {
  canvas: HTMLCanvasElement;
  uniform: (name: string, value: UniformValue) => void;
  lut: (name: string, unit: number, values: Uint8Array) => void;
  draw: () => void;
  resize: () => number;
  dispose: () => void;
}

const VERTEX = `attribute vec2 p; varying vec2 vUv;
void main() { vUv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) ?? 'shader');
  }
  return shader;
}

function setUniform(gl: WebGLRenderingContext, location: WebGLUniformLocation | null, value: UniformValue) {
  if (!location) return;
  if (typeof value === 'number') gl.uniform1f(location, value);
  else if (value.length === 2) gl.uniform2f(location, value[0], value[1]);
  else if (value.length === 3) gl.uniform3f(location, value[0], value[1], value[2]);
  else gl.uniform4f(location, value[0], value[1], value[2], value[3]);
}

export function createQuad(canvas: HTMLCanvasElement, fragment: string): Quad | null {
  const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: false });
  if (!gl) return null;
  const tracker = createGlTracker(gl, canvas);
  let program: WebGLProgram;
  try {
    program = tracker.program(gl.createProgram()!);
    const vs = tracker.shader(compile(gl, gl.VERTEX_SHADER, VERTEX));
    const fs = tracker.shader(compile(gl, gl.FRAGMENT_SHADER, `precision highp float;\nvarying vec2 vUv;\n${fragment}`));
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'link');
    gl.useProgram(program);
    const buffer = tracker.buffer(gl.createBuffer()!);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  } catch (error) {
    console.warn('[spectrum] shader', error);
    tracker.dispose();
    return null;
  }

  const at = createUniformCache(gl, program);
  return {
    canvas,
    uniform: (name, value) => {
      if (!gl.isContextLost()) setUniform(gl, at(name), value);
    },
    lut: (name, unit, values) => {
      if (gl.isContextLost()) return;
      const texture = tracker.texture(gl.createTexture()!);
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, values.length, 1, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, values);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(at(name), unit);
    },
    draw: () => {
      if (gl.isContextLost()) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    resize: () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(canvas.clientWidth * ratio));
      const h = Math.max(1, Math.round(canvas.clientHeight * ratio));
      if (canvas.width !== w) canvas.width = w;
      if (canvas.height !== h) canvas.height = h;
      return ratio;
    },
    dispose: tracker.dispose,
  };
}
