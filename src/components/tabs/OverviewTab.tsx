import React, { useEffect, useState } from 'react';
import { Volume2, Lock, RotateCcw, ArrowRight, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { InteractiveCoordPlane, GridLineOverlay, GridPointOverlay, GridSegmentOverlay, GridTextOverlay } from '../InteractiveCoordPlane';
import { checkAnswer, formatEqTex, parseNumberOrFrac, Point, toFracTex } from '../../utils/mathEngine';
import { audioEngine } from '../../utils/audioEngine';
import { MathTex, RichMathText } from '../MathTex';
import { TopicStudySection } from '../TopicStudySection';

interface Props {
  onCelebrate: (opts: { toast?: string; confetti?: number; rocket?: { title: string; sub: string } }) => void;
  onJumpPractice: (topic: 'distance' | 'gradients' | 'equations' | 'parallel' | 'intersecting') => void;
}

const WALK_STEPS = [
  {
    title: '1. One Point Alone Is Not Enough',
    desc: 'Infinitely many straight lines can rotate around a single point $A(1, 2)$. One point alone cannot lock down a unique line.',
    speech: 'Step 1. One point alone is not enough. Infinitely many straight lines pass through A 1, 2.',
  },
  {
    title: '2. Two Distinct Points Lock One Unique Line',
    desc: 'Placing a second distinct point $B(4, 5)$ stops the rotation. Exactly ONE straight line passes through both $A$ and $B$.',
    speech: 'Step 2. Two distinct points A 1, 2 and B 4, 5 lock down one unique straight line.',
  },
  {
    title: '3. Or One Point Plus a Fixed Gradient',
    desc: 'Starting at $A(1, 2)$ and fixing the gradient $m = -\\frac{1}{2}$ also determines one unique straight line.',
    speech: 'Step 3. One point plus a fixed gradient also determines a unique straight line.',
  },
];

export const OverviewTab: React.FC<Props> = ({ onCelebrate }) => {
  const [swappedDemo, setSwappedDemo] = useState(false);
  const [flipSample, setFlipSample] = useState('2/3');

  // Unique Line Discovery state
  const [ulMode, setUlMode] = useState<'walkthrough' | 'twoPoints' | 'pointGrad'>('walkthrough');
  const [walkStep, setWalkStep] = useState(0);
  const [spinAngle, setSpinAngle] = useState(0.4);
  const [ptA, setPtA] = useState<Point | null>(null);
  const [ptB, setPtB] = useState<Point | null>(null);
  const [ptP, setPtP] = useState<Point | null>(null);
  const [gradVal, setGradVal] = useState(1);
  const [gradLocked, setGradLocked] = useState(false);

  // Overview Check-in
  const [ciInput, setCiInput] = useState('');
  const [ciStatus, setCiStatus] = useState<'idle' | 'ok' | 'bad'>('idle');

  const isSpinning =
    (ulMode === 'walkthrough' && walkStep === 0) ||
    (ulMode === 'twoPoints' && ptA !== null && ptB === null) ||
    (ulMode === 'pointGrad' && ptP !== null && !gradLocked);

  useEffect(() => {
    if (!isSpinning) return;
    const id = setInterval(() => {
      setSpinAngle((a) => (a + 0.045) % (Math.PI * 2));
    }, 65);
    return () => clearInterval(id);
  }, [isSpinning]);

  const flipNum = parseNumberOrFrac(flipSample);
  const flipOnly = 1 / flipNum;
  const flipSwitch = -1 / flipNum;

  const resetSandbox = () => {
    setPtA(null);
    setPtB(null);
    setPtP(null);
    setGradLocked(false);
    setGradVal(1);
  };

  const handleModeChange = (m: 'walkthrough' | 'twoPoints' | 'pointGrad') => {
    setUlMode(m);
    resetSandbox();
    audioEngine.playStep();
  };

  const handleGridClick = (pt: Point) => {
    if (ulMode === 'walkthrough') return;
    if (ulMode === 'twoPoints') {
      if (!ptA) {
        setPtA(pt);
        audioEngine.playStep();
      } else if (!ptB) {
        if (pt.x === ptA.x && pt.y === ptA.y) {
          onCelebrate({ toast: 'Pick a second point distinct from A.' });
          return;
        }
        setPtB(pt);
        audioEngine.playCorrect();
        onCelebrate({ confetti: 45, toast: 'Unique line locked!' });
      }
    } else if (ulMode === 'pointGrad') {
      if (!ptP) {
        setPtP(pt);
        setGradLocked(false);
        audioEngine.playStep();
      }
    }
  };

  // Build overlays for InteractiveCoordPlane
  const lines: GridLineOverlay[] = [];
  const points: GridPointOverlay[] = [];
  const segments: GridSegmentOverlay[] = [];
  const texts: GridTextOverlay[] = [];

  if (ulMode === 'walkthrough') {
    if (walkStep === 0) {
      [-1.5, -0.5, 0.3, 1.2, 2.5].forEach((m) => {
        lines.push({ m, c: 2 - m * 1, color: '#94a3b8', width: 1.5, dash: '5 4', opacity: 0.75 });
      });
      const sm = Math.tan(spinAngle);
      lines.push({ m: sm, c: 2 - sm * 1, color: '#3730a3', width: 3 });
      points.push({ x: 1, y: 2, label: 'A(1, 2)', color: '#e11d48' });
    } else if (walkStep === 1) {
      lines.push({ m: 1, c: 1, color: '#059669', width: 3.2 });
      points.push({ x: 1, y: 2, label: 'A(1, 2)', color: '#3730a3' });
      points.push({ x: 4, y: 5, label: 'B(4, 5)', color: '#3730a3' });
      texts.push({ x: -2.2, y: 4, text: 'y = x + 1', color: '#059669', size: 13 });
    } else {
      lines.push({ m: -0.5, c: 2.5, color: '#0284c7', width: 3.2 });
      points.push({ x: 1, y: 2, label: 'A(1, 2)', color: '#3730a3' });
      segments.push({ x1: 1, y1: 2, x2: 3, y2: 2, color: '#d97706', dash: '4 3', width: 2.2 });
      segments.push({ x1: 3, y1: 2, x2: 3, y2: 1, color: '#e11d48', dash: '4 3', width: 2.2 });
      texts.push({ x: 2, y: 2.5, text: 'Run +2', color: '#b45309', size: 10.5 });
      texts.push({ x: 4.1, y: 1.5, text: 'Rise -1', color: '#be123c', size: 10.5 });
    }
  } else if (ulMode === 'twoPoints') {
    if (ptA && !ptB) {
      [-1, 0.5, 2].forEach((m) =>
        lines.push({ m, c: ptA.y - m * ptA.x, color: '#cbd5e1', dash: '4 4', width: 1.5 })
      );
      const sm = Math.tan(spinAngle);
      lines.push({ m: sm, c: ptA.y - sm * ptA.x, color: '#d97706', width: 2.5 });
      points.push({ x: ptA.x, y: ptA.y, label: `A(${ptA.x}, ${ptA.y})`, color: '#e11d48' });
    } else if (ptA && ptB) {
      const m = ptB.x === ptA.x ? Infinity : (ptB.y - ptA.y) / (ptB.x - ptA.x);
      const c = Number.isFinite(m) ? ptA.y - m * ptA.x : ptA.x;
      lines.push({ m, c, color: '#059669', width: 3.2 });
      points.push({ x: ptA.x, y: ptA.y, label: `A(${ptA.x}, ${ptA.y})`, color: '#3730a3' });
      points.push({ x: ptB.x, y: ptB.y, label: `B(${ptB.x}, ${ptB.y})`, color: '#3730a3' });
    }
  } else if (ulMode === 'pointGrad') {
    if (ptP) {
      if (!gradLocked) {
        const sm = Math.tan(spinAngle);
        lines.push({ m: sm, c: ptP.y - sm * ptP.x, color: '#cbd5e1', dash: '5 4', width: 1.5 });
      }
      lines.push({
        m: gradVal,
        c: ptP.y - gradVal * ptP.x,
        color: gradLocked ? '#059669' : '#0284c7',
        width: 3,
      });
      points.push({ x: ptP.x, y: ptP.y, label: `P(${ptP.x}, ${ptP.y})`, color: '#e11d48' });
    }
  }

  const twoPointEqTex =
    ptA && ptB
      ? ptA.x === ptB.x
        ? `x = ${ptA.x}`
        : formatEqTex(
            (ptB.y - ptA.y) / (ptB.x - ptA.x),
            ptA.y - ((ptB.y - ptA.y) / (ptB.x - ptA.x)) * ptA.x
          )
      : null;

  const ptGradEqTex = ptP ? formatEqTex(gradVal, ptP.y - gradVal * ptP.x) : null;

  const handleCheckMicro = () => {
    if (checkAnswer(ciInput, { type: 'number', value: 5 / 3 })) {
      setCiStatus('ok');
      audioEngine.playCorrect();
      onCelebrate({ confetti: 55, toast: 'Good job! Flip 3/5 and switch - to +.' });
    } else {
      setCiStatus('bad');
      audioEngine.playIncorrect();
    }
  };

  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <section className="theme-banner flex flex-wrap items-center justify-between gap-4 rounded-xl border px-6 py-5">
        <div className="max-w-2xl">
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            CSEC Coordinate Geometry Foundations
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Master straight-line graphs, gradients, perpendicular bisectors, and simultaneous intersections with interactive visualisers and step-by-step guidance.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            audioEngine.speak(
              'Welcome to your Grade 11 Coordinate Geometry Study Guide. Start with the Label First rule and the Flip and Switch rule, then explore the Unique Line Discovery lab.',
              true
            )
          }
          className="theme-soft-surface theme-text-accent inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold shadow-xs hover:opacity-90 transition-opacity cursor-pointer"
        >
          <Volume2 className="h-4 w-4" />
          <span>Listen to Overview</span>
        </button>
      </section>

      {/* Study Notes & YouTube Links */}
      <TopicStudySection topic="overview" />

      {/* Three Golden Rules Cards */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Rule 1: Label First */}
        <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              01. The &ldquo;Label First&rdquo; Rule
            </h3>
            <button
              type="button"
              onClick={() =>
                audioEngine.speak(
                  'Rule 1 is Label First. Write x 1, y 1 above your first point and x 2, y 2 above your second point so you never mix up the subtraction order.',
                  true
                )
              }
              aria-label="Listen to Label First rule"
              className="theme-text-accent rounded-lg border border-slate-200 p-1.5 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Volume2 className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-3 text-sm text-slate-600 leading-relaxed dark:text-slate-300">
            Always label <MathTex tex="(x_1, y_1)" /> and <MathTex tex="(x_2, y_2)" /> above your points before substituting. Swapping order between numerator and denominator is the most common CSEC exam slip.
          </p>
          <div className="mt-4 flex-1 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-sm dark:border-slate-800 dark:bg-slate-800/60">
            <div className="theme-text-accent font-semibold">
              Test with <MathTex tex="A(-3, 5)" /> and <MathTex tex="B(1, -7)" />
            </div>
            {!swappedDemo ? (
              <div className="mt-2 space-y-2 text-slate-800 dark:text-slate-100">
                <div>
                  <MathTex tex="(x_1, y_1) = (-3, 5),\quad (x_2, y_2) = (1, -7)" />
                </div>
                <div>
                  <MathTex tex="m = \frac{-7 - 5}{1 - (-3)}" />
                </div>
                <div>
                  <MathTex tex="m = \frac{-12}{4}" />
                </div>
                <div className="font-semibold text-emerald-700 dark:text-emerald-400">
                  <MathTex tex="m = -3" />
                </div>
              </div>
            ) : (
              <div className="mt-2 space-y-2 text-slate-800 dark:text-slate-100">
                <div>
                  <MathTex tex="(x_1, y_1) = (1, -7),\quad (x_2, y_2) = (-3, 5)" />
                </div>
                <div>
                  <MathTex tex="m = \frac{5 - (-7)}{-3 - 1}" />
                </div>
                <div>
                  <MathTex tex="m = \frac{12}{-4}" />
                </div>
                <div className="font-semibold text-emerald-700 dark:text-emerald-400">
                  <MathTex tex="m = -3\text{ (Identical!)}" />
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={() => setSwappedDemo((v) => !v)}
              className="mt-3 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              {swappedDemo ? 'Reset to A First' : 'Swap Labels (B First)'}
            </button>
          </div>
        </article>

        {/* Rule 2: Flip and Switch */}
        <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              02. The &ldquo;Flip and Switch&rdquo; Rule
            </h3>
            <button
              type="button"
              onClick={() =>
                audioEngine.speak(
                  'Rule 2 is Flip and Switch. For perpendicular lines, flip the gradient fraction upside down and switch the sign between positive and negative.',
                  true
                )
              }
              aria-label="Listen to Flip and Switch rule"
              className="theme-text-accent rounded-lg border border-slate-200 p-1.5 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Volume2 className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-3 text-sm text-slate-600 leading-relaxed dark:text-slate-300">
            Perpendicular lines satisfy <MathTex tex="m_1 \times m_2 = -1" />. Write <MathTex tex="m_1" /> as a fraction <MathTex tex="\frac{a}{b}" />, <strong>flip</strong> it to <MathTex tex="\frac{b}{a}" />, and <strong>switch</strong> its sign.
          </p>
          <div className="mt-4 flex-1 rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/60">
            <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Choose <MathTex tex="m_1" /> to test:
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[
                { raw: '2/3', tex: '\\frac{2}{3}' },
                { raw: '-4', tex: '-4' },
                { raw: '-1/5', tex: '-\\frac{1}{5}' },
                { raw: '1', tex: '1' },
              ].map((item) => (
                <button
                  key={item.raw}
                  type="button"
                  onClick={() => {
                    setFlipSample(item.raw);
                    audioEngine.playStep();
                  }}
                  className={`rounded-md px-2.5 py-1 text-sm font-semibold transition-colors cursor-pointer ${
                    flipSample === item.raw
                      ? 'theme-btn-primary'
                      : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  <MathTex tex={item.tex} />
                </button>
              ))}
            </div>
            <div className="mt-3 space-y-1.5 text-sm text-slate-800 dark:text-slate-100">
              <div>
                Given: <MathTex tex={`m_1 = ${toFracTex(flipNum)}`} />
              </div>
              <div>
                Flip fraction: <MathTex tex={toFracTex(flipOnly)} />
              </div>
              <div className="font-semibold text-emerald-700 dark:text-emerald-400">
                Switch sign: <MathTex tex={`m_2 = ${toFracTex(flipSwitch)}`} />
              </div>
            </div>
          </div>
        </article>

        {/* Rule 3: Syllabus Reminders */}
        <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              03. Key CSEC Syllabus Reminders
            </h3>
            <button
              type="button"
              onClick={() =>
                audioEngine.speak(
                  'Key CSEC reminders: Use y equals m x plus c as the primary straight-line form. Horizontal lines have gradient zero, vertical lines have undefined gradient, and parallel lines share the same gradient.',
                  true
                )
              }
              aria-label="Listen to CSEC syllabus reminders"
              className="theme-text-accent rounded-lg border border-slate-200 p-1.5 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Volume2 className="h-4 w-4" />
            </button>
          </div>
          <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
            <li>
              <strong className="text-slate-900 dark:text-slate-100">Primary Form:</strong>{' '}
              <MathTex tex="y = mx + c" /> (gradient <MathTex tex="m" />, <MathTex tex="y" />-intercept <MathTex tex="c" />).
            </li>
            <li>
              <strong className="text-slate-900 dark:text-slate-100">Horizontal / Vertical:</strong>{' '}
              <MathTex tex="y = k" /> has gradient <MathTex tex="0" />; <MathTex tex="x = k" /> has undefined gradient.
            </li>
            <li>
              <strong className="text-slate-900 dark:text-slate-100">Parallel Lines:</strong> Equal gradients (<MathTex tex="m_1 = m_2" />).
            </li>
            <li>
              <strong className="text-slate-900 dark:text-slate-100">Perpendicular Bisector:</strong> Crosses at <MathTex tex="90^\circ" /> through the exact midpoint.
            </li>
            <li>
              <strong className="text-slate-900 dark:text-slate-100">Sign Care:</strong> Wrap negative numbers in brackets when substituting.
            </li>
          </ul>
        </article>
      </div>

      {/* Unique Line Discovery Lab */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Unique Line Discovery: What Fixes a Straight Line?
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Explore why one point alone spins freely, whereas two points or one point plus a gradient lock one unique line.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 rounded-lg bg-slate-100 p-1 dark:bg-slate-800" role="group" aria-label="Discovery mode">
            <button
              type="button"
              onClick={() => handleModeChange('walkthrough')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                ulMode === 'walkthrough'
                  ? 'theme-btn-primary shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              Guided Walkthrough
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('twoPoints')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                ulMode === 'twoPoints'
                  ? 'theme-btn-primary shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              Sandbox: Two Points
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('pointGrad')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                ulMode === 'pointGrad'
                  ? 'theme-btn-primary shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              Sandbox: 1 Point + Gradient
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <InteractiveCoordPlane
              range={6}
              size={400}
              testId="unique-line-grid"
              ariaLabel="Unique Line Discovery Coordinate Grid"
              lines={lines}
              segments={segments}
              points={points}
              texts={texts}
              onGridClick={handleGridClick}
            />
          </div>

          <div className="space-y-4 lg:col-span-6">
            {ulMode === 'walkthrough' && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/60">
                <div className="theme-text-accent text-xs font-semibold">
                  Step {walkStep + 1} of {WALK_STEPS.length}
                </div>
                <h4 className="mt-1 text-base font-bold text-slate-900 dark:text-slate-100">
                  {WALK_STEPS[walkStep].title}
                </h4>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed dark:text-slate-300">
                  <RichMathText text={WALK_STEPS[walkStep].desc} />
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setWalkStep((s) => (s - 1 + WALK_STEPS.length) % WALK_STEPS.length);
                      audioEngine.playStep();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setWalkStep((s) => (s + 1) % WALK_STEPS.length);
                      audioEngine.playStep();
                    }}
                    className="theme-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                  >
                    <span>Next Step</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => audioEngine.speak(WALK_STEPS[walkStep].speech, true)}
                    className="theme-soft-surface theme-text-accent inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold hover:opacity-90 cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Narrate</span>
                  </button>
                </div>
              </div>
            )}

            {ulMode === 'twoPoints' && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3 dark:border-slate-800 dark:bg-slate-800/60">
                <div className="theme-text-accent text-xs font-semibold">Two-Point Sandbox</div>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200" data-testid="ul-2pt-status">
                  {!ptA ? (
                    'Click anywhere on the grid to place Point A.'
                  ) : !ptB ? (
                    <>
                      Point <MathTex tex={`A(${ptA.x}, ${ptA.y})`} /> placed! Notice lines still spin freely — click a second point <MathTex tex="B" /> to lock the line.
                    </>
                  ) : (
                    <>
                      Unique line locked through <MathTex tex={`A(${ptA.x}, ${ptA.y})`} /> and <MathTex tex={`B(${ptB.x}, ${ptB.y})`} />.
                    </>
                  )}
                </p>
                {twoPointEqTex && (
                  <div
                    className="rounded-lg border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-sm font-semibold text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-200"
                    data-testid="ul-2pt-eq"
                  >
                    Unique Equation: <MathTex tex={twoPointEqTex} className="text-base" />
                  </div>
                )}
                <button
                  type="button"
                  onClick={resetSandbox}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Clear Points</span>
                </button>
              </div>
            )}

            {ulMode === 'pointGrad' && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3 dark:border-slate-800 dark:bg-slate-800/60">
                <div className="theme-text-accent text-xs font-semibold">Point + Gradient Sandbox</div>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  {!ptP ? (
                    'Click anywhere on the grid to place anchor Point P.'
                  ) : (
                    <>
                      Anchor <MathTex tex={`P(${ptP.x}, ${ptP.y})`} /> placed. Adjust gradient <MathTex tex="m" /> and click Lock Gradient.
                    </>
                  )}
                </p>
                {ptP && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <label htmlFor="ul-grad-range">
                        Gradient <MathTex tex={`m = ${toFracTex(gradVal)}`} />
                      </label>
                      <span>{gradLocked ? 'Locked' : 'Adjusting'}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <input
                        id="ul-grad-range"
                        type="range"
                        min="-4"
                        max="4"
                        step="0.5"
                        value={gradVal}
                        onChange={(e) => {
                          setGradVal(parseFloat(e.target.value));
                          setGradLocked(false);
                        }}
                        className="flex-1 accent-indigo-700"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setGradLocked(true);
                          audioEngine.playCorrect();
                          onCelebrate({ confetti: 45, toast: 'Gradient locked!' });
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
                      >
                        <Lock className="h-3.5 w-3.5" />
                        <span>Lock Gradient</span>
                      </button>
                    </div>
                    {ptGradEqTex && (
                      <div className="theme-soft-surface rounded-lg border px-3.5 py-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                        Line Equation: <MathTex tex={ptGradEqTex} className="theme-text-accent text-base" />
                      </div>
                    )}
                  </div>
                )}
                <button
                  type="button"
                  onClick={resetSandbox}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset Point P</span>
                </button>
              </div>
            )}

            {/* Guided Check-In */}
            <div
              className={`rounded-xl border p-4 ${
                ciStatus === 'ok'
                  ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/40'
                  : 'border-amber-300 bg-amber-50/70 dark:border-amber-700/70 dark:bg-amber-950/30'
              }`}
            >
              <label htmlFor="overview-checkin-input" className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
                Quick Check-In: A line has gradient <MathTex tex="m = -\frac{3}{5}" />. What is the gradient of a line perpendicular to it?
              </label>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <input
                  id="overview-checkin-input"
                  type="text"
                  value={ciInput}
                  onChange={(e) => setCiInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCheckMicro();
                  }}
                  placeholder="e.g. 5/3"
                  className="w-32 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-mono-num text-slate-900 focus:border-indigo-600 focus:outline-none dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={handleCheckMicro}
                  className="rounded-lg bg-amber-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 cursor-pointer"
                >
                  Check Answer
                </button>
                {ciStatus === 'ok' && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" />
                    Good job! Flip <MathTex tex="\frac{3}{5}" /> and switch <MathTex tex="-" /> to <MathTex tex="+" /> (<MathTex tex="\frac{5}{3}" />).
                  </span>
                )}
                {ciStatus === 'bad' && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 dark:text-rose-300">
                    <AlertCircle className="h-4 w-4" />
                    Flip <MathTex tex="\frac{3}{5}" /> upside down and switch the negative sign to positive.
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
