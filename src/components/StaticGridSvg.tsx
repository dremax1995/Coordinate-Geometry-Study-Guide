import React from 'react';
import { StaticGridConfig } from '../data/lessons';

interface Props {
  config: StaticGridConfig;
  size?: number;
  showNumbers?: boolean;
  className?: string;
}

export const StaticGridSvg: React.FC<Props> = ({
  config,
  size = 240,
  showNumbers = true,
  className = '',
}) => {
  const r = config.range || 5;
  const pad = showNumbers ? 20 : 12;
  const inner = size - 2 * pad;
  const px = (gx: number) => pad + ((gx + r) / (2 * r)) * inner;
  const py = (gy: number) => pad + ((r - gy) / (2 * r)) * inner;

  const ticks: number[] = [];
  for (let i = -r; i <= r; i++) ticks.push(i);

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className={`block w-full rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900 ${className}`}
      role="img"
      aria-label="Coordinate grid diagram"
    >
      {ticks.map((i) => {
        const isAxis = i === 0;
        const sw = isAxis ? 1.6 : 0.9;
        return (
          <g key={`grid-${i}`}>
            <line
              x1={px(i)}
              y1={py(-r)}
              x2={px(i)}
              y2={py(r)}
              className={
                isAxis
                  ? 'stroke-slate-700 dark:stroke-slate-300'
                  : 'stroke-slate-200 dark:stroke-slate-800'
              }
              strokeWidth={sw}
            />
            <line
              x1={px(-r)}
              y1={py(i)}
              x2={px(r)}
              y2={py(i)}
              className={
                isAxis
                  ? 'stroke-slate-700 dark:stroke-slate-300'
                  : 'stroke-slate-200 dark:stroke-slate-800'
              }
              strokeWidth={sw}
            />
            {showNumbers && i !== 0 && (r <= 6 || i % 2 === 0) && (
              <>
                <text
                  x={px(i)}
                  y={py(0) + 11}
                  textAnchor="middle"
                  fontSize="9"
                  className="fill-slate-500 dark:fill-slate-400"
                  fontWeight="600"
                >
                  {i}
                </text>
                <text
                  x={px(0) - 5}
                  y={py(i) + 3}
                  textAnchor="end"
                  fontSize="9"
                  className="fill-slate-500 dark:fill-slate-400"
                  fontWeight="600"
                >
                  {i}
                </text>
              </>
            )}
          </g>
        );
      })}

      <text
        x={px(r) + 6}
        y={py(0) + 3}
        fontSize="10"
        fontWeight="800"
        className="fill-slate-800 dark:fill-slate-200"
      >
        x
      </text>
      <text
        x={px(0) + 5}
        y={py(r) - 3}
        fontSize="10"
        fontWeight="800"
        className="fill-slate-800 dark:fill-slate-200"
      >
        y
      </text>

      {config.lines?.map((l, idx) => {
        if (!Number.isFinite(l.m)) {
          return (
            <g key={`line-${idx}`}>
              <line
                x1={px(l.c)}
                y1={py(-r - 1)}
                x2={px(l.c)}
                y2={py(r + 1)}
                stroke={l.color || '#6366f1'}
                strokeWidth="2.5"
              />
            </g>
          );
        }
        const x1 = -r - 1;
        const x2 = r + 1;
        return (
          <g key={`line-${idx}`}>
            <line
              x1={px(x1)}
              y1={py(l.m * x1 + l.c)}
              x2={px(x2)}
              y2={py(l.m * x2 + l.c)}
              stroke={l.color || '#6366f1'}
              strokeWidth="2.5"
              strokeDasharray={l.dash}
            />
            {l.label && (
              <text
                x={px(l.lx ?? 2)}
                y={py(l.ly ?? 2)}
                fontSize="10.5"
                fontWeight="800"
                fill={l.color || '#6366f1'}
              >
                {l.label}
              </text>
            )}
          </g>
        );
      })}

      {config.segments?.map((s, idx) => (
        <line
          key={`seg-${idx}`}
          x1={px(s.x1)}
          y1={py(s.y1)}
          x2={px(s.x2)}
          y2={py(s.y2)}
          stroke={s.color || '#6366f1'}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      ))}

      {config.points?.map((pt, idx) => (
        <g key={`pt-${idx}`}>
          <circle
            cx={px(pt.x)}
            cy={py(pt.y)}
            r="4.8"
            fill={pt.color || '#e11d48'}
            stroke="#ffffff"
            strokeWidth="1.6"
          />
          {pt.label && (
            <text
              x={px(pt.x) + (pt.dx ?? 7)}
              y={py(pt.y) + (pt.dy ?? -6)}
              fontSize="10.5"
              fontWeight="800"
              className="fill-slate-900 dark:fill-slate-100"
            >
              {pt.label}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
};
