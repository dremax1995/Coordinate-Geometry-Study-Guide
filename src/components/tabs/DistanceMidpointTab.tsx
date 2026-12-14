import React, { useState } from 'react';
import { Volume2, ArrowRight } from 'lucide-react';
import { InteractiveCoordPlane } from '../InteractiveCoordPlane';
import { GuidedWorkedExamples } from '../GuidedWorkedExamples';
import { FormulaDerivationCanvas } from '../FormulaDerivationCanvas';
import { TopicStudySection } from '../TopicStudySection';
import { WORKED_EXAMPLES } from '../../data/lessons';
import { computeSegmentMetrics, formatNum, Point } from '../../utils/mathEngine';
import { audioEngine } from '../../utils/audioEngine';
import { MathTex } from '../MathTex';

interface Props {
  onCelebrate: (opts: { toast?: string; confetti?: number; rocket?: { title: string; sub: string } }) => void;
  onJumpPractice: () => void;
}

export const DistanceMidpointTab: React.FC<Props> = ({ onCelebrate, onJumpPractice }) => {
  const [ptA, setPtA] = useState<Point>({ x: -3, y: -1 });
  const [ptB, setPtB] = useState<Point>({ x: 1, y: 2 });

  const metrics = computeSegmentMetrics(ptA, ptB);

  const setPreset = (ax: number, ay: number, bx: number, by: number) => {
    setPtA({ x: ax, y: ay });
    setPtB({ x: bx, y: by });
    audioEngine.playStep();
  };

  const fmtParen = (v: number) => (v < 0 ? `(${v})` : String(v));

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="theme-banner flex flex-wrap items-center justify-between gap-4 rounded-xl border px-6 py-5">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Distance &amp; Midpoint of a Line Segment
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Use Pythagoras&rsquo; Theorem for length, and average the <MathTex tex="x" />- and <MathTex tex="y" />-coordinates for the midpoint.
          </p>
        </div>
        <button
          type="button"
          onClick={onJumpPractice}
          className="theme-btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition-colors cursor-pointer"
        >
          <span>Practise 10 Distance &amp; Midpoint Questions</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </section>

      {/* Study Notes & YouTube Links */}
      <TopicStudySection topic="distance" />

      {/* Formula Reference Pair */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-slate-900 dark:text-slate-100">Distance Formula</span>
            <button
              type="button"
              onClick={() =>
                audioEngine.speak(
                  'Distance equals the square root of x 2 minus x 1 squared, plus y 2 minus y 1 squared.',
                  true
                )
              }
              aria-label="Listen to distance formula"
              className="theme-text-accent rounded-md border border-slate-200 p-1 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Volume2 className="h-4 w-4" />
            </button>
          </div>
          <div className="theme-text-accent mt-2 text-lg">
            <MathTex tex="d = \sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-slate-900 dark:text-slate-100">Midpoint Formula</span>
            <button
              type="button"
              onClick={() =>
                audioEngine.speak(
                  'Midpoint M equals x 1 plus x 2 divided by 2, comma y 1 plus y 2 divided by 2.',
                  true
                )
              }
              aria-label="Listen to midpoint formula"
              className="theme-text-accent rounded-md border border-slate-200 p-1 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Volume2 className="h-4 w-4" />
            </button>
          </div>
          <div className="theme-text-accent mt-2 text-lg">
            <MathTex tex="M = \left(\frac{x_1 + x_2}{2},\; \frac{y_1 + y_2}{2}\right)" />
          </div>
        </div>
      </div>

      {/* Interactive Formula Derivation Canvas Animations */}
      <FormulaDerivationCanvas />

      {/* Interactive Explorer */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Interactive Distance &amp; Midpoint Explorer
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Drag points <MathTex tex="A" /> and <MathTex tex="B" /> on the coordinate grid to inspect Pythagoras&rsquo; legs and the exact midpoint.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Segment presets">
            <button
              type="button"
              onClick={() => setPreset(-3, -1, 1, 2)}
              className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              3-4-5 Triple
            </button>
            <button
              type="button"
              onClick={() => setPreset(-4, 2, 4, -4)}
              className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              6-8-10 Triple
            </button>
            <button
              type="button"
              onClick={() => setPreset(-2, 5, 3, -3)}
              className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              Mixed Negatives
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <InteractiveCoordPlane
              range={7}
              size={400}
              testId="distance-explorer-grid"
              ariaLabel="Interactive Distance and Midpoint Grid"
              polygons={
                metrics.dx !== 0 && metrics.dy !== 0
                  ? [{ points: [[ptA.x, ptA.y], [ptB.x, ptA.y], [ptB.x, ptB.y]], fill: 'rgba(14, 165, 233, 0.14)' }]
                  : []
              }
              segments={[
                { x1: ptA.x, y1: ptA.y, x2: ptB.x, y2: ptA.y, color: '#d97706', width: 2.2, dash: '5 4' },
                { x1: ptB.x, y1: ptA.y, x2: ptB.x, y2: ptB.y, color: '#e11d48', width: 2.2, dash: '5 4' },
                { x1: ptA.x, y1: ptA.y, x2: ptB.x, y2: ptB.y, color: '#6366f1', width: 3.4 },
              ]}
              texts={[
                { x: (ptA.x + ptB.x) / 2, y: ptA.y - 0.6, text: `Δx = ${metrics.dx}`, color: '#d97706', size: 11 },
                { x: ptB.x + 0.9, y: (ptA.y + ptB.y) / 2, text: `Δy = ${metrics.dy}`, color: '#e11d48', size: 11 },
              ]}
              points={[
                {
                  x: metrics.midpoint.x,
                  y: metrics.midpoint.y,
                  label: `M(${formatNum(metrics.midpoint.x)}, ${formatNum(metrics.midpoint.y)})`,
                  color: '#059669',
                  lx: 8,
                  ly: 14,
                },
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
                  color: '#e11d48',
                  draggable: true,
                  onDrag: (nx, ny) => setPtB({ x: nx, y: ny }),
                },
              ]}
            />
          </div>

          <div className="space-y-4 lg:col-span-6">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Point <MathTex tex="A(x_1, y_1)" />
                </div>
                <div className="mt-1 text-base font-bold text-slate-900 dark:text-slate-100">
                  <MathTex tex={`(${ptA.x}, ${ptA.y})`} />
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Point <MathTex tex="B(x_2, y_2)" />
                </div>
                <div className="mt-1 text-base font-bold text-slate-900 dark:text-slate-100">
                  <MathTex tex={`(${ptB.x}, ${ptB.y})`} />
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Horizontal &amp; Vertical Change</div>
                <div className="mt-1 text-base font-bold text-slate-900 dark:text-slate-100">
                  <MathTex tex={`\\Delta x = ${metrics.dx},\\; \\Delta y = ${metrics.dy}`} />
                </div>
              </div>
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 dark:border-emerald-700 dark:bg-emerald-950/40">
                <div className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
                  Midpoint <MathTex tex="M" />
                </div>
                <div className="mt-1 text-base font-bold text-emerald-900 dark:text-emerald-200" data-testid="dist-mid-val">
                  <MathTex tex={`(${formatNum(metrics.midpoint.x)}, ${formatNum(metrics.midpoint.y)})`} />
                </div>
              </div>
            </div>

            <div className="theme-soft-surface rounded-xl border p-4">
              <div className="theme-text-accent text-xs font-semibold">Live Distance Working</div>
              <div className="mt-2 space-y-2 text-sm text-slate-900 dark:text-slate-100" data-testid="dist-calc-val">
                <div>
                  <MathTex tex={`d = \\sqrt{(${ptB.x} - ${fmtParen(ptA.x)})^2 + (${ptB.y} - ${fmtParen(ptA.y)})^2}`} />
                </div>
                <div>
                  <MathTex tex={`d = \\sqrt{${fmtParen(metrics.dx)}^2 + ${fmtParen(metrics.dy)}^2}`} />
                </div>
                <div>
                  <MathTex tex={`d = \\sqrt{${metrics.distSq}}`} />
                </div>
                <div className="theme-text-accent font-bold">
                  <MathTex
                    tex={`d ${Number.isInteger(metrics.distance) ? '=' : '\\approx'} ${
                      Number.isInteger(metrics.distance) ? metrics.distance : metrics.distance.toFixed(2)
                    }`}
                  />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/60">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">Live Midpoint Working</div>
              <div className="mt-2 space-y-2 text-sm text-slate-900 dark:text-slate-100">
                <div>
                  <MathTex tex={`M = \\left(\\frac{${ptA.x} + ${fmtParen(ptB.x)}}{2},\\; \\frac{${ptA.y} + ${fmtParen(ptB.y)}}{2}\\right)`} />
                </div>
                <div>
                  <MathTex tex={`M = \\left(\\frac{${ptA.x + ptB.x}}{2},\\; \\frac{${ptA.y + ptB.y}}{2}\\right)`} />
                </div>
                <div className="font-bold text-emerald-800 dark:text-emerald-300">
                  <MathTex tex={`M = (${formatNum(metrics.midpoint.x)},\\; ${formatNum(metrics.midpoint.y)})`} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <GuidedWorkedExamples examples={WORKED_EXAMPLES.distance} onCelebrate={onCelebrate} />
    </div>
  );
};
