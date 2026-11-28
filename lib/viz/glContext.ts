/**
 * Shared WebGL 1/2 resource tracker and uniform location cache.
 * Ensures shaders, buffers, textures and framebuffers are deleted cleanly
 * before releasing the GPU context, and prevents uncached getUniformLocation stalls.
 */
export type AnyGL = WebGLRenderingContext | WebGL2RenderingContext;

export function createUniformCache(gl: AnyGL, program: WebGLProgram) {
  const cache = new Map<string, WebGLUniformLocation | null>();
  return (name: string): WebGLUniformLocation | null => {
    if (!cache.has(name)) cache.set(name, gl.getUniformLocation(program, name));
    return cache.get(name) ?? null;
  };
}

export interface GlTracker {
  program: (p: WebGLProgram) => WebGLProgram;
  shader: (s: WebGLShader) => WebGLShader;
  buffer: (b: WebGLBuffer) => WebGLBuffer;
  texture: (t: WebGLTexture) => WebGLTexture;
  framebuffer: (f: WebGLFramebuffer) => WebGLFramebuffer;
  vao: (v: WebGLVertexArrayObject) => WebGLVertexArrayObject;
  dispose: () => void;
}

export function createGlTracker(gl: AnyGL, canvas: HTMLCanvasElement): GlTracker {
  const programs: WebGLProgram[] = [];
  const shaders: WebGLShader[] = [];
  const buffers: WebGLBuffer[] = [];
  const textures: WebGLTexture[] = [];
  const framebuffers: WebGLFramebuffer[] = [];
  const vaos: WebGLVertexArrayObject[] = [];

  const onLost = (event: Event) => {
    event.preventDefault();
  };
  canvas.addEventListener('webglcontextlost', onLost, false);

  return {
    program: (p) => { programs.push(p); return p; },
    shader: (s) => { shaders.push(s); return s; },
    buffer: (b) => { buffers.push(b); return b; },
    texture: (t) => { textures.push(t); return t; },
    framebuffer: (f) => { framebuffers.push(f); return f; },
    vao: (v) => { vaos.push(v); return v; },
    dispose: () => {
      canvas.removeEventListener('webglcontextlost', onLost, false);
      if (!gl.isContextLost()) {
        for (const f of framebuffers) gl.deleteFramebuffer(f);
        for (const t of textures) gl.deleteTexture(t);
        for (const b of buffers) gl.deleteBuffer(b);
        for (const s of shaders) gl.deleteShader(s);
        for (const p of programs) gl.deleteProgram(p);
        if ('deleteVertexArray' in gl) {
          for (const v of vaos) gl.deleteVertexArray(v);
        }
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    },
  };
}
