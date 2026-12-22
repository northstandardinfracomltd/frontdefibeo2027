import React, { useEffect, useRef } from 'react';

// 3× smaller tonal squares (was 76px -> 25px) rendered smoothly on a crisp HiDPI canvas
const TILE_SIZE = 25;

// Ultra-subtle tonal variations closely hugging #061842 (low contrast, no grid lines)
const TONAL_SHADES = [
  '#051439', // subtly darker
  '#05163D', // very subtly darker
  '#071B4A', // very subtly lighter
  '#081D4F', // subtly lighter
  '#092055', // softest lift
  '#05153B', // whisper dark
];

interface AmbientTile {
  x: number;
  y: number;
  color: string;
  duration: number;
  phaseOffset: number;
}

// Fast deterministic pseudo-random in [0, 1) per (col, row) so resizing never flickers existing tiles
function cellHash(col: number, row: number, salt: number): number {
  const n = Math.sin(col * 127.1 + row * 311.7 + salt * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

export const HeroGridSquares: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let tiles: AmbientTile[] = [];
    let width = 0;
    let height = 0;
    let rafId: number | null = null;

    const rebuildGrid = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.ceil(rect.width));
      height = Math.max(1, Math.ceil(rect.height));

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cols = Math.ceil(width / TILE_SIZE);
      const rows = Math.ceil(height / TILE_SIZE);
      const nextTiles: AmbientTile[] = [];

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const presence = cellHash(col, row, 1);
          if (presence > 0.6) continue;

          const shadeIdx = Math.floor(cellHash(col, row, 2) * TONAL_SHADES.length);
          const duration = 5600 + cellHash(col, row, 3) * 6400; // 5.6s – 12s slow calm loop
          const phaseOffset = cellHash(col, row, 4) * Math.PI * 2;

          nextTiles.push({
            x: col * TILE_SIZE,
            y: row * TILE_SIZE,
            color: TONAL_SHADES[shadeIdx],
            duration,
            phaseOffset,
          });
        }
      }

      tiles = nextTiles;
    };

    const drawFrame = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < tiles.length; i++) {
        const tile = tiles[i];
        const alpha = prefersReducedMotion
          ? 0.65
          : 0.5 - 0.5 * Math.cos((now / tile.duration) * Math.PI * 2 + tile.phaseOffset);

        if (alpha <= 0.01) continue;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = tile.color;
        ctx.fillRect(tile.x, tile.y, TILE_SIZE, TILE_SIZE);
      }

      ctx.globalAlpha = 1;

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    rebuildGrid();
    drawFrame(performance.now());

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        rebuildGrid();
        if (prefersReducedMotion) drawFrame(0);
      });
      ro.observe(canvas);
    } else {
      window.addEventListener('resize', rebuildGrid);
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (ro) {
        ro.disconnect();
      } else {
        window.removeEventListener('resize', rebuildGrid);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full block"
    />
  );
};
