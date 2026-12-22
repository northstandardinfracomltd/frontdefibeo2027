import React, { useEffect, useRef } from 'react';

interface PorcelainMarbleShaderCanvasProps {
  className?: string;
}

const VERTEX_SHADER_GL2 = `#version 300 es
in vec2 a_position;
out vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER_GL2 = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 fragColor;

uniform vec2 u_resolution;
uniform float u_time;

// 2D Simplex Noise
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

float snoise(vec2 v) {
  const vec4 C = vec4(
    0.211324865405187,
    0.366025403784439,
    -0.577350269189626,
    0.024390243902439
  );
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x  = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);

  // Broad, organic porcelain-marbling scale matching reference image
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0) * 1.65;
  float t = u_time * 0.14;

  // Fluid slow domain warp for flowing ink-in-water veins
  vec2 warp = vec2(
    snoise(p * 0.72 + vec2(t * 0.34, -t * 0.24)),
    snoise(p * 0.72 + vec2(3.4, 2.1) + vec2(-t * 0.28, t * 0.31))
  );
  vec2 wp = p + warp * 0.55;

  // Smooth 2.5-octave organic field producing bold sweeping bands & pooled ink islands
  float h = 0.68 * snoise(wp * 0.92 + vec2(t * 0.14, t * 0.09))
          + 0.24 * snoise(wp * 1.85 + vec2(-t * 0.16, t * 0.13))
          + 0.08 * snoise(wp * 3.10 + vec2(t * 0.10, -t * 0.12));

  // Wide, bold ink-ribbon intervals (~3.8 bands across field)
  float bands = h * 3.85;
  float d = abs(fract(bands + 0.5) - 0.5);

  // Soft watercolor / diffused-ink falloff (wide soft bleed + rich cobalt core)
  float bleedHalo = 1.0 - smoothstep(0.08, 0.28, d);
  float inkCore   = 1.0 - smoothstep(0.035, 0.145, d);

  // Soft secondary wash in low-lying pockets (creates subtle pale blue watercolor clouds)
  float wash = smoothstep(0.22, 0.65, snoise(wp * 1.15 - vec2(t * 0.1, t * 0.15))) * 0.22;

  // Softened low-contrast porcelain-and-slate-blue marbling palette
  vec3 cPorcelain = vec3(0.933, 0.925, 0.886); // #EEECE2
  vec3 cSoftBlue  = vec3(0.755, 0.785, 0.845); // softer mist blue
  vec3 cMidCobalt = vec3(0.545, 0.615, 0.755); // muted slate cobalt
  vec3 cDeepInk   = vec3(0.415, 0.505, 0.685); // softened denim cobalt

  // Gentle vertical ink dissolution toward the bottom edge
  float verticalInk = smoothstep(0.05, 0.44, uv.y);
  float upperBoost  = smoothstep(0.15, 0.82, uv.y);

  // Layer soft watercolor wash -> diffused halo -> softened cobalt vein
  vec3 col = mix(cPorcelain, cSoftBlue, clamp(wash * 0.75 * verticalInk, 0.0, 1.0));
  col = mix(col, cSoftBlue, clamp(bleedHalo * 0.52 * verticalInk, 0.0, 1.0));
  vec3 veinTone = mix(cMidCobalt, cDeepInk, upperBoost * 0.85);
  col = mix(col, veinTone, clamp(inkCore * 0.68 * verticalInk, 0.0, 1.0));

  // Clean smooth fade to pure porcelain cream at the very bottom
  float bottomFade = smoothstep(0.04, 0.24, uv.y);
  col = mix(cPorcelain, col, bottomFade);

  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

const VERTEX_SHADER_GL1 = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER_GL1 = `
precision highp float;

varying vec2 v_uv;
uniform vec2 u_resolution;
uniform float u_time;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x  = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0) * 1.65;
  float t = u_time * 0.14;

  vec2 warp = vec2(
    snoise(p * 0.72 + vec2(t * 0.34, -t * 0.24)),
    snoise(p * 0.72 + vec2(3.4, 2.1) + vec2(-t * 0.28, t * 0.31))
  );
  vec2 wp = p + warp * 0.55;

  float h = 0.68 * snoise(wp * 0.92 + vec2(t * 0.14, t * 0.09))
          + 0.24 * snoise(wp * 1.85 + vec2(-t * 0.16, t * 0.13))
          + 0.08 * snoise(wp * 3.10 + vec2(t * 0.10, -t * 0.12));

  float bands = h * 3.85;
  float d = abs(fract(bands + 0.5) - 0.5);

  float bleedHalo = 1.0 - smoothstep(0.08, 0.28, d);
  float inkCore   = 1.0 - smoothstep(0.035, 0.145, d);
  float wash = smoothstep(0.22, 0.65, snoise(wp * 1.15 - vec2(t * 0.1, t * 0.15))) * 0.22;

  vec3 cPorcelain = vec3(0.933, 0.925, 0.886);
  vec3 cSoftBlue  = vec3(0.755, 0.785, 0.845);
  vec3 cMidCobalt = vec3(0.545, 0.615, 0.755);
  vec3 cDeepInk   = vec3(0.415, 0.505, 0.685);

  float verticalInk = smoothstep(0.05, 0.44, uv.y);
  float upperBoost  = smoothstep(0.15, 0.82, uv.y);

  vec3 col = mix(cPorcelain, cSoftBlue, clamp(wash * 0.75 * verticalInk, 0.0, 1.0));
  col = mix(col, cSoftBlue, clamp(bleedHalo * 0.52 * verticalInk, 0.0, 1.0));
  vec3 veinTone = mix(cMidCobalt, cDeepInk, upperBoost * 0.85);
  col = mix(col, veinTone, clamp(inkCore * 0.68 * verticalInk, 0.0, 1.0));

  float bottomFade = smoothstep(0.04, 0.24, uv.y);
  col = mix(cPorcelain, col, bottomFade);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

function compileShader(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export const PorcelainMarbleShaderCanvas: React.FC<PorcelainMarbleShaderCanvasProps> = ({
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let gl: WebGLRenderingContext | WebGL2RenderingContext | null =
      canvas.getContext('webgl2', { antialias: true, alpha: false });
    let isWebGL2 = Boolean(gl);

    if (!gl) {
      gl = canvas.getContext('webgl', { antialias: true, alpha: false });
      isWebGL2 = false;
    }

    if (!gl) return;

    const vs = compileShader(
      gl,
      gl.VERTEX_SHADER,
      isWebGL2 ? VERTEX_SHADER_GL2 : VERTEX_SHADER_GL1
    );
    const fs = compileShader(
      gl,
      gl.FRAGMENT_SHADER,
      isWebGL2 ? FRAGMENT_SHADER_GL2 : FRAGMENT_SHADER_GL1
    );
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    gl.useProgram(program);

    const posBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const resLoc = gl.getUniformLocation(program, 'u_resolution');
    const timeLoc = gl.getUniformLocation(program, 'u_time');

    const resize = () => {
      if (!canvas || !gl) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width * dpr));
      const h = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(resLoc, w, h);
    };

    resize();

    let isVisible = true;
    let rafId: number | null = null;
    const startTime = performance.now();

    const renderFrame = (now: number) => {
      if (!gl) return;
      const elapsed = prefersReducedMotion ? 5.5 : (now - startTime) * 0.001;
      gl.uniform1f(timeLoc, elapsed);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!prefersReducedMotion && isVisible) {
        rafId = window.requestAnimationFrame(renderFrame);
      } else {
        rafId = null;
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (prefersReducedMotion || !isVisible) {
        renderFrame(performance.now());
      }
    });
    resizeObserver.observe(canvas);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisible = entry ? entry.isIntersecting : true;
        if (isVisible && !prefersReducedMotion && rafId === null) {
          rafId = window.requestAnimationFrame(renderFrame);
        }
      },
      { threshold: 0.02 }
    );
    intersectionObserver.observe(canvas);

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      gl?.deleteBuffer(posBuffer);
      gl?.deleteShader(vs);
      gl?.deleteShader(fs);
      gl?.deleteProgram(program);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`w-full h-full block ${className}`}
    />
  );
};
