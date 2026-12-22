import React, { useEffect, useRef } from 'react';

export type PixelArtVariant = 'sky-radiate' | 'indigo-dither' | 'forest-dither';

interface PixelArtCanvasProps {
  variant: PixelArtVariant;
  className?: string;
}

// 8x8 Bayer ordered dithering threshold matrix normalized to [0, 1)
const BAYER_8X8_RAW = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
];
const BAYER_8X8 = BAYER_8X8_RAW.map((row) => row.map((v) => (v + 0.5) / 64));

function hash2D(x: number, y: number, seed: number): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function valueNoise(x: number, y: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = smoothstep(x - xi);
  const yf = smoothstep(y - yi);

  const v00 = hash2D(xi, yi, seed);
  const v10 = hash2D(xi + 1, yi, seed);
  const v01 = hash2D(xi, yi + 1, seed);
  const v11 = hash2D(xi + 1, yi + 1, seed);

  const i1 = v00 + (v10 - v00) * xf;
  const i2 = v01 + (v11 - v01) * xf;
  return i1 + (i2 - i1) * yf;
}

function fbm(x: number, y: number, seed: number, octaves = 4): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    value += amp * valueNoise(x * freq, y * freq, seed + i * 31);
    norm += amp;
    freq *= 2.03;
    amp *= 0.5;
  }
  return value / norm;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

/**
 * DIV 5 (Top Banner): Fine crisp #9fc9ea pixel stipple clouds radiating across #dbebfa sky
 * Matches exact diagonal sweeping stipple pattern & palette sampled from UI_a5bf671b.png
 */
function renderSkyRadiate(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const img = ctx.createImageData(w, h);
  const data = img.data;

  const cSky = hexToRgb('#dbebfa');
  const cSkyBright = hexToRgb('#e1effc');
  const cDotLight = hexToRgb('#b6d7f2');
  const cDotMain = hexToRgb('#9fc9ea');
  const cDotDeep = hexToRgb('#93c2e8');

  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;

      // Domain-warped organic cloud waves
      const wx = fbm(nx * 3.1 + 0.7, ny * 2.1 + 1.4, 17, 3) - 0.5;
      const wy = fbm(nx * 3.1 + 4.2, ny * 2.1 + 2.9, 29, 3) - 0.5;
      const cloud = fbm(nx * 3.8 + wx * 1.15, ny * 2.4 + wy * 1.15, 53, 4);
      const micro = fbm(nx * 9.5, ny * 5.5, 83, 2);

      // Sculpt density map strictly matching UI_a5bf671b.png:
      // 1. Dense sweeping pixel spray from bottom-left (x=0..0.45, y=0.55..1.0)
      const bottomLeftSpray = Math.exp(
        -((nx - 0.17) ** 2 / 0.085 + (ny - 0.84) ** 2 / 0.14)
      );
      // 2. Sweeping upper-right/mid-right cloud arc (x=0.55..0.98, y=0.22..0.72)
      const rightArcSpray = Math.exp(
        -((nx - 0.84) ** 2 / 0.07 + (ny - 0.48) ** 2 / 0.12)
      );
      // 3. Upper-center-left bridge wave (x=0.18..0.52, y=0.05..0.38)
      const topLeftBridge = Math.exp(
        -((nx - 0.28) ** 2 / 0.055 + (ny - 0.12) ** 2 / 0.06)
      );
      // 4. Lower-middle-right clearing (clean #dbebfa at bottom-right & top-right corner)
      const bottomRightClear = Math.exp(
        -((nx - 0.86) ** 2 / 0.06 + (ny - 0.9) ** 2 / 0.07)
      );
      const upperLeftClear = Math.exp(
        -((nx - 0.08) ** 2 / 0.035 + (ny - 0.32) ** 2 / 0.06)
      );
      // 5. Gentle clearing around the centered icon cloud so black icons stay ultra-crisp
      const centerSoft = Math.exp(
        -((nx - 0.5) ** 2 / 0.045 + (ny - 0.48) ** 2 / 0.065)
      );

      let density =
        cloud * 0.48 +
        micro * 0.12 +
        bottomLeftSpray * 0.62 +
        rightArcSpray * 0.52 +
        topLeftBridge * 0.36 -
        bottomRightClear * 0.45 -
        upperLeftClear * 0.28 -
        centerSoft * 0.24 -
        0.16;

      density = clamp01(density);

      // Fine crisp stochastic + ordered pixel stippling (authentic non-grid-artefact spray)
      const bayer = BAYER_8X8[y & 7][x & 7];
      const rnd = hash2D(x, y, 419);
      const rnd2 = hash2D(x, y, 733);
      const threshold = rnd * 0.72 + bayer * 0.28;

      let rgb: [number, number, number] = cSky;
      if (density > 0.16 && threshold < Math.pow(density, 1.35) * 0.92) {
        if (density > 0.62 && rnd2 > 0.45) {
          rgb = cDotDeep;
        } else if (density > 0.34 || rnd2 > 0.38) {
          rgb = cDotMain;
        } else {
          rgb = cDotLight;
        }
      } else if (density < 0.14 && rnd > 0.86) {
        rgb = cSkyBright;
      }

      const idx = (y * w + x) * 4;
      data[idx] = rgb[0];
      data[idx + 1] = rgb[1];
      data[idx + 2] = rgb[2];
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
}

/**
 * DIV 5 (Bottom Left +15M): Deep midnight indigo (#1d0f48), glowing teal-petrol contour bands
 * (#038078 / #1b6976), and dusty mauve-lavender waves (#6f5e8d / #a795c6) with crisp Bayer dithering.
 */
function renderIndigoDither(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const img = ctx.createImageData(w, h);
  const data = img.data;

  const cIndigoDark = hexToRgb('#1a0e44');
  const cIndigoMid = hexToRgb('#241657');
  const cTealDark = hexToRgb('#135867');
  const cTealBright = hexToRgb('#05827a');
  const cMauveMid = hexToRgb('#6f5e8d');
  const cLavender = hexToRgb('#9c8cbe');
  const cLavenderBright = hexToRgb('#aea0cc');

  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;

      // Swirling organic domain warp
      const wx = fbm(nx * 2.5 + 1.4, ny * 2.5 + 0.8, 211, 3) - 0.5;
      const wy = fbm(nx * 2.5 + 5.2, ny * 2.5 + 3.1, 227, 3) - 0.5;
      const n = fbm(nx * 2.4 + wx * 1.25, ny * 2.4 + wy * 1.25, 241, 4);

      // Exact spatial composition from UI_a5bf671b.png:
      // Bright lavender hills: top-center-right, top-left edge, mid-left wave, bottom-right hill
      const topCenterRight = Math.exp(-((nx - 0.65) ** 2 / 0.12 + (ny - 0.08) ** 2 / 0.032));
      const topLeftTip = Math.exp(-((nx - 0.06) ** 2 / 0.018 + (ny - 0.06) ** 2 / 0.035));
      const midLeftRibbon = Math.exp(-((nx - 0.16) ** 2 / 0.06 + (ny - 0.56) ** 2 / 0.025));
      const bottomRightHill = Math.exp(-((nx - 0.72) ** 2 / 0.13 + (ny - 0.9) ** 2 / 0.042));

      // Deep dark indigo sweep through upper-center, middle-right, and lower-left
      const centerDark = Math.exp(-((nx - 0.55) ** 2 / 0.18 + (ny - 0.44) ** 2 / 0.075));
      const lowerLeftDark = Math.exp(-((nx - 0.14) ** 2 / 0.065 + (ny - 0.88) ** 2 / 0.065));

      let field =
        n * 0.58 +
        topCenterRight * 0.68 +
        topLeftTip * 0.52 +
        midLeftRibbon * 0.44 +
        bottomRightHill * 0.72 -
        centerDark * 0.46 -
        lowerLeftDark * 0.42 -
        0.1;

      field = clamp01(field);

      const bayer = BAYER_8X8[y & 7][x & 7];
      const rnd = hash2D(x, y, 509);
      const t = bayer * 0.78 + rnd * 0.22;

      let rgb: [number, number, number] = cIndigoDark;

      // Key signature of reference UI:
      // Low field (<0.34) = Deep midnight indigo
      // Boundary band (0.34..0.52) = Glowing ocean teal/petrol contour rim!
      // High field (>0.52) = Dusty mauve -> bright lavender ordered dither!
      if (field < 0.29) {
        rgb = field > 0.21 + t * 0.08 ? cIndigoMid : cIndigoDark;
      } else if (field < 0.4) {
        const p = (field - 0.29) / 0.11;
        rgb = p > t ? cTealDark : cIndigoDark;
      } else if (field < 0.5) {
        const p = (field - 0.4) / 0.1;
        rgb = p > t ? cTealBright : cTealDark;
      } else if (field < 0.62) {
        const p = (field - 0.5) / 0.12;
        rgb = p > t ? cMauveMid : cTealBright;
      } else if (field < 0.76) {
        const p = (field - 0.62) / 0.14;
        rgb = p > t ? cLavender : cMauveMid;
      } else {
        const p = (field - 0.76) / 0.24;
        rgb = p > t ? cLavenderBright : cLavender;
      }

      // Scattered crisp micro-pixels matching the fine grain in UI_a5bf671b.png
      const spark = hash2D(x, y, 863);
      if (field < 0.3 && spark > 0.988) {
        rgb = cTealBright;
      } else if (field >= 0.4 && field <= 0.56 && spark > 0.96) {
        rgb = cIndigoDark;
      } else if (field > 0.65 && spark > 0.975) {
        rgb = cIndigoMid;
      }

      const idx = (y * w + x) * 4;
      data[idx] = rgb[0];
      data[idx + 1] = rgb[1];
      data[idx + 2] = rgb[2];
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
}

/**
 * DIV 5 (Bottom Right 127 352): Deep dark pine-emerald (#072118) with vivid chartreuse-lime
 * (#9ec90d / #a2cb0e) upper-left & upper-right textured canopies and sparse glowing pixel fireflies.
 */
function renderForestDither(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const img = ctx.createImageData(w, h);
  const data = img.data;

  const cPineDark = hexToRgb('#072118');
  const cEmeraldMid = hexToRgb('#095539');
  const cOliveDark = hexToRgb('#3f6105');
  const cOliveMid = hexToRgb('#6c9309');
  const cLimeMain = hexToRgb('#9cc60c');
  const cLimeBright = hexToRgb('#a7d112');

  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w;

      const wx = fbm(nx * 2.6 + 2.2, ny * 2.6 + 3.9, 311, 3) - 0.5;
      const wy = fbm(nx * 2.6 + 6.1, ny * 2.6 + 1.3, 337, 3) - 0.5;
      const n = fbm(nx * 2.9 + wx * 0.95, ny * 2.9 + wy * 0.95, 353, 4);

      // Exact spatial composition from UI_a5bf671b.png:
      // 1. Bold chartreuse canopy at upper-left (x=0.0..0.34, y=0.0..0.46)
      const upperLeftCanopy = Math.exp(
        -((nx - 0.14) ** 2 / 0.042 + (ny - 0.16) ** 2 / 0.085)
      );
      // 2. Secondary chartreuse canopy along upper-right edge (x=0.74..1.0, y=0.0..0.44)
      const upperRightCanopy = Math.exp(
        -((nx - 0.94) ** 2 / 0.036 + (ny - 0.19) ** 2 / 0.075)
      );
      // 3. Small subtle emerald/lime cluster tucked at far lower-right edge (x=0.92..1.0, y=0.72..0.95)
      const lowerRightHint = Math.exp(
        -((nx - 0.98) ** 2 / 0.012 + (ny - 0.84) ** 2 / 0.035)
      );
      // 4. Deep dark pine canyon across upper-center and entire lower 60%
      const lowerDarkWeight = Math.max(0, (ny - 0.34) * 1.18);
      const centerDarkValley = Math.exp(
        -((nx - 0.52) ** 2 / 0.09 + (ny - 0.28) ** 2 / 0.14)
      );

      let field =
        n * 0.42 +
        upperLeftCanopy * 0.86 +
        upperRightCanopy * 0.82 +
        lowerRightHint * 0.36 -
        centerDarkValley * 0.34 -
        lowerDarkWeight * 0.55 -
        0.04;

      field = clamp01(field);

      const bayer = BAYER_8X8[y & 7][x & 7];
      const rnd = hash2D(x, y, 613);
      const t = bayer * 0.72 + rnd * 0.28;

      let rgb: [number, number, number] = cPineDark;

      if (field < 0.28) {
        rgb = cPineDark;
      } else if (field < 0.42) {
        const p = (field - 0.28) / 0.14;
        rgb = p > t ? cEmeraldMid : cPineDark;
      } else if (field < 0.56) {
        const p = (field - 0.42) / 0.14;
        rgb = p > t ? cOliveDark : cEmeraldMid;
      } else if (field < 0.7) {
        const p = (field - 0.56) / 0.14;
        rgb = p > t ? cOliveMid : cOliveDark;
      } else if (field < 0.84) {
        const p = (field - 0.7) / 0.14;
        rgb = p > t ? cLimeMain : cOliveMid;
      } else {
        const p = (field - 0.84) / 0.16;
        rgb = p > t ? cLimeBright : cLimeMain;
      }

      // Sparse glowing chartreuse & emerald single-pixel dots across the dark pine floor
      const spark = hash2D(x, y, 977);
      if (field < 0.32) {
        if (spark > 0.991) {
          rgb = cLimeBright;
        } else if (spark > 0.978) {
          rgb = cOliveMid;
        } else if (spark > 0.962) {
          rgb = cEmeraldMid;
        }
      } else if (field > 0.72 && spark > 0.955) {
        rgb = cOliveDark;
      }

      const idx = (y * w + x) * 4;
      data[idx] = rgb[0];
      data[idx + 1] = rgb[1];
      data[idx + 2] = rgb[2];
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
}

export const PixelArtCanvas: React.FC<PixelArtCanvasProps> = ({ variant, className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Fine-grain pixel resolution strictly matching the square dot pitch in UI_a5bf671b.png
    const width = variant === 'sky-radiate' ? 300 : 164;
    const height = variant === 'sky-radiate' ? 148 : 164;

    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (variant === 'sky-radiate') {
      renderSkyRadiate(ctx, width, height);
    } else if (variant === 'indigo-dither') {
      renderIndigoDither(ctx, width, height);
    } else {
      renderForestDither(ctx, width, height);
    }
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pixelated w-full h-full block object-cover ${className}`}
    />
  );
};
