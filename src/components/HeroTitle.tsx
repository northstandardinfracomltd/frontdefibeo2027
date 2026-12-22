import React, { useEffect, useMemo, useState } from 'react';
import { CollaborativeTypewriter } from './CollaborativeTypewriter';

interface HeroTitleProps {
  line1: string;
  line2Prefix: string;
  line2Cycling: string[];
  line2Suffix: string;
  line3: string;
}

const GRID_COLS = 7;
const GRID_ROWS = 10;

// 3-tone diagonal stepped blue palette tuned for crisp contrast against white letters on dark navy
const PIXEL_COLORS = [
  '#9EC9FF',
  '#9EC9FF',
  '#569DFF',
  '#569DFF',
  '#1A73FF',
  '#1A73FF',
];

interface ClusterSquare {
  segIdx: number;
  charIdx: number;
  x: number;
  y: number;
  color: string;
  orderKey: number;
}

interface ActiveCluster {
  id: number;
  segIdx: number;
  startChar: number;
  endChar: number;
  anchorKey: string;
  squares: ClusterSquare[];
  visibleCount: number;
}

function getClusterSpan(
  textLen: number,
  anchorCharIdx: number,
  dirMode: number
): { start: number; end: number } {
  let start = anchorCharIdx - 1;
  let end = anchorCharIdx + 2;
  if (dirMode === 1) {
    start = anchorCharIdx;
    end = anchorCharIdx + 3;
  } else if (dirMode === 2) {
    start = anchorCharIdx - 3;
    end = anchorCharIdx;
  }
  return {
    start: Math.max(0, start),
    end: Math.min(textLen - 1, end),
  };
}

function buildClusterForAnchor(
  id: number,
  segments: string[],
  segIdx: number,
  anchorCharIdx: number,
  dirMode: number
): ActiveCluster {
  const text = segments[segIdx];
  const { start, end } = getClusterSpan(text.length, anchorCharIdx, dirMode);

  // Center of propagation in continuous grid-column units
  const anchorCenterCol = (anchorCharIdx - start + 0.5) * GRID_COLS;
  // Max horizontal radius = ~3.5 letters in grid-column units
  const maxRadius = 3.5 * GRID_COLS;

  const squares: ClusterSquare[] = [];

  for (let cIdx = start; cIdx <= end; cIdx++) {
    const ch = text[cIdx];
    if (!ch || ch.trim().length === 0) continue;

    const charColOffset = (cIdx - start) * GRID_COLS;

    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        const globalX = charColOffset + x;
        const dx = Math.abs(globalX - anchorCenterCol);
        const dy = Math.abs(y - GRID_ROWS * 0.5) * 0.35;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const normDist = dist / maxRadius;

        // Dense core on focal letter, partial propagation tapering across ~3.5 adjacent letters
        let keepProb = 0;
        if (normDist < 0.19) {
          keepProb = 0.96;
        } else if (normDist < 0.48) {
          keepProb = 0.78 - (normDist - 0.19) * 1.45;
        } else if (normDist < 0.88) {
          keepProb = 0.36 - (normDist - 0.48) * 0.72;
        } else if (normDist < 1.05) {
          keepProb = 0.08;
        }

        if (Math.random() < keepProb) {
          const color = PIXEL_COLORS[(globalX + y) % 6];
          const orderKey = normDist + Math.random() * 0.26;
          squares.push({
            segIdx,
            charIdx: cIdx,
            x,
            y,
            color,
            orderKey,
          });
        }
      }
    }
  }

  squares.sort((a, b) => a.orderKey - b.orderKey);
  return {
    id,
    segIdx,
    startChar: start,
    endChar: end,
    anchorKey: `${segIdx}-${anchorCharIdx}`,
    squares,
    visibleCount: 0,
  };
}

function buildLetterSvgUrl(cells: ClusterSquare[]): string {
  const rects = cells
    .map(
      (c) => `<rect x='${c.x}' y='${c.y}' width='1' height='1' fill='${c.color}'/>`
    )
    .join('');
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${GRID_COLS} ${GRID_ROWS}' preserveAspectRatio='xMidYMid slice' shape-rendering='crispEdges'><rect width='${GRID_COLS}' height='${GRID_ROWS}' fill='#FFFFFF'/>${rects}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

export const HeroTitle: React.FC<HeroTitleProps> = ({
  line1,
  line2Prefix,
  line2Cycling,
  line2Suffix,
  line3,
}) => {
  const [clusters, setClusters] = useState<ActiveCluster[]>([]);

  const rawSegments = useMemo(
    () => [line1, line2Prefix, line2Suffix, line3],
    [line1, line2Prefix, line2Suffix, line3]
  );

  // Eligible anchor positions in the fixed text parts only
  const eligibleAnchors = useMemo(() => {
    const anchors: Array<{ segIdx: number; charIdx: number }> = [];
    rawSegments.forEach((text, segIdx) => {
      for (let i = 0; i < text.length; i++) {
        if (text[i].trim().length > 0) {
          anchors.push({ segIdx, charIdx: i });
        }
      }
    });
    return anchors;
  }, [rawSegments]);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || eligibleAnchors.length === 0) {
      setClusters([]);
      return;
    }

    let cancelled = false;
    let activeRaf: number | null = null;
    let activeTimeout: number | null = null;
    let nextClusterId = 1;
    let queue: ActiveCluster[] = [];
    let lastRemovedAnchor = '';

    const clearPending = () => {
      if (activeRaf !== null) {
        window.cancelAnimationFrame(activeRaf);
        activeRaf = null;
      }
      if (activeTimeout !== null) {
        window.clearTimeout(activeTimeout);
        activeTimeout = null;
      }
    };

    const wait = (ms: number, onDone: () => void) => {
      if (cancelled) return;
      activeTimeout = window.setTimeout(() => {
        activeTimeout = null;
        if (!cancelled) onDone();
      }, ms);
    };

    const pickDisjointCluster = (): ActiveCluster | null => {
      // Filter anchors that do not overlap (with a 1-char buffer) any currently active cluster
      const candidates: Array<{ segIdx: number; charIdx: number; dirMode: number; differentLine: boolean }> = [];

      for (const anchor of eligibleAnchors) {
        const key = `${anchor.segIdx}-${anchor.charIdx}`;
        if (key === lastRemovedAnchor) continue;

        const dirMode = Math.floor(Math.random() * 3);
        const span = getClusterSpan(rawSegments[anchor.segIdx].length, anchor.charIdx, dirMode);

        const overlaps = queue.some(
          (c) =>
            c.segIdx === anchor.segIdx &&
            span.start <= c.endChar + 2 &&
            span.end >= c.startChar - 2
        );
        if (overlaps) continue;

        const differentLine = !queue.some((c) => c.segIdx === anchor.segIdx);
        candidates.push({
          segIdx: anchor.segIdx,
          charIdx: anchor.charIdx,
          dirMode,
          differentLine,
        });
      }

      // Strongly prefer a different line from the currently active cluster so the 2 spots sit clearly apart
      const diffLineCandidates = candidates.filter((c) => c.differentLine);
      const pool =
        diffLineCandidates.length > 0 && Math.random() < 0.8
          ? diffLineCandidates
          : candidates;

      const chosen =
        pool.length > 0
          ? pool[Math.floor(Math.random() * pool.length)]
          : {
              ...eligibleAnchors[Math.floor(Math.random() * eligibleAnchors.length)],
              dirMode: Math.floor(Math.random() * 3),
            };

      const built = buildClusterForAnchor(
        nextClusterId++,
        rawSegments,
        chosen.segIdx,
        chosen.charIdx,
        chosen.dirMode
      );
      return built.squares.length > 0 ? built : null;
    };

    const animateClusterCount = (
      clusterId: number,
      fromCount: number,
      toCount: number,
      targetDurationMs: number,
      onDone: () => void
    ) => {
      if (cancelled) return;
      const delta = Math.abs(toCount - fromCount);
      if (delta === 0) {
        onDone();
        return;
      }

      const direction = toCount > fromCount ? 1 : -1;
      const msPerSquare = Math.max(5, Math.min(13, targetDurationMs / delta));
      const startTime = performance.now();
      let lastRendered = fromCount;

      const tick = (now: number) => {
        if (cancelled) return;
        const elapsed = now - startTime;
        const steps = Math.floor(elapsed / msPerSquare) + 1;
        const nextVal =
          direction > 0
            ? Math.min(toCount, fromCount + steps)
            : Math.max(toCount, fromCount - steps);

        if (nextVal !== lastRendered) {
          lastRendered = nextVal;
          queue = queue.map((c) =>
            c.id === clusterId ? { ...c, visibleCount: nextVal } : c
          );
          setClusters(queue);
        }

        if (nextVal === toCount) {
          activeRaf = null;
          onDone();
          return;
        }

        activeRaf = window.requestAnimationFrame(tick);
      };

      activeRaf = window.requestAnimationFrame(tick);
    };

    const spawnNewCluster = (onDone: () => void) => {
      const next = pickDisjointCluster();
      if (!next) {
        wait(600, onDone);
        return;
      }
      queue = [...queue, next];
      setClusters(queue);
      animateClusterCount(next.id, 0, next.squares.length, 920, onDone);
    };

    const dissolveOldestCluster = (onDone: () => void) => {
      if (queue.length === 0) {
        onDone();
        return;
      }
      const oldest = queue[0];
      lastRemovedAnchor = oldest.anchorKey;
      animateClusterCount(oldest.id, oldest.visibleCount, 0, 680, () => {
        queue = queue.filter((c) => c.id !== oldest.id);
        setClusters(queue);
        onDone();
      });
    };

    // Rolling 2-slot loop: once 2 clusters are active, hold -> dissolve #1 -> spawn #3 -> hold -> dissolve #2 -> spawn #4...
    const runRollingStep = () => {
      if (cancelled) return;
      wait(1850, () => {
        dissolveOldestCluster(() => {
          wait(220, () => {
            spawnNewCluster(() => {
              runRollingStep();
            });
          });
        });
      });
    };

    // Initial sequence: spawn spot #1 -> short pause -> spawn spot #2 (now 2 active simultaneously) -> rolling loop
    wait(900, () => {
      spawnNewCluster(() => {
        wait(1100, () => {
          spawnNewCluster(() => {
            runRollingStep();
          });
        });
      });
    });

    return () => {
      cancelled = true;
      clearPending();
      setClusters([]);
    };
  }, [eligibleAnchors, rawSegments]);

  // Group currently visible squares across ALL active clusters (up to 2 places simultaneously)
  const activeLetterUrls = useMemo(() => {
    const map = new Map<string, string>();
    if (clusters.length === 0) return map;

    const grouped = new Map<string, ClusterSquare[]>();
    for (const cluster of clusters) {
      if (cluster.visibleCount <= 0) continue;
      const activeSlice = cluster.squares.slice(0, cluster.visibleCount);
      for (let i = 0; i < activeSlice.length; i++) {
        const sq = activeSlice[i];
        const key = `${sq.segIdx}-${sq.charIdx}`;
        const bucket = grouped.get(key);
        if (bucket) {
          bucket.push(sq);
        } else {
          grouped.set(key, [sq]);
        }
      }
    }

    grouped.forEach((cells, key) => {
      map.set(key, buildLetterSvgUrl(cells));
    });

    return map;
  }, [clusters]);

  const renderFixedSegment = (text: string, segIdx: number) =>
    Array.from(text).map((char, charIdx) => {
      const bgUrl = activeLetterUrls.get(`${segIdx}-${charIdx}`);
      if (!bgUrl) {
        return <React.Fragment key={`${segIdx}-${charIdx}`}>{char}</React.Fragment>;
      }

      return (
        <span
          key={`${segIdx}-${charIdx}`}
          className="inline-block"
          style={{
            backgroundImage: bgUrl,
            backgroundSize: '100% 100%',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            WebkitTextFillColor: 'transparent',
          }}
        >
          {char}
        </span>
      );
    });

  return (
    <h1 className="font-spezial w-full text-[clamp(34px,5.2vw,72px)] lg:text-[clamp(58px,5.8vw,104px)] leading-[1.14] tracking-[-0.024em] font-normal text-white">
      <span className="block">{renderFixedSegment(rawSegments[0], 0)}</span>
      <span className="block">
        {renderFixedSegment(rawSegments[1], 1)}
        <CollaborativeTypewriter phrases={line2Cycling} label="Sam" />
        {renderFixedSegment(rawSegments[2], 2)}
      </span>
      <span className="block">{renderFixedSegment(rawSegments[3], 3)}</span>
    </h1>
  );
};
