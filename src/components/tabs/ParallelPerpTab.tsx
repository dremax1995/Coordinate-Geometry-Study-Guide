import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { InteractiveCoordPlane, GridLineOverlay, GridPointOverlay } from '../InteractiveCoordPlane';
import { GuidedWorkedExamples } from '../GuidedWorkedExamples';
import { TopicStudySection } from '../TopicStudySection';
import { WORKED_EXAMPLES } from '../../data/lessons';
import { computeSegmentMetrics, formatEqTex, formatNum, Point, toFracTex } from '../../utils/mathEngine';
import { audioEngine } from '../../utils/audioEngine';
import { MathTex } from '../MathTex';

interface Props {
  onCelebrate: (opts: { toast?: string; confetti?: number; rocket?: { title: string; sub: string } }) => void;
  onJumpPractice: () => void;
}

export const ParallelPerpTab: React.FC<Props> = ({ onCelebrate, onJumpPractice }) => {
  const [ptA, setPtA] = useState<Point>({ x: -4, y: -1 });
  const [ptB, setPtB] = useState<Point>({ x: 4, y: 3 });
  const [ptP, setPtP] = useState<Point>({ x: -2, y: 4 });

  const [showParallel, setShowParallel] = useState(true);
  const [showPerp, setShowPerp] = useState(true);
  const [showBisector, setShowBisector] = useState(true);

  const metrics = computeSegmentMetrics(ptA, ptB);
  const nonDegenerate = metrics.dx !== 0 || metrics.dy !== 0;

  const lines: GridLineOverlay[] = [];
  const points: GridPointOverlay[] = [];

  if (nonDegenerate) {
    if (showBisector) {
      lines.push({
        m: metrics.mPerp,
        c: metrics.bisectorC,
        color: '#059669',
        width: 2.8,
      });
      points.push({
        x: metrics.midpoint.x,
        y: metrics.midpoint.y,
        label: `M(${formatNum(metrics.midpoint.x)}, ${formatNum(metrics.midpoint.y)})`,
        color: '#059669',
        lx: 8,
        ly: 14,
      });
    }
    if (showParallel) {
      const cPar = Number.isFinite(metrics.m) ? ptP.y - metrics.m * ptP.x : ptP.x;
      lines.push({ m: metrics.m, c: cPar, color: '#0284c7', width: 2.2, dash: '6 4' });
    }
    if (showPerp) {
      const cPerp = Number.isFinite(metrics.mPerp) ? ptP.y - metrics.mPerp * ptP.x : ptP.x;
      lines.push({ m: metrics.mPerp, c: cPerp, color: '#e11d48', width: 2.2, dash: '3 3' });
    }
  }

  points.push(
    {
      x: ptA.x,
      y: ptA.y,
      label: `A(${ptA.x}, ${ptA.y})`,
      color: '#6366f1',
      draggable: true,
      onDrag: (nx, ny) => setPtA({ x: nx, y: ny }),
    },
    {
      x: ptB.x,
      y: ptB.y,
      label: `B(${ptB.x}, ${ptB.y})`,
      color: '#6366f1',
      draggable: true,
      onDrag: (nx, ny) => setPtB({ x: nx, y: ny }),
    },
    {
      x: ptP.x,
      y: ptP.y,
      label: `P(${ptP.x}, ${ptP.y})`,
      color: '#d97706',
      draggable: true,
      onDrag: (nx, ny) => setPtP({ x: nx, y: ny }),
    }
  );

  const parEqTex = !nonDegenerate
    ? '\\text{Undefined}'
    : Number.isFinite(metrics.m)
      ? formatEqTex(metrics.m, ptP.y - metrics.m * ptP.x)
      : `x = ${ptP.x}`;
  const perpEqTex = !nonDegenerate
    ? '\\text{Undefined}'
    : Number.isFinite(metrics.mPerp)
      ? formatEqTex(metrics.mPerp, ptP.y - metrics.mPerp * ptP.x)
      : `x = ${ptP.x}`;
  const bisectorEqTex = Number.isFinite(metrics.mPerp)
    ? formatEqTex(metrics.mPerp, metrics.bisectorC)
    : `x = ${formatNum(metrics.midpoint.x)}`;

  return (
    <div className="space-y-6">
      <section className="theme-banner flex flex-wrap items-center justify-between gap-4 rounded-xl border px-6 py-5">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Parallel, Perpendicular &amp; Perpendicular Bisectors
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Explore equal gradients (<MathTex tex="m_1 = m_2" />), &ldquo;Flip and Switch&rdquo; negative reciprocals (<MathTex tex="m_1 m_2 = -1" />), and live auto-calculating perpendicular bisectors.
          </p>
        </div>
        <button
          type="button"
          onClick={onJumpPractice}
          className="theme-btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition-colors cursor-pointer"
        >
          <span>Practise 10 Parallel &amp; Perpendicular Questions</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </section>

      {/* Study Notes & YouTube Links */}
      <TopicStudySection topic="parallel" />

      {/* Auto-Calculating Perpendicular Bisector Lab */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Parallel, Perpendicular &amp; Perpendicular Bisector Lab
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Drag endpoints <MathTex tex="A" />, <MathTex tex="B" />, or point <MathTex tex="P" /> to watch gradients, midpoints, and equations update live.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Toggle geometric lines">
            <button
              type="button"
              onClick={() => {
                setShowParallel((v) => !v);
                audioEngine.playStep();
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                showParallel
                  ? 'bg-sky-600 text-white'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              Parallel (through P)
            </button>
            <button
              type="button"
              onClick={() => {
                setShowPerp((v) => !v);
                audioEngine.playStep();
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                showPerp
                  ? 'bg-rose-600 text-white'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              Perpendicular (through P)
            </button>
            <button
              type="button"
              onClick={() => {
                setShowBisector((v) => !v);
                audioEngine.playStep();
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                showBisector
                  ? 'bg-emerald-700 text-white'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              Perpendicular Bisector of AB
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <InteractiveCoordPlane
              range={7}
              size={400}
              testId="perp-bisector-grid"
              ariaLabel="Interactive Parallel and Perpendicular Bisector Grid"
              lines={lines}
              segments={[{ x1: ptA.x, y1: ptA.y, x2: ptB.x, y2: ptB.y, color: '#6366f1', width: 3.4 }]}
              points={points}
              extraSvg={(toPx) => {
                if (!showBisector || !nonDegenerate) return null;
                const len = Math.hypot(metrics.dx, metrics.dy);
                const ux = (metrics.dx / len) * 0.55;
                const uy = (metrics.dy / len) * 0.55;
                const vx = -uy;
                const vy = ux;
                const mx = metrics.midpoint.x;
                const my = metrics.midpoint.y;
                const p1 = toPx(mx + ux, my + uy);
                const p2 = toPx(mx + ux + vx, my + uy + vy);
                const p3 = toPx(mx + vx, my + vy);

                const nx = (-metrics.dy / len) * 0.25;
                const ny = (metrics.dx / len) * 0.25;
                const amX = (ptA.x + mx) / 2;
                const amY = (ptA.y + my) / 2;
                const mbX = (mx + ptB.x) / 2;
                const mbY = (my + ptB.y) / 2;
                const t1a = toPx(amX - nx, amY - ny);
                const t1b = toPx(amX + nx, amY + ny);
                const t2a = toPx(mbX - nx, mbY - ny);
                const t2b = toPx(mbX + nx, mbY + ny);

                return (
                  <g>
                    <polyline
                      points={`${p1.x},${p1.y} ${p2.x},${p2.y} ${p3.x},${p3.y}`}
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="2"
                    />
                    <line x1={t1a.x} y1={t1a.y} x2={t1b.x} y2={t1b.y} stroke="#6366f1" strokeWidth="2.2" />
                    <line x1={t2a.x} y1={t2a.y} x2={t2b.x} y2={t2b.y} stroke="#6366f1" strokeWidth="2.2" />
                  </g>
                );
              }}
            />
          </div>

          <div className="space-y-4 lg:col-span-6">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/60">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Base Segment <MathTex tex="AB" /> Gradient
                </div>
                <div className="mt-1 text-base font-bold text-slate-900 dark:text-slate-100">
                  <MathTex tex={Number.isFinite(metrics.m) ? toFracTex(metrics.m) : '\\text{Undefined}'} />
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/60">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Midpoint <MathTex tex="M" /> of <MathTex tex="AB" />
                </div>
                <div className="mt-1 text-base font-bold text-slate-900 dark:text-slate-100">
                  <MathTex tex={`(${formatNum(metrics.midpoint.x)},\\; ${formatNum(metrics.midpoint.y)})`} />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800/60 dark:bg-emerald-950/35" data-testid="perp-bisector-readout">
              <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                Perpendicular Bisector of <MathTex tex="AB" /> (Green Solid Line)
              </div>
              <div className="mt-2 space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
                <div>
                  1. Midpoint: <MathTex tex={`M = (${formatNum(metrics.midpoint.x)},\\; ${formatNum(metrics.midpoint.y)})`} />
                </div>
                <div>
                  2. Flip &amp; Switch gradient:{' '}
                  <MathTex tex={`m_{\\perp} = ${Number.isFinite(metrics.mPerp) ? toFracTex(metrics.mPerp) : '\\text{Undefined}'}`} />
                </div>
              </div>
              <div className="mt-2.5 text-lg font-bold text-emerald-950 dark:text-emerald-200">
                {showBisector ? (
                  nonDegenerate ? (
                    <MathTex tex={bisectorEqTex} />
                  ) : (
                    'Move A and B apart'
                  )
                ) : (
                  'Hidden'
                )}
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm dark:border-slate-700 dark:bg-slate-800/60">
              <div className="font-semibold text-sky-800 dark:text-sky-300">
                Parallel through <MathTex tex={`P(${ptP.x}, ${ptP.y})`} />:{' '}
                {showParallel ? <MathTex tex={parEqTex} /> : 'Hidden'}
              </div>
              <div className="font-semibold text-rose-800 dark:text-rose-300">
                Perpendicular through <MathTex tex={`P(${ptP.x}, ${ptP.y})`} />:{' '}
                {showPerp ? <MathTex tex={perpEqTex} /> : 'Hidden'}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setPtA({ x: -4, y: -1 });
                  setPtB({ x: 4, y: 3 });
                  setPtP({ x: -2, y: 4 });
                  audioEngine.playStep();
                }}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                Gentle Slope
              </button>
              <button
                type="button"
                onClick={() => {
                  setPtA({ x: -2, y: -4 });
                  setPtB({ x: 2, y: 4 });
                  setPtP({ x: 3, y: 0 });
                  audioEngine.playStep();
                }}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                Steep Slope
              </button>
              <button
                type="button"
                onClick={() => {
                  setPtA({ x: -4, y: 2 });
                  setPtB({ x: 4, y: 2 });
                  setPtP({ x: 1, y: -2 });
                  audioEngine.playStep();
                }}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                Horizontal AB
              </button>
            </div>
          </div>
        </div>
      </section>

      <GuidedWorkedExamples examples={WORKED_EXAMPLES.parallel} onCelebrate={onCelebrate} />
    </div>
  );
};
