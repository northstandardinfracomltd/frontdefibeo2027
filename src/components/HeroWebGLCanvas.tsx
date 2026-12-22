import React, { useEffect, useRef } from 'react';

interface HeroWebGLCanvasProps {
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

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);

  // Broad, fluid landscape scale matching the Defibeo login topographic cobalt ocean
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0) * 1.9;
  float t = u_time * 0.13;

  // First fluid domain warp
  vec2 w1 = vec2(
    snoise(p * 0.62 + vec2(t * 0.34, -t * 0.22)),
    snoise(p * 0.62 + vec2(5.1, 2.3) + vec2(-t * 0.25, t * 0.28))
  );

  // Subtle secondary organic swirl
  vec2 w2 = vec2(
    snoise((p + w1 * 0.55) * 1.05 + vec2(-t * 0.18, t * 0.21)),
    snoise((p + w1 * 0.55) * 1.05 + vec2(3.7, 7.4) + vec2(t * 0.22, -t * 0.16))
  );

  vec2 wp = p + w1 * 0.48 + w2 * 0.24;

  // Flowing marbled elevation field
  float h1 = snoise(wp * 0.85 + vec2(t * 0.12, t * 0.07));
  float h2 = snoise(wp * 1.72 + vec2(-t * 0.14, t * 0.11));
  float h3 = snoise(wp * 3.15 + vec2(t * 0.09, -t * 0.12));
  float h = 0.62 * h1 + 0.27 * h2 + 0.11 * h3;

  // Fine topographic iso-contours with crisp antialiasing
  float bands = h * 11.5;
  float fw = max(fwidth(bands), 0.0022);
  float d = abs(fract(bands + 0.5) - 0.5);
  float halfWidth = max(0.028, fw * 0.62);
  float line = 1.0 - smoothstep(halfWidth - fw * 0.75, halfWidth + fw * 0.75, d);

  // Soft cobalt cloud glow under the contour ridges
  float cloud = smoothstep(-0.55, 0.72, 0.7 * h1 + 0.3 * h2);
  float ridgeGlow = smoothstep(0.15, 0.85, h * 0.5 + 0.5);

  // Exact Defibeo Hero #061842 navy -> rich cobalt swirls -> luminous electric-blue contours
  vec3 cHeroBg      = vec3(0.0235, 0.0941, 0.2588); // #061842
  vec3 cDeepIndigo  = vec3(0.0627, 0.1608, 0.4314); // #10296E
  vec3 cCobaltWave  = vec3(0.1255, 0.2824, 0.6902); // #2048B0
  vec3 cContourMid  = vec3(0.2196, 0.4157, 0.8902); // #386AE3
  vec3 cContourHi   = vec3(0.4157, 0.6078, 0.9922); // #6A9BFD

  // Marbled cobalt body
  vec3 body = mix(cHeroBg, cDeepIndigo, smoothstep(0.05, 0.65, cloud));
  body = mix(body, cCobaltWave, smoothstep(0.48, 0.96, cloud) * 0.72);

  // Blend crisp flowing topographic contour filaments over the cobalt field
  vec3 lineCol = mix(cContourMid, cContourHi, clamp(ridgeGlow * 0.85, 0.0, 1.0));
  vec3 waveField = mix(body, lineCol, line * (0.34 + 0.48 * cloud));

  // Seamless vertical reveal: calm solid #061842 at top, lush animated cobalt waves across lower ~68%
  float reveal = smoothstep(0.86, 0.22, uv.y);
  // Subtle organic undulating top horizon so the transition never looks like a straight line
  float organicHorizon = smoothstep(0.88 + h1 * 0.08, 0.20 + h1 * 0.06, uv.y);
  float mask = mix(reveal, organicHorizon, 0.65);

  vec3 col = mix(cHeroBg, waveField, mask);

  // Subtle ambient film grain for tactile Kite-like shader polish
  float grain = (hash12(gl_FragCoord.xy + fract(u_time * 7.7) * 100.0) - 0.5) * 0.018;
  col += grain * (0.25 + 0.75 * mask);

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
#ifdef GL_OES_standard_derivatives
#extension GL_OES_standard_derivatives : enable
#endif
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

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0) * 1.9;
  float t = u_time * 0.13;

  vec2 w1 = vec2(
    snoise(p * 0.62 + vec2(t * 0.34, -t * 0.22)),
    snoise(p * 0.62 + vec2(5.1, 2.3) + vec2(-t * 0.25, t * 0.28))
  );
  vec2 w2 = vec2(
    snoise((p + w1 * 0.55) * 1.05 + vec2(-t * 0.18, t * 0.21)),
    snoise((p + w1 * 0.55) * 1.05 + vec2(3.7, 7.4) + vec2(t * 0.22, -t * 0.16))
  );
  vec2 wp = p + w1 * 0.48 + w2 * 0.24;

  float h1 = snoise(wp * 0.85 + vec2(t * 0.12, t * 0.07));
  float h2 = snoise(wp * 1.72 + vec2(-t * 0.14, t * 0.11));
  float h3 = snoise(wp * 3.15 + vec2(t * 0.09, -t * 0.12));
  float h = 0.62 * h1 + 0.27 * h2 + 0.11 * h3;

  float bands = h * 11.5;
  #ifdef GL_OES_standard_derivatives
    float fw = max(fwidth(bands), 0.0022);
  #else
    float fw = 0.024;
  #endif
  float d = abs(fract(bands + 0.5) - 0.5);
  float halfWidth = max(0.028, fw * 0.62);
  float line = 1.0 - smoothstep(halfWidth - fw * 0.75, halfWidth + fw * 0.75, d);

  float cloud = smoothstep(-0.55, 0.72, 0.7 * h1 + 0.3 * h2);
  float ridgeGlow = smoothstep(0.15, 0.85, h * 0.5 + 0.5);

  vec3 cHeroBg      = vec3(0.0235, 0.0941, 0.2588);
  vec3 cDeepIndigo  = vec3(0.0627, 0.1608, 0.4314);
  vec3 cCobaltWave  = vec3(0.1255, 0.2824, 0.6902);
  vec3 cContourMid  = vec3(0.2196, 0.4157, 0.8902);
  vec3 cContourHi   = vec3(0.4157, 0.6078, 0.9922);

  vec3 body = mix(cHeroBg, cDeepIndigo, smoothstep(0.05, 0.65, cloud));
  body = mix(body, cCobaltWave, smoothstep(0.48, 0.96, cloud) * 0.72);
  vec3 lineCol = mix(cContourMid, cContourHi, clamp(ridgeGlow * 0.85, 0.0, 1.0));
  vec3 waveField = mix(body, lineCol, line * (0.34 + 0.48 * cloud));

  float reveal = smoothstep(0.86, 0.22, uv.y);
  float organicHorizon = smoothstep(0.88 + h1 * 0.08, 0.20 + h1 * 0.06, uv.y);
  float mask = mix(reveal, organicHorizon, 0.65);

  vec3 col = mix(cHeroBg, waveField, mask);
  float grain = (hash12(gl_FragCoord.xy + fract(u_time * 7.7) * 100.0) - 0.5) * 0.018;
  col += grain * (0.25 + 0.75 * mask);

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

export const HeroWebGLCanvas: React.FC<HeroWebGLCanvasProps> = ({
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
      if (gl) {
        gl.getExtension('OES_standard_derivatives');
      }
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
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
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
      const elapsed = prefersReducedMotion ? 6.0 : (now - startTime) * 0.001;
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
