import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { InteractiveCoordPlane, GridLineOverlay, GridPointOverlay, GridSegmentOverlay } from '../InteractiveCoordPlane';
import { GuidedWorkedExamples } from '../GuidedWorkedExamples';
import { TopicStudySection } from '../TopicStudySection';
import { WORKED_EXAMPLES } from '../../data/lessons';
import { computeIntersection, formatEqTex, parseLinearEquation, toFrac, toFracTex } from '../../utils/mathEngine';
import { audioEngine } from '../../utils/audioEngine';
import { MathTex } from '../MathTex';

interface Props {
  onCelebrate: (opts: { toast?: string; confetti?: number; rocket?: { title: string; sub: string } }) => void;
  onJumpPractice: () => void;
}

export const IntersectingTab: React.FC<Props> = ({ onCelebrate, onJumpPractice }) => {
  const [l1Input, setL1Input] = useState('y = 2x - 1');
  const [l2Input, setL2Input] = useState('y = -x + 5');

  const l1 = parseLinearEquation(l1Input);
  const l2 = parseLinearEquation(l2Input);

  const lines: GridLineOverlay[] = [];
  const segments: GridSegmentOverlay[] = [];
  const points: GridPointOverlay[] = [];

  if (l1) {
    lines.push({
      m: l1.m,
      c: l1.kind === 'x' ? l1.k : l1.c,
      color: '#6366f1',
      width: 3,
    });
  }
  if (l2) {
    lines.push({
      m: l2.m,
      c: l2.kind === 'x' ? l2.k : l2.c,
      color: '#e11d48',
      width: 3,
    });
  }

  const intersection = l1 && l2 ? computeIntersection(l1, l2) : null;
  if (intersection && intersection.status === 'unique') {
    const { x, y } = intersection.point;
    segments.push({ x1: x, y1: 0, x2: x, y2: y, color: '#059669', dash: '4 3', width: 1.6 });
    segments.push({ x1: 0, y1: y, x2: x, y2: y, color: '#059669', dash: '4 3', width: 1.6 });
    points.push({
      x,
      y,
      label: `(${toFrac(x)}, ${toFrac(y)})`,
      color: '#059669',
      r: 6.5,
    });
  }

  const applyPreset = (e1: string, e2: string) => {
    setL1Input(e1);
    setL2Input(e2);
    audioEngine.playStep();
  };

  return (
    <div className="space-y-6">
      <section className="theme-banner flex flex-wrap items-center justify-between gap-4 rounded-xl border px-6 py-5">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Intersecting Lines &amp; Simultaneous Solutions
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Where two lines cross, their coordinates <MathTex tex="(x, y)" /> satisfy both linear equations simultaneously.
          </p>
        </div>
        <button
          type="button"
          onClick={onJumpPractice}
          className="theme-btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition-colors cursor-pointer"
        >
          <span>Practise 10 Intersecting Lines Questions</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </section>

      {/* Study Notes & YouTube Links */}
      <TopicStudySection topic="intersecting" />

      {/* Solver Visualiser */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Intersecting Lines Solver Visualiser
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Edit both equations to observe the exact crossing coordinates and vertical algebraic verification.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => applyPreset('y = 2x - 1', 'y = -x + 5')}
              className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              Clean Cross
            </button>
            <button
              type="button"
              onClick={() => applyPreset('3x + y = 7', 'x - y = 1')}
              className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              Standard Form
            </button>
            <button
              type="button"
              onClick={() => applyPreset('y = 2x + 3', 'y = 2x - 2')}
              className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              Parallel (No Cross)
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <InteractiveCoordPlane
              range={7}
              size={400}
              testId="intersect-sim-grid"
              ariaLabel="Intersecting Lines Coordinate Grid"
              lines={lines}
              segments={segments}
              points={points}
            />
          </div>

          <div className="space-y-4 lg:col-span-6">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="int-l1-in" className="theme-text-accent block text-xs font-bold">
                  Line <MathTex tex="L_1" /> (Indigo)
                </label>
                <input
                  id="int-l1-in"
                  type="text"
                  value={l1Input}
                  onChange={(e) => setL1Input(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono-num font-semibold text-slate-900 focus:border-indigo-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-indigo-400"
                />
              </div>
              <div>
                <label htmlFor="int-l2-in" className="block text-xs font-bold text-rose-700 dark:text-rose-300">
                  Line <MathTex tex="L_2" /> (Rose)
                </label>
                <input
                  id="int-l2-in"
                  type="text"
                  value={l2Input}
                  onChange={(e) => setL2Input(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono-num font-semibold text-slate-900 focus:border-rose-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-rose-400"
                />
              </div>
            </div>

            {!l1 || !l2 ? (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/35 dark:text-rose-200">
                Enter two valid linear equations (for example: <MathTex tex="y = 2x - 1" /> and <MathTex tex="3x + y = 7" />).
              </div>
            ) : intersection?.status === 'unique' ? (
              <div className="space-y-3" data-testid="intersect-result">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800/60 dark:bg-emerald-950/35">
                  <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                    Exact Point of Intersection
                  </div>
                  <div className="mt-1.5 text-xl font-bold text-emerald-950 dark:text-emerald-200">
                    <MathTex tex={`(${toFracTex(intersection.point.x)},\\; ${toFracTex(intersection.point.y)})`} />
                  </div>
                </div>
                <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    Vertical Algebraic Verification:
                  </div>
                  <div>
                    1. <MathTex tex={l1.kind === 'x' ? `x = ${toFracTex(l1.k)}` : formatEqTex(l1.m, l1.c)} />
                  </div>
                  <div>
                    2. <MathTex tex={l2.kind === 'x' ? `x = ${toFracTex(l2.k)}` : formatEqTex(l2.m, l2.c)} />
                  </div>
                  <div>
                    3. Solving simultaneously gives <MathTex tex={`x = ${toFracTex(intersection.point.x)}`} />
                  </div>
                  <div>
                    4. Substituting back gives <MathTex tex={`y = ${toFracTex(intersection.point.y)}`} />
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm font-semibold text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/35 dark:text-amber-200" data-testid="intersect-result">
                {intersection?.status === 'coincident'
                  ? 'Coincident Lines: both equations represent the exact same line (infinitely many intersections).'
                  : 'No Intersection: the lines share the same gradient and are parallel.'}
              </div>
            )}
          </div>
        </div>
      </section>

      <GuidedWorkedExamples examples={WORKED_EXAMPLES.intersecting} onCelebrate={onCelebrate} />
    </div>
  );
};
