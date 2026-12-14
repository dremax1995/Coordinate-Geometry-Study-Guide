import React, { useState } from 'react';
import { Volume2, ArrowRight, Shuffle, RotateCcw, Lightbulb, CheckCircle2, AlertCircle } from 'lucide-react';
import { InteractiveCoordPlane } from '../InteractiveCoordPlane';
import { GuidedWorkedExamples } from '../GuidedWorkedExamples';
import { TopicStudySection } from '../TopicStudySection';
import { WORKED_EXAMPLES } from '../../data/lessons';
import { computeSegmentMetrics, parseNumberOrFrac, Point, toFracTex } from '../../utils/mathEngine';
import { audioEngine } from '../../utils/audioEngine';
import { MathTex } from '../MathTex';

interface Props {
  onCelebrate: (opts: { toast?: string; confetti?: number; rocket?: { title: string; sub: string } }) => void;
  onJumpPractice: () => void;
}

const SEGMENTS_POOL = [
  { x1: -4, y1: -2, x2: 2, y2: 4 },
  { x1: -3, y1: 5, x2: 3, y2: -1 },
  { x1: -2, y1: -4, x2: 2, y2: 4 },
  { x1: -4, y1: 3, x2: 4, y2: -1 },
  { x1: -3, y1: -2, x2: 3, y2: 2 },
  { x1: -2, y1: 5, x2: 2, y2: -3 },
];

export const GradientsTab: React.FC<Props> = ({ onCelebrate, onJumpPractice }) => {
  const [ptA, setPtA] = useState<Point>({ x: -2, y: -2 });
  const [ptB, setPtB] = useState<Point>({ x: 2, y: 4 });
  const metrics = computeSegmentMetrics(ptA, ptB);

  const gradLabel =
    metrics.dx === 0
      ? 'Undefined (Vertical)'
      : metrics.dy === 0
        ? 'Zero (Horizontal)'
        : metrics.m > 0
          ? 'Positive (Uphill ↗)'
          : 'Negative (Downhill ↘)';

  const [segIdx, setSegIdx] = useState(0);
  const [triPts, setTriPts] = useState<Point[]>([]);
  const [showLattice, setShowLattice] = useState(false);
  const [inRise, setInRise] = useState('');
  const [inRun, setInRun] = useState('');
  const [inGrad, setInGrad] = useState('');
  const [triFeedback, setTriFeedback] = useState<{ ok: boolean; msg: React.ReactNode } | null>(null);

  const seg = SEGMENTS_POOL[segIdx];
  const segM = (seg.y2 - seg.y1) / (seg.x2 - seg.x1);
  const segC = seg.y1 - segM * seg.x1;

  const isOnSegment = (pt: Point) =>
    Math.abs(pt.y - (segM * pt.x + segC)) < 1e-6 &&
    pt.x >= Math.min(seg.x1, seg.x2) &&
    pt.x <= Math.max(seg.x1, seg.x2);

  const handleTriClick = (pt: Point) => {
    if (triPts.length >= 3) return;
    if (triPts.length === 0) {
      if (!isOnSegment(pt)) {
        audioEngine.playIncorrect();
        onCelebrate({ toast: 'Click directly on a grid corner ON the blue line.' });
        return;
      }
      setTriPts([pt]);
      audioEngine.playStep();
    } else if (triPts.length === 1) {
      const p0 = triPts[0];
      if ((pt.x === p0.x && pt.y === p0.y) || (pt.x !== p0.x && pt.y !== p0.y)) {
        audioEngine.playIncorrect();
        onCelebrate({ toast: 'The corner must share x or y with your first point.' });
        return;
      }
      setTriPts([...triPts, pt]);
      audioEngine.playStep();
    } else if (triPts.length === 2) {
      const [p0, corner] = triPts;
      if (!isOnSegment(pt) || (pt.x === p0.x && pt.y === p0.y)) {
        audioEngine.playIncorrect();
        onCelebrate({ toast: 'Click a second DIFFERENT grid corner ON the blue line.' });
        return;
      }
      const validRightAngle =
        (corner.x === p0.x && corner.y === pt.y) || (corner.y === p0.y && corner.x === pt.x);
      if (!validRightAngle) {
        audioEngine.playIncorrect();
        onCelebrate({ toast: 'That vertex does not form a right-angled triangle with your corner.' });
        return;
      }
      setTriPts([...triPts, pt]);
      audioEngine.playStep();
    }
  };

  const newTriangleChallenge = () => {
    setSegIdx((i) => (i + 1) % SEGMENTS_POOL.length);
    setTriPts([]);
    setShowLattice(false);
    setInRise('');
    setInRun('');
    setInGrad('');
    setTriFeedback(null);
    audioEngine.playStep();
  };

  const checkTriangleChallenge = () => {
    if (triPts.length < 3) {
      audioEngine.playIncorrect();
      setTriFeedback({ ok: false, msg: 'Click all 3 right-triangle vertices on the grid first.' });
      return;
    }
    const [p1, , p2] = triPts;
    const left = p1.x < p2.x ? p1 : p2;
    const right = p1.x < p2.x ? p2 : p1;
    const expRise = right.y - left.y;
    const expRun = right.x - left.x;
    const expM = expRise / expRun;

    const uRise = parseNumberOrFrac(inRise);
    const uRun = parseNumberOrFrac(inRun);
    const uM = parseNumberOrFrac(inGrad);

    const matchLR = Math.abs(uRise - expRise) < 1e-4 && Math.abs(uRun - expRun) < 1e-4;
    const matchRL = Math.abs(uRise - -expRise) < 1e-4 && Math.abs(uRun - -expRun) < 1e-4;
    const matchM = !Number.isNaN(uM) && Math.abs(uM - expM) < 1e-4;

    if ((matchLR || matchRL) && matchM) {
      audioEngine.playCorrect();
      onCelebrate({ confetti: 60, toast: 'Spot-on slope triangle!' });
      setTriFeedback({
        ok: true,
        msg: (
          <span>
            Correct! <MathTex tex={`\\text{Rise} = ${expRise}`} />, <MathTex tex={`\\text{Run} = ${expRun}`} />, so{' '}
            <MathTex tex={`m = ${toFracTex(expM)}`} />.
          </span>
        ),
      });
    } else {
      audioEngine.playIncorrect();
      setTriFeedback({
        ok: false,
        msg: (
          <span>
            Check your triangle legs from <MathTex tex={`(${left.x}, ${left.y})`} /> to{' '}
            <MathTex tex={`(${right.x}, ${right.y})`} />: <MathTex tex={`\\text{Run} = ${expRun}`} />,{' '}
            <MathTex tex={`\\text{Rise} = ${expRise}`} />.
          </span>
        ),
      });
    }
  };

  const latticePoints: { x: number; y: number; color: string; r: number }[] = [];
  if (showLattice) {
    for (let x = Math.min(seg.x1, seg.x2); x <= Math.max(seg.x1, seg.x2); x++) {
      const y = segM * x + segC;
      if (Math.abs(y - Math.round(y)) < 1e-6) {
        latticePoints.push({ x, y: Math.round(y), color: '#0284c7', r: 4.5 });
      }
    }
  }

  const fmtParen = (v: number) => (v < 0 ? `(${v})` : String(v));

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="theme-banner flex flex-wrap items-center justify-between gap-4 rounded-xl border px-6 py-5">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Gradients (Slopes) &amp; Straight Lines
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Measure steepness and direction using Rise over Run across positive, negative, zero, and undefined slopes.
          </p>
        </div>
        <button
          type="button"
          onClick={onJumpPractice}
          className="theme-btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition-colors cursor-pointer"
        >
          <span>Practise 10 Gradient Questions</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </section>

      {/* Study Notes & YouTube Links */}
      <TopicStudySection topic="gradients" />

      {/* Formula Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <div className="theme-text-accent text-lg font-semibold">
            <MathTex tex="m = \frac{\text{Rise}}{\text{Run}} = \frac{y_2 - y_1}{x_2 - x_1}" />
          </div>
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs font-medium text-slate-600 dark:text-slate-300">
            <span className="text-emerald-700 dark:text-emerald-400">
              <MathTex tex="m > 0" />: Uphill ↗
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-rose-700 dark:text-rose-400">
              <MathTex tex="m < 0" />: Downhill ↘
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-amber-700 dark:text-amber-400">
              <MathTex tex="m = 0" />: Horizontal →
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-slate-700 dark:text-slate-300">Undefined: Vertical ↑</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            audioEngine.speak(
              'Gradient m equals rise divided by run, which is y 2 minus y 1 over x 2 minus x 1. Positive slopes go uphill, negative slopes go downhill, horizontal lines have zero gradient, and vertical lines are undefined.',
              true
            )
          }
          className="theme-soft-surface theme-text-accent inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold hover:opacity-90 cursor-pointer"
        >
          <Volume2 className="h-3.5 w-3.5" />
          <span>Listen</span>
        </button>
      </div>

      {/* Manipulable Gradient & Rise/Run Triangle Simulator */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Manipulable Gradient &amp; Rise/Run Triangle Simulator
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Drag endpoints <MathTex tex="A" /> and <MathTex tex="B" /> or choose a preset to observe how rise, run, length, and gradient respond live.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Gradient type presets">
            <button
              type="button"
              onClick={() => {
                setPtA({ x: -2, y: -2 });
                setPtB({ x: 2, y: 4 });
                audioEngine.playStep();
              }}
              className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              Positive (+)
            </button>
            <button
              type="button"
              onClick={() => {
                setPtA({ x: -2, y: 5 });
                setPtB({ x: 2, y: -3 });
                audioEngine.playStep();
              }}
              className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              Negative (−)
            </button>
            <button
              type="button"
              onClick={() => {
                setPtA({ x: -4, y: 3 });
                setPtB({ x: 4, y: 3 });
                audioEngine.playStep();
              }}
              className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              Zero (<MathTex tex="m = 0" />)
            </button>
            <button
              type="button"
              onClick={() => {
                setPtA({ x: 2, y: -4 });
                setPtB({ x: 2, y: 5 });
                audioEngine.playStep();
              }}
              className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              Undefined
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <InteractiveCoordPlane
              range={7}
              size={400}
              testId="grad-sim-grid"
              ariaLabel="Gradient Slope Triangle Simulator"
              polygons={
                metrics.dx !== 0 && metrics.dy !== 0
                  ? [{ points: [[ptA.x, ptA.y], [ptB.x, ptA.y], [ptB.x, ptB.y]], fill: 'rgba(14, 165, 233, 0.14)' }]
                  : []
              }
              segments={
                metrics.dx !== 0 && metrics.dy !== 0
                  ? [
                      { x1: ptA.x, y1: ptA.y, x2: ptB.x, y2: ptA.y, color: '#d97706', width: 2.2, dash: '5 4' },
                      { x1: ptB.x, y1: ptA.y, x2: ptB.x, y2: ptB.y, color: '#e11d48', width: 2.2, dash: '5 4' },
                      { x1: ptA.x, y1: ptA.y, x2: ptB.x, y2: ptB.y, color: '#6366f1', width: 3.4 },
                    ]
                  : [{ x1: ptA.x, y1: ptA.y, x2: ptB.x, y2: ptB.y, color: '#6366f1', width: 3.4 }]
              }
              texts={
                metrics.dx !== 0 && metrics.dy !== 0
                  ? [
                      { x: (ptA.x + ptB.x) / 2, y: ptA.y - 0.6, text: `Run = ${metrics.dx}`, color: '#d97706', size: 11 },
                      { x: ptB.x + 0.9, y: (ptA.y + ptB.y) / 2, text: `Rise = ${metrics.dy}`, color: '#e11d48', size: 11 },
                    ]
                  : []
              }
              points={[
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
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Vertical Change (Rise)</div>
                <div className="mt-1 text-base font-bold text-slate-900 dark:text-slate-100">
                  <MathTex tex={metrics.dy > 0 ? `+${metrics.dy}` : String(metrics.dy)} />
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Horizontal Change (Run)</div>
                <div className="mt-1 text-base font-bold text-slate-900 dark:text-slate-100">
                  <MathTex tex={metrics.dx > 0 ? `+${metrics.dx}` : String(metrics.dx)} />
                </div>
              </div>
              <div className="theme-soft-surface rounded-lg border p-3">
                <div className="theme-text-accent text-xs font-medium">
                  Gradient (<MathTex tex="m" />)
                </div>
                <div className="theme-text-accent mt-1 text-base font-bold" data-testid="grad-m-val">
                  <MathTex tex={metrics.dx === 0 ? '\\text{Undefined}' : toFracTex(metrics.m)} />
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Segment Length</div>
                <div className="mt-1 text-base font-bold text-slate-900 dark:text-slate-100">
                  <MathTex
                    tex={
                      Number.isInteger(metrics.distance)
                        ? String(metrics.distance)
                        : metrics.distance.toFixed(2)
                    }
                  />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 dark:border-slate-800 dark:bg-slate-800/60">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Classification: <span className="theme-text-accent">{gradLabel}</span>
              </div>
              <div className="space-y-2 text-sm text-slate-900 dark:text-slate-100">
                <div>
                  <MathTex tex={`m = \\frac{${ptB.y} - ${fmtParen(ptA.y)}}{${ptB.x} - ${fmtParen(ptA.x)}}`} />
                </div>
                <div>
                  <MathTex tex={`m = \\frac{${metrics.dy}}{${metrics.dx}}`} />
                </div>
                <div className="theme-text-accent font-bold">
                  {metrics.dx === 0 ? (
                    <MathTex tex="\text{Undefined (division by zero)}" />
                  ) : (
                    <MathTex tex={`m = ${toFracTex(metrics.m)}`} />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Click-and-Draw Slope Triangle Challenge */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Click-and-Draw Slope Triangle Challenge
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {triPts.length === 0 && 'Step 1: Click a grid corner ON the blue line segment.'}
              {triPts.length === 1 && 'Step 2: Click the right-angle corner (aligned horizontally or vertically).'}
              {triPts.length === 2 && 'Step 3: Click a second grid corner ON the blue line to close the triangle.'}
              {triPts.length === 3 && 'Triangle complete! Enter Rise, Run, and Gradient below.'}
            </p>
          </div>
          <button
            type="button"
            onClick={newTriangleChallenge}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-700 cursor-pointer"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>New Line Segment</span>
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <InteractiveCoordPlane
              range={6}
              size={390}
              testId="tri-challenge-grid"
              ariaLabel="Click and Draw Slope Triangle Grid"
              polygons={
                triPts.length === 3
                  ? [{ points: triPts.map((p) => [p.x, p.y]), fill: 'rgba(16, 185, 129, 0.16)', stroke: '#059669', width: 2 }]
                  : []
              }
              segments={[
                { x1: seg.x1, y1: seg.y1, x2: seg.x2, y2: seg.y2, color: '#2563eb', width: 3.5 },
                ...(triPts.length >= 2
                  ? [{ x1: triPts[0].x, y1: triPts[0].y, x2: triPts[1].x, y2: triPts[1].y, color: '#d97706', width: 2.4, dash: '5 3' }]
                  : []),
                ...(triPts.length === 3
                  ? [{ x1: triPts[1].x, y1: triPts[1].y, x2: triPts[2].x, y2: triPts[2].y, color: '#d97706', width: 2.4, dash: '5 3' }]
                  : []),
              ]}
              points={[
                ...latticePoints,
                ...triPts.map((p, i) => ({
                  x: p.x,
                  y: p.y,
                  label: `(${p.x}, ${p.y})`,
                  color: i === 1 ? '#d97706' : '#059669',
                })),
              ]}
              onGridClick={handleTriClick}
            />
          </div>

          <div className="space-y-4 lg:col-span-6">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
              <strong className="text-slate-900 dark:text-slate-100">How to complete:</strong>
              <ol className="mt-1.5 list-decimal space-y-1 pl-5 text-xs">
                <li>Click a grid intersection point on the blue line.</li>
                <li>Click a right-angle corner sharing the same <MathTex tex="x" /> or <MathTex tex="y" /> coordinate.</li>
                <li>Click a second grid intersection on the blue line to complete your right triangle.</li>
                <li>Enter Rise, Run, and simplified Gradient <MathTex tex="m" /> below.</li>
              </ol>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setTriPts([]);
                  setTriFeedback(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Redraw Triangle</span>
              </button>
              <button
                type="button"
                onClick={() => setShowLattice(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                <Lightbulb className="h-3.5 w-3.5 text-amber-600" />
                <span>Show Grid Points</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="tri-rise" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Rise (<MathTex tex="\Delta y" />)
                </label>
                <input
                  id="tri-rise"
                  type="text"
                  value={inRise}
                  onChange={(e) => setInRise(e.target.value)}
                  placeholder="e.g. -4"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num text-slate-900 focus:border-indigo-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
              <div>
                <label htmlFor="tri-run" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Run (<MathTex tex="\Delta x" />)
                </label>
                <input
                  id="tri-run"
                  type="text"
                  value={inRun}
                  onChange={(e) => setInRun(e.target.value)}
                  placeholder="e.g. 2"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num text-slate-900 focus:border-indigo-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
              <div>
                <label htmlFor="tri-grad" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Gradient (<MathTex tex="m" />)
                </label>
                <input
                  id="tri-grad"
                  type="text"
                  value={inGrad}
                  onChange={(e) => setInGrad(e.target.value)}
                  placeholder="e.g. -2"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num text-slate-900 focus:border-indigo-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={checkTriangleChallenge}
              className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
            >
              Check My Triangle &amp; Gradient
            </button>

            {triFeedback && (
              <div
                className={`flex items-start gap-2 rounded-lg border p-3 text-xs font-semibold ${
                  triFeedback.ok
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-200'
                    : 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-700 dark:bg-rose-950/40 dark:text-rose-200'
                }`}
              >
                {triFeedback.ok ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <div>{triFeedback.msg}</div>
              </div>
            )}
          </div>
        </div>
      </section>

      <GuidedWorkedExamples examples={WORKED_EXAMPLES.gradients} onCelebrate={onCelebrate} />
    </div>
  );
};
