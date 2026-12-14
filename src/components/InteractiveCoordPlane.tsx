import React, { useRef } from 'react';
import { Point } from '../utils/mathEngine';

export interface GridLineOverlay {
  m: number;
  c: number;
  color?: string;
  width?: number;
  dash?: string;
  opacity?: number;
}

export interface GridSegmentOverlay {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color?: string;
  width?: number;
  dash?: string;
}

export interface GridPolygonOverlay {
  points: [number, number][];
  fill?: string;
  stroke?: string;
  width?: number;
}

export interface GridTextOverlay {
  x: number;
  y: number;
  text: string;
  color?: string;
  size?: number;
  dx?: number;
  dy?: number;
  anchor?: 'start' | 'middle' | 'end';
}

export interface GridPointOverlay {
  x: number;
  y: number;
  label?: string;
  color?: string;
  r?: number;
  lx?: number;
  ly?: number;
  draggable?: boolean;
  onDrag?: (nx: number, ny: number) => void;
}

export interface CoordViewState {
  centerX: number;
  centerY: number;
  halfSpan: number;
}

export function niceGridStep(halfSpan: number): number {
  const target = (2 * halfSpan) / 10;
  const pow = Math.pow(10, Math.floor(Math.log10(Math.max(1e-6, target))));
  const rel = target / pow;
  if (rel <= 1.2) return Math.max(1, pow);
  if (rel <= 2.4) return Math.max(1, 2 * pow);
  if (rel <= 5.5) return Math.max(1, 5 * pow);
  return Math.max(1, 10 * pow);
}

interface Props {
  range?: number;
  size?: number;
  snap?: number;
  testId?: string;
  ariaLabel?: string;
  lines?: GridLineOverlay[];
  segments?: GridSegmentOverlay[];
  polygons?: GridPolygonOverlay[];
  texts?: GridTextOverlay[];
  points?: GridPointOverlay[];
  extraSvg?: (toPx: (gx: number, gy: number) => { x: number; y: number }) => React.ReactNode;
  onGridClick?: (pt: Point) => void;
  // Optional pan/zoom viewport control
  panZoomEnabled?: boolean;
  view?: CoordViewState;
  onViewChange?: (next: CoordViewState) => void;
}

export const InteractiveCoordPlane: React.FC<Props> = ({
  range = 7,
  size = 420,
  snap = 1,
  testId,
  ariaLabel = 'Interactive coordinate plane',
  lines = [],
  segments = [],
  polygons = [],
  texts = [],
  points = [],
  extraSvg,
  onGridClick,
  panZoomEnabled = false,
  view,
  onViewChange,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const draggingIdxRef = useRef<number | null>(null);
  const panStateRef = useRef<{
    startClientX: number;
    startClientY: number;
    origCenterX: number;
    origCenterY: number;
    moved: boolean;
  } | null>(null);

  const cx = view?.centerX ?? 0;
  const cy = view?.centerY ?? 0;
  const span = view?.halfSpan ?? range;

  const minX = cx - span;
  const maxX = cx + span;
  const minY = cy - span;
  const maxY = cy + span;

  const pad = 26;
  const inner = size - 2 * pad;

  const toPx = (gx: number, gy: number) => ({
    x: pad + ((gx - minX) / (2 * span)) * inner,
    y: pad + ((maxY - gy) / (2 * span)) * inner,
  });

  const toGrid = (clientX: number, clientY: number): Point => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    const vx = ((clientX - rect.left) / rect.width) * size;
    const vy = ((clientY - rect.top) / rect.height) * size;
    let gx = minX + ((vx - pad) / inner) * (2 * span);
    let gy = maxY - ((vy - pad) / inner) * (2 * span);
    if (snap > 0 && !panZoomEnabled) {
      gx = Math.round(gx / snap) * snap;
      gy = Math.round(gy / snap) * snap;
    }
    return {
      x: Math.max(minX, Math.min(maxX, gx)),
      y: Math.max(minY, Math.min(maxY, gy)),
    };
  };

  // Compute adaptive grid lines
  const step = panZoomEnabled ? niceGridStep(span) : 1;
  const labelEvery = panZoomEnabled ? 1 : span > 7 ? 2 : 1;

  const xTicks: number[] = [];
  const startXT = Math.ceil(minX / step) * step;
  for (let x = startXT; x <= maxX + step * 0.001; x += step) {
    xTicks.push(Math.round(x * 1e6) / 1e6);
  }

  const yTicks: number[] = [];
  const startYT = Math.ceil(minY / step) * step;
  for (let y = startYT; y <= maxY + step * 0.001; y += step) {
    yTicks.push(Math.round(y * 1e6) / 1e6);
  }

  const xAxisInView = minY <= 0 && maxY >= 0;
  const yAxisInView = minX <= 0 && maxX >= 0;
  const xAxisY = xAxisInView ? toPx(0, 0).y : pad + inner;
  const yAxisX = yAxisInView ? toPx(0, 0).x : pad;

  const formatTick = (v: number) => {
    if (Math.abs(v) < 1e-8) return '0';
    if (Math.abs(v) >= 1000) return String(Math.round(v));
    return Number(v.toFixed(2)).toString();
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    if (!panZoomEnabled || !onViewChange) return;
    e.preventDefault();
    const factor = e.deltaY > 0 ? 1.25 : 0.8;
    const nextSpan = Math.max(2, Math.min(5000, Math.round(span * factor * 10) / 10));
    onViewChange({ centerX: cx, centerY: cy, halfSpan: nextSpan });
  };

  return (
    <div className="mx-auto w-full max-w-[460px] overflow-hidden rounded-xl border border-slate-200 bg-white select-none touch-none dark:border-slate-700 dark:bg-slate-900">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${size} ${size}`}
        className={`block h-auto w-full ${panZoomEnabled ? 'cursor-grab active:cursor-grabbing' : ''}`}
        data-testid={testId}
        role="img"
        aria-label={ariaLabel}
        onWheel={handleWheel}
        onPointerDown={(e) => {
          if (draggingIdxRef.current !== null) return;
          if (panZoomEnabled && onViewChange) {
            panStateRef.current = {
              startClientX: e.clientX,
              startClientY: e.clientY,
              origCenterX: cx,
              origCenterY: cy,
              moved: false,
            };
            try {
              (e.currentTarget as SVGSVGElement).setPointerCapture(e.pointerId);
            } catch {
              // ignore pointer capture issues in synthetic tests
            }
            return;
          }
          if (onGridClick) {
            onGridClick(toGrid(e.clientX, e.clientY));
          }
        }}
        onPointerMove={(e) => {
          if (draggingIdxRef.current !== null) {
            const pt = points[draggingIdxRef.current];
            if (pt && pt.onDrag) {
              const g = toGrid(e.clientX, e.clientY);
              pt.onDrag(g.x, g.y);
            }
            return;
          }
          if (panStateRef.current && panZoomEnabled && onViewChange && svgRef.current) {
            const rect = svgRef.current.getBoundingClientRect();
            const dxPx = ((e.clientX - panStateRef.current.startClientX) / rect.width) * size;
            const dyPx = ((e.clientY - panStateRef.current.startClientY) / rect.height) * size;
            if (Math.hypot(dxPx, dyPx) > 2) {
              panStateRef.current.moved = true;
            }
            const dxGrid = (dxPx / inner) * (2 * span);
            const dyGrid = (dyPx / inner) * (2 * span);
            onViewChange({
              centerX: panStateRef.current.origCenterX - dxGrid,
              centerY: panStateRef.current.origCenterY + dyGrid,
              halfSpan: span,
            });
          }
        }}
        onPointerUp={(e) => {
          if (panStateRef.current && !panStateRef.current.moved && onGridClick) {
            onGridClick(toGrid(e.clientX, e.clientY));
          }
          draggingIdxRef.current = null;
          panStateRef.current = null;
        }}
        onPointerCancel={() => {
          draggingIdxRef.current = null;
          panStateRef.current = null;
        }}
      >
        <defs>
          <clipPath id={`clip-${testId || 'plane'}`}>
            <rect x={pad} y={pad} width={inner} height={inner} />
          </clipPath>
        </defs>

        {/* Vertical grid lines & x ticks */}
        {xTicks.map((gx, idx) => {
          const isAxis = Math.abs(gx) < 1e-8;
          const p1 = toPx(gx, minY);
          const p2 = toPx(gx, maxY);
          return (
            <g key={`vx-${idx}`}>
              <line
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                className={
                  isAxis
                    ? 'stroke-slate-700 dark:stroke-slate-300'
                    : 'stroke-slate-200 dark:stroke-slate-800'
                }
                strokeWidth={isAxis ? 1.8 : 1}
              />
              {!isAxis && (panZoomEnabled || Math.round(gx) % labelEvery === 0) && (
                <text
                  x={p1.x}
                  y={Math.min(size - 6, xAxisY + 13)}
                  textAnchor="middle"
                  fontSize="9.5"
                  className="fill-slate-500 dark:fill-slate-400"
                  fontWeight="600"
                >
                  {formatTick(gx)}
                </text>
              )}
            </g>
          );
        })}

        {/* Horizontal grid lines & y ticks */}
        {yTicks.map((gy, idx) => {
          const isAxis = Math.abs(gy) < 1e-8;
          const h1 = toPx(minX, gy);
          const h2 = toPx(maxX, gy);
          return (
            <g key={`hy-${idx}`}>
              <line
                x1={h1.x}
                y1={h1.y}
                x2={h2.x}
                y2={h2.y}
                className={
                  isAxis
                    ? 'stroke-slate-700 dark:stroke-slate-300'
                    : 'stroke-slate-200 dark:stroke-slate-800'
                }
                strokeWidth={isAxis ? 1.8 : 1}
              />
              {!isAxis && (panZoomEnabled || Math.round(gy) % labelEvery === 0) && (
                <text
                  x={Math.max(22, yAxisX - 6)}
                  y={h1.y + 3.5}
                  textAnchor="end"
                  fontSize="9.5"
                  className="fill-slate-500 dark:fill-slate-400"
                  fontWeight="600"
                >
                  {formatTick(gy)}
                </text>
              )}
            </g>
          );
        })}

        {/* Axis names */}
        {xAxisInView && (
          <text
            x={toPx(maxX, 0).x + 8}
            y={toPx(maxX, 0).y + 4}
            fontSize="12"
            fontWeight="800"
            className="fill-slate-900 dark:fill-slate-100"
          >
            x
          </text>
        )}
        {yAxisInView && (
          <text
            x={toPx(0, maxY).x + 7}
            y={toPx(0, maxY).y - 5}
            fontSize="12"
            fontWeight="800"
            className="fill-slate-900 dark:fill-slate-100"
          >
            y
          </text>
        )}
        {xAxisInView && yAxisInView && (
          <text
            x={toPx(0, 0).x - 7}
            y={toPx(0, 0).y + 12}
            textAnchor="end"
            fontSize="10"
            fontWeight="700"
            className="fill-slate-500 dark:fill-slate-400"
          >
            0
          </text>
        )}

        {/* Clipped geometric content */}
        <g clipPath={`url(#clip-${testId || 'plane'})`}>
          {/* Polygons */}
          {polygons.map((poly, idx) => {
            const ptsStr = poly.points
              .map(([gx, gy]) => {
                const p = toPx(gx, gy);
                return `${p.x},${p.y}`;
              })
              .join(' ');
            return (
              <polygon
                key={`poly-${idx}`}
                points={ptsStr}
                fill={poly.fill || 'rgba(14, 165, 233, 0.14)'}
                stroke={poly.stroke || 'none'}
                strokeWidth={poly.width || 1.5}
              />
            );
          })}

          {/* Infinite lines */}
          {lines.map((l, idx) => {
            const ext = span * 0.2 + 1;
            const lxMin = minX - ext;
            const lxMax = maxX + ext;
            const lyMin = minY - ext;
            const lyMax = maxY + ext;
            if (!Number.isFinite(l.m)) {
              const p1 = toPx(l.c, lyMin);
              const p2 = toPx(l.c, lyMax);
              return (
                <line
                  key={`inf-${idx}`}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={l.color || '#6366f1'}
                  strokeWidth={l.width || 2.8}
                  strokeDasharray={l.dash}
                  opacity={l.opacity ?? 1}
                />
              );
            }
            const p1 = toPx(lxMin, l.m * lxMin + l.c);
            const p2 = toPx(lxMax, l.m * lxMax + l.c);
            return (
              <line
                key={`inf-${idx}`}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={l.color || '#6366f1'}
                strokeWidth={l.width || 2.8}
                strokeDasharray={l.dash}
                opacity={l.opacity ?? 1}
              />
            );
          })}

          {/* Segments */}
          {segments.map((s, idx) => {
            const p1 = toPx(s.x1, s.y1);
            const p2 = toPx(s.x2, s.y2);
            return (
              <line
                key={`seg-${idx}`}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={s.color || '#6366f1'}
                strokeWidth={s.width || 3}
                strokeDasharray={s.dash}
                strokeLinecap="round"
              />
            );
          })}

          {extraSvg ? extraSvg(toPx) : null}
        </g>

        {/* Texts */}
        {texts.map((t, idx) => {
          const p = toPx(t.x, t.y);
          return (
            <text
              key={`txt-${idx}`}
              x={p.x + (t.dx || 0)}
              y={p.y + (t.dy || 0)}
              fill={t.color || '#0f172a'}
              fontSize={t.size || 11.5}
              fontWeight="700"
              textAnchor={t.anchor || 'middle'}
            >
              {t.text}
            </text>
          );
        })}

        {/* Points & Draggable Handles */}
        {points.map((pt, idx) => {
          const p = toPx(pt.x, pt.y);
          return (
            <g
              key={`pt-${idx}`}
              style={{ cursor: pt.draggable ? 'grab' : 'default' }}
              onPointerDown={(e) => {
                if (!pt.draggable) return;
                e.stopPropagation();
                draggingIdxRef.current = idx;
                try {
                  (e.currentTarget as SVGGElement).setPointerCapture(e.pointerId);
                } catch {
                  // ignore
                }
              }}
              onPointerUp={(e) => {
                if (!pt.draggable) return;
                e.stopPropagation();
                draggingIdxRef.current = null;
              }}
            >
              {pt.draggable && <circle cx={p.x} cy={p.y} r="17" fill="transparent" />}
              <circle
                cx={p.x}
                cy={p.y}
                r={pt.r || (pt.draggable ? 7 : 5.5)}
                fill={pt.color || '#6366f1'}
                stroke="#ffffff"
                strokeWidth="2.2"
              />
              {pt.label && (
                <text
                  x={p.x + (pt.lx ?? 9)}
                  y={p.y + (pt.ly ?? -8)}
                  className="fill-slate-900 dark:fill-slate-100"
                  fontSize="12"
                  fontWeight="800"
                >
                  {pt.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
