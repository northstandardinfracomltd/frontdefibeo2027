import React, { useEffect, useRef } from 'react';

interface HeroMagentaGrainCanvasProps {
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

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.52;
  for (int i = 0; i < 4; i++) {
    value += amp * snoise(p);
    p = p * 2.02 + vec2(1.7, 9.2);
    amp *= 0.5;
  }
  return value;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);

  // Tactile risograph / analog grain coordinate jitter (static in screen space so it never buzzes)
  vec2 px = floor(gl_FragCoord.xy);
  float g1 = hash12(px);
  float g2 = hash12(px + vec2(37.2, 91.7));
  float gFine = (g1 + g2 - 1.0); // triangular distribution [-1, 1] for authentic analog grain

  // Slight stochastic coordinate scatter gives the velvety spray-grain transitions from the reference
  vec2 scatter = vec2(g1 - 0.5, g2 - 0.5) * 0.042;
  vec2 p = (uv - 0.5 + scatter) * vec2(aspect, 1.0) * 1.18;

  // Slow, serene organic drift (starts immediately via pre-warmed initialPhase)
  float t = u_time * 0.05;

  // 2-stage fluid domain warp producing billowing cloth-like velvet folds
  vec2 q = vec2(
    fbm(p * 0.85 + vec2(t * 0.52, -t * 0.34)),
    fbm(p * 0.85 + vec2(5.2, 1.3) + vec2(-t * 0.38, t * 0.44))
  );

  vec2 r = vec2(
    fbm(p * 1.05 + q * 0.95 + vec2(1.7, 9.2) + vec2(t * 0.28, t * 0.22)),
    fbm(p * 1.05 + q * 0.95 + vec2(8.3, 2.8) + vec2(-t * 0.24, -t * 0.30))
  );

  float field = fbm(p * 0.95 + r * 0.88);
  // Subtle compositional bias matching reference: deeper velvet plum pools upper-left/top, luminous orchid billows lower-left & right
  float composition = (0.5 - uv.y) * 0.28 + (uv.x - 0.35) * 0.14;
  float v = clamp(field * 0.62 + 0.50 + composition + gFine * 0.14, 0.0, 1.0);

  // Palette in requested deep indigo & electric royal blue tones (#1D0245, #091659, #1A2F9B, #375BFF)
  vec3 cDeepIndigo   = vec3(0.114, 0.008, 0.271); // #1D0245
  vec3 cMidnightNavy = vec3(0.035, 0.086, 0.349); // #091659
  vec3 cRoyalCobalt  = vec3(0.102, 0.184, 0.608); // #1A2F9B
  vec3 cElectricBlue = vec3(0.216, 0.357, 1.000); // #375BFF
  vec3 cFrostedGlow  = vec3(0.475, 0.580, 1.000); // luminous crest derived from #375BFF

  vec3 col = mix(cDeepIndigo, cMidnightNavy, smoothstep(0.06, 0.30, v));
  col = mix(col, cRoyalCobalt, smoothstep(0.26, 0.54, v));
  col = mix(col, cElectricBlue, smoothstep(0.50, 0.78, v));
  col = mix(col, cFrostedGlow, smoothstep(0.79, 0.99, v));

  // Crisp stippled film-grain luminosity texture matching the tactile print finish
  float microGrain = (hash12(px * 1.0 + vec2(13.1, 7.9)) - 0.5) * 0.145;
  float coarseSpeck = (hash12(floor(px * 0.5) + vec2(5.3, 19.7)) - 0.5) * 0.055;
  col += (microGrain + coarseSpeck) * vec3(0.86, 0.94, 1.12);

  // Subtle deep indigo readability vignette behind upper-left header & title
  float topLeftShade = smoothstep(0.0, 0.72, length((uv - vec2(0.28, 0.62)) * vec2(1.0, 1.25)));
  col = mix(col * 0.86, col, 0.35 + 0.65 * topLeftShade);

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

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.52;
  for (int i = 0; i < 4; i++) {
    value += amp * snoise(p);
    p = p * 2.02 + vec2(1.7, 9.2);
    amp *= 0.5;
  }
  return value;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);

  vec2 px = floor(gl_FragCoord.xy);
  float g1 = hash12(px);
  float g2 = hash12(px + vec2(37.2, 91.7));
  float gFine = (g1 + g2 - 1.0);

  vec2 scatter = vec2(g1 - 0.5, g2 - 0.5) * 0.042;
  vec2 p = (uv - 0.5 + scatter) * vec2(aspect, 1.0) * 1.18;

  float t = u_time * 0.05;

  vec2 q = vec2(
    fbm(p * 0.85 + vec2(t * 0.52, -t * 0.34)),
    fbm(p * 0.85 + vec2(5.2, 1.3) + vec2(-t * 0.38, t * 0.44))
  );

  vec2 r = vec2(
    fbm(p * 1.05 + q * 0.95 + vec2(1.7, 9.2) + vec2(t * 0.28, t * 0.22)),
    fbm(p * 1.05 + q * 0.95 + vec2(8.3, 2.8) + vec2(-t * 0.24, -t * 0.30))
  );

  float field = fbm(p * 0.95 + r * 0.88);
  float composition = (0.5 - uv.y) * 0.28 + (uv.x - 0.35) * 0.14;
  float v = clamp(field * 0.62 + 0.50 + composition + gFine * 0.14, 0.0, 1.0);

  vec3 cDeepIndigo   = vec3(0.114, 0.008, 0.271);
  vec3 cMidnightNavy = vec3(0.035, 0.086, 0.349);
  vec3 cRoyalCobalt  = vec3(0.102, 0.184, 0.608);
  vec3 cElectricBlue = vec3(0.216, 0.357, 1.000);
  vec3 cFrostedGlow  = vec3(0.475, 0.580, 1.000);

  vec3 col = mix(cDeepIndigo, cMidnightNavy, smoothstep(0.06, 0.30, v));
  col = mix(col, cRoyalCobalt, smoothstep(0.26, 0.54, v));
  col = mix(col, cElectricBlue, smoothstep(0.50, 0.78, v));
  col = mix(col, cFrostedGlow, smoothstep(0.79, 0.99, v));

  float microGrain = (hash12(px * 1.0 + vec2(13.1, 7.9)) - 0.5) * 0.145;
  float coarseSpeck = (hash12(floor(px * 0.5) + vec2(5.3, 19.7)) - 0.5) * 0.055;
  col += (microGrain + coarseSpeck) * vec3(0.86, 0.94, 1.12);

  float topLeftShade = smoothstep(0.0, 0.72, length((uv - vec2(0.28, 0.62)) * vec2(1.0, 1.25)));
  col = mix(col * 0.86, col, 0.35 + 0.65 * topLeftShade);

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

export const HeroMagentaGrainCanvas: React.FC<HeroMagentaGrainCanvasProps> = ({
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
      canvas.getContext('webgl2', { antialias: false, alpha: false });
    let isWebGL2 = Boolean(gl);

    if (!gl) {
      gl = canvas.getContext('webgl', { antialias: false, alpha: false });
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
    const initialPhase = 14.0;

    const drawFrame = (now: number) => {
      if (!gl) return;
      const elapsed = prefersReducedMotion
        ? initialPhase
        : initialPhase + (now - startTime) * 0.001;
      gl.uniform1f(timeLoc, elapsed);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const renderFrame = (now: number) => {
      drawFrame(now);
      if (!prefersReducedMotion && isVisible) {
        rafId = window.requestAnimationFrame(renderFrame);
      } else {
        rafId = null;
      }
    };

    // Draw frame 0 synchronously so motion and texture are live immediately
    drawFrame(startTime);

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (prefersReducedMotion || !isVisible) {
        drawFrame(performance.now());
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
      { threshold: 0.01 }
    );
    intersectionObserver.observe(canvas);

    if (!prefersReducedMotion) {
      rafId = window.requestAnimationFrame(renderFrame);
    }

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
      className={`pointer-events-none absolute inset-0 w-full h-full block ${className}`}
    />
  );
};
