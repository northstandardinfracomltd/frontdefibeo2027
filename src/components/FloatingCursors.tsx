import React, { useEffect, useState } from 'react';

interface CursorConfig {
  id: string;
  name: string;
  color: string;
  tilt: number;
  // Soft roaming bounds (% within hero left column) so the 3 cursors stay nicely spread
  bounds: { xMin: number; xMax: number; yMin: number; yMax: number };
  initial: { x: number; y: number };
}

const CURSORS: CursorConfig[] = [
  {
    id: 'joshua',
    name: 'Joshua',
    color: '#2B6BFF',
    tilt: 2.5,
    bounds: { xMin: 6, xMax: 42, yMin: 16, yMax: 44 },
    initial: { x: 14, y: 22 },
  },
  {
    id: 'maks',
    name: 'Maks',
    color: '#7C4DFF',
    tilt: -2,
    bounds: { xMin: 50, xMax: 82, yMin: 18, yMax: 56 },
    initial: { x: 74, y: 26 },
  },
  {
    id: 'julia',
    name: 'Julia',
    color: '#00A35C',
    tilt: 1.5,
    bounds: { xMin: 18, xMax: 72, yMin: 46, yMax: 62 },
    initial: { x: 56, y: 56 },
  },
];

interface CursorPos {
  x: number;
  y: number;
  duration: number;
}

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export const FloatingCursors: React.FC = () => {
  const [positions, setPositions] = useState<Record<string, CursorPos>>(() =>
    CURSORS.reduce<Record<string, CursorPos>>((acc, c) => {
      acc[c.id] = { x: c.initial.x, y: c.initial.y, duration: 3600 };
      return acc;
    }, {})
  );

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const timers: number[] = [];

    CURSORS.forEach((cursor, index) => {
      const scheduleMove = (initialDelay?: number) => {
        const delay = initialDelay ?? randomBetween(3600, 6200);
        const timerId = window.setTimeout(() => {
          const duration = Math.round(randomBetween(2600, 4200));
          const nextX = randomBetween(cursor.bounds.xMin, cursor.bounds.xMax);
          const nextY = randomBetween(cursor.bounds.yMin, cursor.bounds.yMax);

          setPositions((prev) => ({
            ...prev,
            [cursor.id]: { x: nextX, y: nextY, duration },
          }));

          scheduleMove(duration + randomBetween(700, 1900));
        }, delay);

        timers.push(timerId);
      };

      // Stagger initial moves so the 3 cursors roam asynchronously and naturally
      scheduleMove(700 + index * 1100);
    });

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-[5] select-none"
    >
      {CURSORS.map((cursor) => {
        const pos = positions[cursor.id];
        return (
          <div
            key={cursor.id}
            className="absolute inset-0 will-change-transform"
            style={{
              transform: `translate3d(${pos.x}%, ${pos.y}%, 0)`,
              transition: `transform ${pos.duration}ms cubic-bezier(0.22, 1, 0.36, 1)`,
            }}
          >
            <div className="relative">
              {/* Figma-style pointer arrow with crisp white stroke and subtle shadow */}
              <svg
                width="26"
                height="28"
                viewBox="0 0 22 24"
                fill="none"
                className="block"
                style={{
                  filter: 'drop-shadow(0 2px 4px rgba(15, 23, 42, 0.18))',
                }}
              >
                <path
                  d="M3.2 2.4L18.6 9.5C19.5 9.9 19.4 11.2 18.4 11.5L11.8 13.3L8.8 19.4C8.3 20.3 7 20.1 6.7 19.2L2.1 3.7C1.8 2.8 2.4 2 3.2 2.4Z"
                  fill={cursor.color}
                  stroke="#FFFFFF"
                  strokeWidth="2.1"
                  strokeLinejoin="round"
                />
              </svg>

              {/* Slightly tilted crisp squircle name badge sized to text width */}
              <div
                className="defibeo-cursor-badge absolute left-[17px] top-[20px] px-2 py-[5px] text-[16px] font-sans font-medium leading-none text-white whitespace-nowrap"
                style={{
                  backgroundColor: cursor.color,
                  transform: `rotate(${cursor.tilt}deg)`,
                  boxShadow: '0 2px 6px rgba(15, 23, 42, 0.15)',
                }}
              >
                {cursor.name}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
