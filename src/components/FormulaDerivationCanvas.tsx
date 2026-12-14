import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, RotateCcw, Volume2 } from 'lucide-react';
import { MathTex, RichMathText } from './MathTex';
import { audioEngine } from '../utils/audioEngine';

type DerivationMode = 'distance' | 'midpoint';

interface StageInfo {
  title: string;
  caption: string;
  formulaLines: string[];
  speech: string;
}

const DISTANCE_STAGES: StageInfo[] = [
  {
    title: 'Step 1: Plot Two Points & Join Segment AB',
    caption: 'Place points $A(x_1, y_1)$ and $B(x_2, y_2)$ on the Cartesian plane and connect them with straight segment $AB$ of unknown length $d$.',
    formulaLines: ['A = (x_1, y_1)', 'B = (x_2, y_2)', 'd = |AB|'],
    speech: 'Step 1. Plot points A x 1, y 1 and B x 2, y 2 and join them with segment A B of length d.',
  },
  {
    title: 'Step 2: Form a Right-Angled Triangle',
    caption: 'Draw a horizontal line right from $A$ and a vertical line down from $B$. They meet at $C(x_2, y_1)$ forming a $90^\\circ$ angle.',
    formulaLines: ['C = (x_2, y_1)', '\\angle ACB = 90^\\circ'],
    speech: 'Step 2. Draw a horizontal leg from A and a vertical leg from B meeting at right-angled corner C.',
  },
  {
    title: 'Step 3: Express Horizontal & Vertical Leg Lengths',
    caption: 'The horizontal run $AC$ is the difference in $x$-coordinates, and the vertical rise $CB$ is the difference in $y$-coordinates.',
    formulaLines: ['AC = x_2 - x_1', 'CB = y_2 - y_1'],
    speech: 'Step 3. The horizontal side equals x 2 minus x 1, and the vertical side equals y 2 minus y 1.',
  },
  {
    title: 'Step 4: Apply Pythagoras’ Theorem',
    caption: 'Since $\\triangle ACB$ is right-angled, the square on hypotenuse $AB$ equals the sum of the squares on $AC$ and $CB$. Taking the square root gives the Distance Formula.',
    formulaLines: [
      'AB^2 = AC^2 + CB^2',
      'd^2 = (x_2 - x_1)^2 + (y_2 - y_1)^2',
      'd = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}',
    ],
    speech: 'Step 4. By Pythagoras theorem, d squared equals x 2 minus x 1 squared plus y 2 minus y 1 squared. Taking the square root gives the distance formula.',
  },
];

const MIDPOINT_STAGES: StageInfo[] = [
  {
    title: 'Step 1: Plot Endpoints A and B',
    caption: 'Begin with endpoints $A(x_1, y_1)$ and $B(x_2, y_2)$ joined by segment $AB$. We seek the exact halfway point $M(x_M, y_M)$.',
    formulaLines: ['A = (x_1, y_1)', 'B = (x_2, y_2)'],
    speech: 'Step 1. Plot endpoints A x 1, y 1 and B x 2, y 2 to locate their exact halfway point M.',
  },
  {
    title: 'Step 2: Project Vertically to the x-Axis',
    caption: 'Drop dashed lines from $A$ and $B$ to $x_1$ and $x_2$ on the $x$-axis. Halfway between $x_1$ and $x_2$ is their mean (average).',
    formulaLines: ['x_M = \\frac{x_1 + x_2}{2}'],
    speech: 'Step 2. Project down to the x-axis. The halfway x-coordinate is the average x 1 plus x 2 divided by 2.',
  },
  {
    title: 'Step 3: Project Horizontally to the y-Axis',
    caption: 'Project dashed lines left to $y_1$ and $y_2$ on the $y$-axis. Halfway between $y_1$ and $y_2$ is their mean (average).',
    formulaLines: ['y_M = \\frac{y_1 + y_2}{2}'],
    speech: 'Step 3. Project across to the y-axis. The halfway y-coordinate is the average y 1 plus y 2 divided by 2.',
  },
  {
    title: 'Step 4: Intersect at Midpoint M',
    caption: 'Where the vertical guide from $x_M$ meets the horizontal guide from $y_M$ lands directly on $AB$, splitting it into two equal halves ($AM = MB$).',
    formulaLines: [
      'AM = MB',
      'M = \\left(\\frac{x_1 + x_2}{2},\\; \\frac{y_1 + y_2}{2}\\right)',
    ],
    speech: 'Step 4. Where the two averages meet gives midpoint M, splitting segment A B into two equal halves.',
  },
];

export const FormulaDerivationCanvas: React.FC = () => {
  const [mode, setMode] = useState<DerivationMode>('distance');
  const [step, setStep] = useState(0); // 0..3
  const [playing, setPlaying] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressRef = useRef(0);
  const stepRef = useRef(step);
  const modeRef = useRef(mode);
  const playingRef = useRef(playing);

  stepRef.current = step;
  modeRef.current = mode;
  playingRef.current = playing;

  const stages = mode === 'distance' ? DISTANCE_STAGES : MIDPOINT_STAGES;
  const activeStage = stages[step];

  // Reset progress when user changes step or mode
  useEffect(() => {
    progressRef.current = 0;
  }, [step, mode]);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (playingRef.current) {
        progressRef.current += dt * 0.52;
        if (progressRef.current >= 1.35) {
          if (stepRef.current < 3) {
            progressRef.current = 0;
            setStep((s) => Math.min(3, s + 1));
          } else {
            progressRef.current = 1;
            setPlaying(false);
          }
        }
      } else {
        progressRef.current = Math.min(1, progressRef.current + dt * 1.8);
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = window.devicePixelRatio || 1;
        const cssW = 460;
        const cssH = 310;
        if (canvas.width !== cssW * dpr || canvas.height !== cssH * dpr) {
          canvas.width = cssW * dpr;
          canvas.height = cssH * dpr;
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const isDark = document.documentElement.classList.contains('dark');
          ctx.save();
          ctx.scale(dpr, dpr);
          renderScene(ctx, cssW, cssH, modeRef.current, stepRef.current, Math.min(1, progressRef.current), isDark);
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleModeSwitch = (next: DerivationMode) => {
    setMode(next);
    setStep(0);
    setPlaying(true);
    progressRef.current = 0;
    audioEngine.playStep();
  };

  return (
    <section
      className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
      data-testid="formula-derivation-section"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            Interactive Formula Derivation Animations
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Watch step-by-step how the Distance and Midpoint formulas arise from geometry on the Cartesian plane.
          </p>
        </div>
        <div
          className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800"
          role="group"
          aria-label="Choose derivation animation"
        >
          <button
            type="button"
            onClick={() => handleModeSwitch('distance')}
            data-testid="deriv-tab-distance"
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'distance'
                ? 'theme-btn-primary shadow-xs'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            Distance Formula Derivation
          </button>
          <button
            type="button"
            onClick={() => handleModeSwitch('midpoint')}
            data-testid="deriv-tab-midpoint"
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'midpoint'
                ? 'theme-btn-primary shadow-xs'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            Midpoint Formula Derivation
          </button>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50/50 dark:border-slate-700 dark:bg-slate-950">
            <canvas
              ref={canvasRef}
              data-testid="derivation-canvas"
              className="block h-auto w-full"
              aria-label={`Animated ${mode} formula derivation canvas`}
            />
          </div>

          {/* Controls */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setStep((s) => Math.max(0, s - 1));
                  progressRef.current = 0;
                  audioEngine.playStep();
                }}
                disabled={step === 0}
                aria-label="Previous derivation step"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                <SkipBack className="h-3.5 w-3.5" />
                <span>Prev</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!playing && step === 3 && progressRef.current >= 0.99) {
                    setStep(0);
                    progressRef.current = 0;
                  }
                  setPlaying((p) => !p);
                }}
                data-testid="deriv-play-pause"
                className="theme-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{playing ? 'Pause' : 'Play'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setStep((s) => Math.min(3, s + 1));
                  progressRef.current = 0;
                  audioEngine.playStep();
                }}
                disabled={step === 3}
                aria-label="Next derivation step"
                data-testid="deriv-next-step"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                <span>Next</span>
                <SkipForward className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setStep(0);
                  progressRef.current = 0;
                  setPlaying(true);
                  audioEngine.playStep();
                }}
                aria-label="Restart derivation animation"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Replay</span>
              </button>
            </div>

            <div className="flex items-center gap-1" role="group" aria-label="Jump to stage">
              {[0, 1, 2, 3].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setStep(idx);
                    progressRef.current = 0;
                    audioEngine.playStep();
                  }}
                  className={`h-7 w-7 rounded-md text-xs font-mono-num font-bold transition-colors cursor-pointer ${
                    step === idx
                      ? 'theme-btn-primary'
                      : idx < step
                        ? 'border border-emerald-300 bg-emerald-100 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-200'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Synchronized Explanation & Vertical LaTeX Derivation */}
        <div className="space-y-4 lg:col-span-6">
          <div className="theme-soft-surface rounded-xl border p-4">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-base font-bold text-slate-900 dark:text-slate-100" data-testid="deriv-stage-title">
                {activeStage.title}
              </h4>
              <button
                type="button"
                onClick={() => audioEngine.speak(activeStage.speech, true)}
                aria-label="Narrate derivation step"
                className="theme-soft-surface theme-text-accent inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold hover:opacity-90 cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Listen</span>
              </button>
            </div>
            <p className="mt-2 text-sm text-slate-700 leading-relaxed dark:text-slate-200">
              <RichMathText text={activeStage.caption} />
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Derivation Progress (Step {step + 1} of 4)
            </div>
            <div className="mt-2.5 space-y-2.5">
              {stages.slice(0, step + 1).map((st, idx) => (
                <div
                  key={idx}
                  className={`rounded-lg border p-3 transition-colors ${
                    idx === step
                      ? 'theme-soft-surface'
                      : 'border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-800/50'
                  }`}
                >
                  <div className="theme-text-accent text-xs font-semibold">{st.title}</div>
                  <div className="mt-1.5 space-y-1.5 text-slate-900 dark:text-slate-100">
                    {st.formulaLines.map((line, lIdx) => (
                      <div key={lIdx} className="text-sm">
                        <MathTex tex={line} />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

function renderScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  mode: DerivationMode,
  step: number,
  t: number,
  isDark: boolean
) {
  ctx.clearRect(0, 0, w, h);

  // Background
  ctx.fillStyle = isDark ? '#0f172a' : '#ffffff';
  ctx.fillRect(0, 0, w, h);

  const originX = 56;
  const originY = h - 42;
  const maxW = w - 84;
  const maxH = h - 72;

  ctx.strokeStyle = isDark ? '#1e293b' : '#f1f5f9';
  ctx.lineWidth = 1;
  for (let gx = originX; gx <= w - 20; gx += 28) {
    ctx.beginPath();
    ctx.moveTo(gx, 16);
    ctx.lineTo(gx, originY);
    ctx.stroke();
  }
  for (let gy = originY; gy >= 20; gy -= 28) {
    ctx.beginPath();
    ctx.moveTo(originX, gy);
    ctx.lineTo(w - 20, gy);
    ctx.stroke();
  }

  // Axes
  ctx.strokeStyle = isDark ? '#94a3b8' : '#334155';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(originX, 16);
  ctx.lineTo(originX, originY + 8);
  ctx.moveTo(originX - 8, originY);
  ctx.lineTo(w - 18, originY);
  ctx.stroke();

  ctx.fillStyle = isDark ? '#f1f5f9' : '#0f172a';
  ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('y', originX - 15, 24);
  ctx.fillText('x', w - 16, originY + 4);
  ctx.fillStyle = isDark ? '#94a3b8' : '#64748b';
  ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('0', originX - 14, originY + 14);

  const A = { x: originX + maxW * 0.22, y: originY - maxH * 0.24 };
  const B = { x: originX + maxW * 0.78, y: originY - maxH * 0.8 };
  const C = { x: B.x, y: A.y };
  const M = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };

  const primaryLineColor = isDark ? '#818cf8' : '#3730a3';
  const amberColor = isDark ? '#fbbf24' : '#b45309';
  const roseColor = isDark ? '#fb7185' : '#be123c';
  const emeraldColor = isDark ? '#34d399' : '#059669';
  const skyColor = isDark ? '#38bdf8' : '#0369a1';

  const drawPoint = (px: number, py: number, color: string, label: string, lx: number, ly: number) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = isDark ? '#0f172a' : '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = isDark ? '#f1f5f9' : '#0f172a';
    ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(label, px + lx, py + ly);
  };

  const drawLineFrac = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    frac: number,
    color: string,
    width: number,
    dashed = false
  ) => {
    const f = Math.max(0, Math.min(1, frac));
    if (f <= 0) return;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    if (dashed) ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 + (x2 - x1) * f, y1 + (y2 - y1) * f);
    ctx.stroke();
    ctx.restore();
  };

  if (mode === 'distance') {
    const segProg = step === 0 ? t : 1;
    drawLineFrac(A.x, A.y, B.x, B.y, segProg, primaryLineColor, 3.4);

    if (step >= 1) {
      const legProg = step === 1 ? t : 1;
      ctx.fillStyle = `rgba(14, 165, 233, ${0.12 * legProg})`;
      ctx.beginPath();
      ctx.moveTo(A.x, A.y);
      ctx.lineTo(C.x, C.y);
      ctx.lineTo(B.x, B.y);
      ctx.closePath();
      ctx.fill();

      drawLineFrac(A.x, A.y, C.x, C.y, Math.min(1, legProg * 1.4), amberColor, 2.4, true);
      drawLineFrac(C.x, C.y, B.x, B.y, Math.max(0, (legProg - 0.3) * 1.43), roseColor, 2.4, true);

      if (legProg > 0.75) {
        ctx.strokeStyle = isDark ? '#94a3b8' : '#334155';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(C.x - 12, C.y - 12, 12, 12);
        drawPoint(C.x, C.y, isDark ? '#94a3b8' : '#475569', 'C(x₂, y₁)', 8, 16);
      }
    }

    if (step >= 2) {
      const lblAlpha = step === 2 ? t : 1;
      ctx.save();
      ctx.globalAlpha = lblAlpha;
      ctx.fillStyle = amberColor;
      ctx.font = '700 12.5px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('x₂ − x₁', (A.x + C.x) / 2 - 22, C.y + 18);
      ctx.fillStyle = roseColor;
      ctx.fillText('y₂ − y₁', C.x + 10, (C.y + B.y) / 2 + 4);
      ctx.restore();
    }

    if (step >= 3) {
      const hypAlpha = step === 3 ? t : 1;
      ctx.save();
      ctx.globalAlpha = hypAlpha;
      ctx.fillStyle = isDark ? '#c7d2fe' : '#312e81';
      ctx.font = '800 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('d = √[(x₂−x₁)² + (y₂−y₁)²]', A.x + 2, (A.y + B.y) / 2 - 18);
      ctx.restore();
    }

    drawPoint(A.x, A.y, primaryLineColor, 'A(x₁, y₁)', -32, 22);
    drawPoint(B.x, B.y, roseColor, 'B(x₂, y₂)', -18, -12);
  } else {
    const segProg = step === 0 ? t : 1;
    drawLineFrac(A.x, A.y, B.x, B.y, segProg, primaryLineColor, 3.4);

    if (step >= 1) {
      const pX = step === 1 ? t : 1;
      drawLineFrac(A.x, A.y, A.x, originY, pX, amberColor, 1.8, true);
      drawLineFrac(B.x, B.y, B.x, originY, pX, amberColor, 1.8, true);
      if (pX > 0.6) {
        ctx.fillStyle = amberColor;
        ctx.font = '700 11.5px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('x₁', A.x - 6, originY + 16);
        ctx.fillText('x₂', B.x - 6, originY + 16);
        ctx.fillStyle = emeraldColor;
        ctx.fillText('(x₁+x₂)/2', M.x - 24, originY + 17);
        ctx.beginPath();
        ctx.arc(M.x, originY, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (step >= 2) {
      const pY = step === 2 ? t : 1;
      drawLineFrac(A.x, A.y, originX, A.y, pY, skyColor, 1.8, true);
      drawLineFrac(B.x, B.y, originX, B.y, pY, skyColor, 1.8, true);
      if (pY > 0.6) {
        ctx.fillStyle = skyColor;
        ctx.font = '700 11.5px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('y₁', originX - 20, A.y + 4);
        ctx.fillText('y₂', originX - 20, B.y + 4);
        ctx.fillStyle = emeraldColor;
        ctx.fillText('(y₁+y₂)/2', originX - 52, M.y + 4);
        ctx.beginPath();
        ctx.arc(originX, M.y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (step >= 3) {
      const pM = step === 3 ? t : 1;
      drawLineFrac(M.x, originY, M.x, M.y, pM, emeraldColor, 2, true);
      drawLineFrac(originX, M.y, M.x, M.y, pM, emeraldColor, 2, true);
      if (pM > 0.75) {
        const angle = Math.atan2(B.y - A.y, B.x - A.x);
        const nx = -Math.sin(angle) * 7;
        const ny = Math.cos(angle) * 7;
        const amx = (A.x + M.x) / 2;
        const amy = (A.y + M.y) / 2;
        const mbx = (M.x + B.x) / 2;
        const mby = (M.y + B.y) / 2;
        ctx.strokeStyle = emeraldColor;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(amx - nx, amy - ny);
        ctx.lineTo(amx + nx, amy + ny);
        ctx.moveTo(mbx - nx, mby - ny);
        ctx.lineTo(mbx + nx, mby + ny);
        ctx.stroke();

        drawPoint(M.x, M.y, emeraldColor, 'M', 10, 14);
      }
    }

    drawPoint(A.x, A.y, primaryLineColor, 'A(x₁, y₁)', -32, -12);
    drawPoint(B.x, B.y, roseColor, 'B(x₂, y₂)', -18, -12);
  }
}
