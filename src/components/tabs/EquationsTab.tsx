import React, { useState } from 'react';
import { Volume2, ArrowRight, ZoomIn, ZoomOut, Maximize2, RotateCcw } from 'lucide-react';
import {
  InteractiveCoordPlane,
  CoordViewState,
  GridLineOverlay,
  GridPointOverlay,
  GridSegmentOverlay,
  GridTextOverlay,
  niceGridStep,
} from '../InteractiveCoordPlane';
import { GuidedWorkedExamples } from '../GuidedWorkedExamples';
import { RandomLineChallenge } from '../RandomLineChallenge';
import { SignMatcherChallenge } from '../SignMatcherChallenge';
import { TopicStudySection } from '../TopicStudySection';
import { WORKED_EXAMPLES } from '../../data/lessons';
import { formatEqTex, formatNum, parseLinearEquation, toFrac, toFracTex } from '../../utils/mathEngine';
import { audioEngine } from '../../utils/audioEngine';
import { MathTex } from '../MathTex';

interface Props {
  onCelebrate: (opts: { toast?: string; confetti?: number; rocket?: { title: string; sub: string } }) => void;
  onJumpPractice: () => void;
}

const PRESET_EQUATIONS = [
  'y = 2x - 3',
  'y = -1/2x + 4',
  '3x + 2y = 6',
  'y - 2 = 3(x - 1)',
  'y = x - 100',
  'y = -4',
  'x = 3',
];

const DEFAULT_VIEW: CoordViewState = { centerX: 0, centerY: 0, halfSpan: 7 };

function computeAutoFitView(parsed: ReturnType<typeof parseLinearEquation>): CoordViewState {
  if (!parsed) return DEFAULT_VIEW;
  if (parsed.kind === 'x') {
    const k = parsed.k;
    const span = Math.max(7, Math.ceil(Math.abs(k) * 1.4));
    return { centerX: Math.abs(k) > 5 ? k * 0.5 : 0, centerY: 0, halfSpan: span };
  }
  const { m, c } = parsed;
  if (Math.abs(m) < 1e-7) {
    const span = Math.max(7, Math.ceil(Math.abs(c) * 1.4));
    return { centerX: 0, centerY: Math.abs(c) > 5 ? c * 0.5 : 0, halfSpan: span };
  }
  const xi = -c / m;
  const maxX = Math.max(Math.abs(xi), 5);
  const maxY = Math.max(Math.abs(c), 5);
  const cx = Math.abs(xi) > 8 ? xi * 0.5 : 0;
  const cy = Math.abs(c) > 8 ? c * 0.5 : 0;
  const neededSpan = Math.max(7, Math.ceil(Math.max(Math.abs(xi - cx), Math.abs(cx), Math.abs(c - cy), Math.abs(cy)) * 1.45));
  void maxX;
  void maxY;
  return { centerX: cx, centerY: cy, halfSpan: Math.min(5000, neededSpan) };
}

export const EquationsTab: React.FC<Props> = ({ onCelebrate, onJumpPractice }) => {
  const [eqInput, setEqInput] = useState('y = 2x - 3');
  const [view, setView] = useState<CoordViewState>(DEFAULT_VIEW);
  const parsed = parseLinearEquation(eqInput);

  const lines: GridLineOverlay[] = [];
  const points: GridPointOverlay[] = [];
  const segments: GridSegmentOverlay[] = [];
  const texts: GridTextOverlay[] = [];

  const minX = view.centerX - view.halfSpan;
  const maxX = view.centerX + view.halfSpan;
  const minY = view.centerY - view.halfSpan;
  const maxY = view.centerY + view.halfSpan;
  const inBounds = (x: number, y: number) =>
    x >= minX - 1e-6 && x <= maxX + 1e-6 && y >= minY - 1e-6 && y <= maxY + 1e-6;

  const isOffDefaultGrid = parsed
    ? parsed.kind === 'x'
      ? !inBounds(parsed.k, view.centerY)
      : !inBounds(0, parsed.c) &&
        (Math.abs(parsed.m) < 1e-7 || !inBounds(-parsed.c / parsed.m, 0))
    : false;

  if (parsed) {
    if (parsed.kind === 'x') {
      lines.push({ m: Infinity, c: parsed.k, color: '#3730a3', width: 3.2 });
      if (inBounds(parsed.k, 0)) {
        points.push({ x: parsed.k, y: 0, label: `(${formatNum(parsed.k)}, 0)`, color: '#e11d48' });
      }
    } else {
      const { m, c } = parsed;
      lines.push({ m, c, color: '#3730a3', width: 3.2 });
      if (inBounds(0, c)) {
        points.push({ x: 0, y: c, label: `(0, ${toFrac(c)})`, color: '#059669' });
      }
      if (Math.abs(m) > 1e-6) {
        const xi = -c / m;
        if (inBounds(xi, 0) && Math.abs(c) > 1e-6) {
          points.push({ x: xi, y: 0, label: `(${toFrac(xi)}, 0)`, color: '#e11d48', ly: 15 });
        }
      }
      // Adaptive slope triangle scaled cleanly to current zoom level
      const triStep = view.halfSpan <= 10 ? 1 : niceGridStep(view.halfSpan);
      const runAnchorX = Math.abs(c) <= view.halfSpan ? 0 : view.centerX;
      const runAnchorY = m * runAnchorX + c;
      const nextY = m * (runAnchorX + triStep) + c;
      if (inBounds(runAnchorX, runAnchorY) && inBounds(runAnchorX + triStep, nextY)) {
        segments.push({
          x1: runAnchorX,
          y1: runAnchorY,
          x2: runAnchorX + triStep,
          y2: runAnchorY,
          color: '#d97706',
          width: 2.2,
          dash: '4 3',
        });
        segments.push({
          x1: runAnchorX + triStep,
          y1: runAnchorY,
          x2: runAnchorX + triStep,
          y2: nextY,
          color: '#e11d48',
          width: 2.2,
          dash: '4 3',
        });
        const labelDy = view.halfSpan * 0.06;
        const labelDx = view.halfSpan * 0.08;
        texts.push({
          x: runAnchorX + triStep / 2,
          y: runAnchorY - labelDy,
          text: `+${formatNum(triStep)}`,
          color: '#b45309',
          size: 10.5,
        });
        texts.push({
          x: runAnchorX + triStep + labelDx,
          y: (runAnchorY + nextY) / 2,
          text: `${m * triStep >= 0 ? '+' : ''}${toFrac(m * triStep)}`,
          color: '#be123c',
          size: 10.5,
        });
      }
    }
  }

  const handleSelectEq = (nextEq: string) => {
    setEqInput(nextEq);
    const p = parseLinearEquation(nextEq);
    if (p) {
      const needsWide =
        p.kind === 'x' ? Math.abs(p.k) > 7 : Math.abs(p.c) > 7 || (Math.abs(p.m) > 1e-6 && Math.abs(-p.c / p.m) > 7);
      setView(needsWide ? computeAutoFitView(p) : DEFAULT_VIEW);
    }
    audioEngine.playStep();
  };

  const handleZoom = (factor: number) => {
    setView((prev) => ({
      ...prev,
      halfSpan: Math.max(2, Math.min(5000, Math.round(prev.halfSpan * factor * 10) / 10)),
    }));
    audioEngine.playStep();
  };

  const handleAutoFit = () => {
    if (!parsed) return;
    setView(computeAutoFitView(parsed));
    audioEngine.playStep();
  };

  return (
    <div className="space-y-6">
      <section className="theme-banner flex flex-wrap items-center justify-between gap-4 rounded-xl border px-6 py-5">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Straight-Line Equations (<MathTex tex="y = mx + c" />)
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Plot equations live with zoom and drag-panning, rearrange <MathTex tex="ax + by = c" />, and match sign clues to graphs.
          </p>
        </div>
        <button
          type="button"
          onClick={onJumpPractice}
          className="theme-btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition-colors cursor-pointer"
        >
          <span>Practise 10 Equation Questions</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </section>

      {/* Study Notes & YouTube Links (Clarifies meaning of line equation, m, and c) */}
      <TopicStudySection topic="equations" />

      {/* Live Equation Plotter */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Live Equation Plotter (&ldquo;Type It &amp; Watch It Appear&rdquo;)
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Supports <MathTex tex="y = mx + c" />, <MathTex tex="ax + by = c" />, and{' '}
              <MathTex tex="y - y_1 = m(x - x_1)" />. Drag the graph to pan, scroll or click buttons to zoom.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              audioEngine.speak(
                'Type any straight line equation such as y equals x minus 100 or 3 x plus 2 y equals 6, then zoom out or click Auto Fit to view distant intercepts.',
                true
              )
            }
            className="theme-soft-surface theme-text-accent inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold hover:opacity-90 cursor-pointer"
          >
            <Volume2 className="h-3.5 w-3.5" />
            <span>Listen</span>
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="space-y-2.5 lg:col-span-6">
            {/* Zoom & Pan Controls */}
            <div className="mx-auto flex max-w-[460px] flex-wrap items-center justify-between gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 dark:border-slate-700 dark:bg-slate-800/70">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleZoom(0.65)}
                  data-testid="plotter-zoom-in"
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                  <span>Zoom In</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleZoom(1.6)}
                  data-testid="plotter-zoom-out"
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                  <span>Zoom Out</span>
                </button>
                <button
                  type="button"
                  onClick={handleAutoFit}
                  disabled={!parsed}
                  data-testid="plotter-auto-fit"
                  className="theme-btn-primary inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold disabled:opacity-45 cursor-pointer"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>Auto-Fit Line</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setView(DEFAULT_VIEW);
                    audioEngine.playStep();
                  }}
                  data-testid="plotter-reset-view"
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              </div>
              <span
                className="font-mono-num text-[11px] font-semibold text-slate-600 dark:text-slate-300"
                data-testid="plotter-scale-readout"
              >
                Span ±{Math.round(view.halfSpan)}
              </span>
            </div>

            <InteractiveCoordPlane
              size={400}
              testId="live-plotter-grid"
              ariaLabel="Live Equation Plotter Coordinate Grid"
              panZoomEnabled={true}
              view={view}
              onViewChange={setView}
              lines={lines}
              segments={segments}
              points={points}
              texts={texts}
            />

            {isOffDefaultGrid && (
              <div className="mx-auto max-w-[460px] rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 dark:border-amber-700/70 dark:bg-amber-950/40 dark:text-amber-200">
                Line intercepts sit outside the current view — click <strong>Auto-Fit Line</strong> or <strong>Zoom Out</strong> to bring them onto the grid.
              </div>
            )}
          </div>

          <div className="space-y-4 lg:col-span-6">
            <div>
              <label htmlFor="live-eq-input" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                Type Linear Equation
              </label>
              <input
                id="live-eq-input"
                type="text"
                value={eqInput}
                onChange={(e) => setEqInput(e.target.value)}
                placeholder="e.g. y = x - 100 or 3x + 2y = 6"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-base font-mono-num font-semibold text-slate-900 focus:border-indigo-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {PRESET_EQUATIONS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handleSelectEq(preset)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-mono-num font-semibold transition-colors cursor-pointer ${
                    eqInput === preset
                      ? 'theme-btn-primary'
                      : 'border border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>

            {!parsed ? (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
                Enter a valid linear equation (for example: <MathTex tex="y = 2x - 3" /> or <MathTex tex="y = x - 100" />).
              </div>
            ) : parsed.kind === 'x' ? (
              <div className="theme-soft-surface rounded-xl border p-4 space-y-1.5" data-testid="live-eq-readout">
                <div className="theme-text-accent text-xs font-semibold">Vertical Line</div>
                <div className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  <MathTex tex={`x = ${formatNum(parsed.k)}`} />
                </div>
                <div className="text-sm text-slate-700 dark:text-slate-200">
                  Every point shares <MathTex tex={`x = ${formatNum(parsed.k)}`} />. Gradient is <strong>Undefined</strong>.
                </div>
              </div>
            ) : (
              <div className="space-y-3" data-testid="live-eq-readout">
                <div className="theme-soft-surface rounded-xl border p-4">
                  <div className="theme-text-accent text-xs font-semibold">
                    Standard <MathTex tex="y = mx + c" /> Form
                  </div>
                  <div className="theme-text-accent mt-1.5 text-xl font-bold">
                    <MathTex tex={formatEqTex(parsed.m, parsed.c)} />
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 space-y-2 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-200">
                  <div>
                    <strong>Gradient (<MathTex tex="m" />):</strong> <MathTex tex={toFracTex(parsed.m)} />
                  </div>
                  <div>
                    <strong><MathTex tex="y" />-intercept (<MathTex tex="c" />):</strong> <MathTex tex={toFracTex(parsed.c)} /> (crosses at <MathTex tex={`(0, ${toFracTex(parsed.c)})`} />)
                  </div>
                  <div>
                    <strong><MathTex tex="x" />-intercept:</strong>{' '}
                    {Math.abs(parsed.m) < 1e-7 ? (
                      'None (horizontal line)'
                    ) : (
                      <MathTex tex={`(${toFracTex(-parsed.c / parsed.m)}, 0)`} />
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Random Line & Sign Matcher Challenges */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <RandomLineChallenge onCelebrate={onCelebrate} showStreak={false} />
        <SignMatcherChallenge onCelebrate={onCelebrate} showStreak={false} />
      </div>

      <GuidedWorkedExamples examples={WORKED_EXAMPLES.equations} onCelebrate={onCelebrate} />
    </div>
  );
};
