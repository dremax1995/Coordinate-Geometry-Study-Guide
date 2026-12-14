import React, { useState } from 'react';
import { Shuffle, Lightbulb, CheckCircle2, AlertCircle } from 'lucide-react';
import { StaticGridSvg } from './StaticGridSvg';
import { checkAnswer, formatEqTex, toFracTex } from '../utils/mathEngine';
import { audioEngine } from '../utils/audioEngine';
import { MathTex } from './MathTex';

interface Props {
  onCelebrate: (opts: { toast?: string; confetti?: number; rocket?: { title: string; sub: string } }) => void;
  showStreak?: boolean;
}

const LINE_POOL = [
  { m: 2, c: -1 },
  { m: -1, c: 3 },
  { m: 1, c: 2 },
  { m: -2, c: 4 },
  { m: 0.5, c: -2 },
  { m: -0.5, c: 1 },
  { m: 3, c: -3 },
  { m: -1.5, c: 2 },
  { m: 1.5, c: -1 },
  { m: 0, c: 3 },
  { m: 2, c: 0 },
  { m: -2, c: -2 },
];

export const RandomLineChallenge: React.FC<Props> = ({ onCelebrate, showStreak = true }) => {
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState('');
  const [hintLevel, setHintLevel] = useState(0);
  const [status, setStatus] = useState<'idle' | 'ok' | 'bad'>('idle');
  const [streak, setStreak] = useState(0);

  const line = LINE_POOL[idx];

  const handleNext = () => {
    setIdx((prev) => (prev + 1) % LINE_POOL.length);
    setInput('');
    setHintLevel(0);
    setStatus('idle');
    audioEngine.playStep();
  };

  const handleCheck = () => {
    if (checkAnswer(input, { type: 'equation', kind: 'y', m: line.m, c: line.c })) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setStatus('ok');
      audioEngine.playCorrect();
      if (nextStreak > 0 && nextStreak % 3 === 0) {
        onCelebrate({
          confetti: 85,
          toast: `${nextStreak} in a row!`,
          rocket: { title: `${nextStreak}-Line Streak!`, sub: 'You can read y = mx + c straight from any grid!' },
        });
      } else {
        onCelebrate({ confetti: 50, toast: 'Correct equation!' });
      }
    } else {
      setStreak(0);
      setStatus('bad');
      audioEngine.playIncorrect();
    }
  };

  return (
    <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
        <div>
          <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Random Line Equation Challenge
          </h4>
          {showStreak && (
            <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              Current Streak: {streak}
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={handleNext}
          className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 cursor-pointer"
        >
          <Shuffle className="h-3.5 w-3.5" />
          <span>New Line</span>
        </button>
      </div>

      <div className="mx-auto mt-4 w-full max-w-[280px]">
        <StaticGridSvg
          config={{ range: 5, lines: [{ m: line.m, c: line.c, color: '#6366f1' }] }}
          size={280}
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <input
          type="text"
          aria-label="Enter equation in the form y = mx + c"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleCheck();
          }}
          placeholder="Type y = mx + c (e.g. y = 2x - 1)"
          className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-mono-num text-slate-900 focus:border-indigo-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
        <button
          type="button"
          onClick={handleCheck}
          className="rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
        >
          Check
        </button>
        <button
          type="button"
          onClick={() => setHintLevel((h) => Math.min(2, h + 1))}
          className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-950/60 cursor-pointer"
        >
          <Lightbulb className="h-3.5 w-3.5" />
          <span>Hint</span>
        </button>
      </div>

      {hintLevel >= 1 && (
        <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-900 dark:border-amber-700/70 dark:bg-amber-950/40 dark:text-amber-200">
          {hintLevel === 1 ? (
            <>
              Hint 1: Check where the line crosses the <MathTex tex="y" />-axis. Here{' '}
              <MathTex tex={`c = ${toFracTex(line.c)}`} />.
            </>
          ) : (
            <>
              Hint 2: Starting from <MathTex tex={`(0, ${toFracTex(line.c)})`} />, the gradient is{' '}
              <MathTex tex={`m = ${toFracTex(line.m)}`} />.
            </>
          )}
        </div>
      )}

      {status === 'ok' && (
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 p-2.5 text-xs font-semibold text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>
            Correct! The line is <MathTex tex={formatEqTex(line.m, line.c)} />.
          </span>
        </div>
      )}

      {status === 'bad' && (
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-rose-300 bg-rose-50 p-2.5 text-xs font-semibold text-rose-800 dark:border-rose-700 dark:bg-rose-950/40 dark:text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>
            Not quite. Check the sign of gradient <MathTex tex="m" /> and the{' '}
            <MathTex tex="y" />-intercept <MathTex tex="c" />.
          </span>
        </div>
      )}
    </article>
  );
};
