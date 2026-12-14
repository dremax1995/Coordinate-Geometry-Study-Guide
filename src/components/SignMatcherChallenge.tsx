import React, { useMemo, useState } from 'react';
import { Shuffle, CheckCircle2, AlertCircle } from 'lucide-react';
import { StaticGridSvg } from './StaticGridSvg';
import { audioEngine } from '../utils/audioEngine';
import { RichMathText } from './MathTex';

interface Props {
  onCelebrate: (opts: { toast?: string; confetti?: number; rocket?: { title: string; sub: string } }) => void;
  showStreak?: boolean;
}

interface SignClue {
  prompt: string;
  answer: { m: number; c: number };
  explain: string;
}

const CLUES: SignClue[] = [
  {
    prompt: 'Which graph shows $m > 0$ and $c < 0$?',
    answer: { m: 1.2, c: -2.2 },
    explain: 'Positive gradient ($m > 0$) slopes uphill ($\\nearrow$) and negative $c$ crosses the $y$-axis below $0$.',
  },
  {
    prompt: 'Which graph shows $m < 0$ and $c > 0$?',
    answer: { m: -1.3, c: 2.3 },
    explain: 'Negative gradient ($m < 0$) slopes downhill ($\\searrow$) and positive $c$ crosses the $y$-axis above $0$.',
  },
  {
    prompt: 'Which graph shows $m > 0$ and $c > 0$?',
    answer: { m: 1.1, c: 2.0 },
    explain: 'Positive gradient ($m > 0$) slopes uphill ($\\nearrow$) and positive $c$ sits above the origin.',
  },
  {
    prompt: 'Which graph shows $m < 0$ and $c < 0$?',
    answer: { m: -1.2, c: -2.0 },
    explain: 'Negative gradient ($m < 0$) slopes downhill ($\\searrow$) and negative $c$ sits below the origin.',
  },
  {
    prompt: 'Which graph shows $m > 0$ and $c = 0$?',
    answer: { m: 1.5, c: 0 },
    explain: '$c = 0$ means it passes through the origin $(0, 0)$, sloping uphill.',
  },
  {
    prompt: 'Which graph shows $m = 0$ and $c < 0$?',
    answer: { m: 0, c: -2.4 },
    explain: '$m = 0$ is a horizontal line; $c < 0$ places it below the $x$-axis.',
  },
];

const DISTRACTORS = [
  { m: 1.2, c: 2.2 },
  { m: -1.2, c: 2.2 },
  { m: 1.2, c: -2.2 },
  { m: -1.2, c: -2.2 },
  { m: 1.4, c: 0 },
  { m: -1.4, c: 0 },
  { m: 0, c: 2.4 },
  { m: 0, c: -2.4 },
];

export const SignMatcherChallenge: React.FC<Props> = ({ onCelebrate, showStreak = true }) => {
  const [clueIdx, setClueIdx] = useState(0);
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);
  const [streak, setStreak] = useState(0);

  const clue = CLUES[clueIdx];

  const options = useMemo(() => {
    const arr = [clue.answer];
    for (const d of DISTRACTORS) {
      if (arr.length >= 4) break;
      const sameSign =
        Math.sign(d.m) === Math.sign(clue.answer.m) &&
        Math.sign(d.c) === Math.sign(clue.answer.c);
      if (!sameSign) arr.push(d);
    }
    const shift = clueIdx % arr.length;
    return [...arr.slice(shift), ...arr.slice(0, shift)];
  }, [clue, clueIdx]);

  const handleNext = () => {
    setClueIdx((prev) => (prev + 1) % CLUES.length);
    setPickedIdx(null);
    audioEngine.playStep();
  };

  const handleChoose = (idx: number) => {
    if (pickedIdx !== null) return;
    setPickedIdx(idx);
    const opt = options[idx];
    const isOk =
      Math.sign(opt.m) === Math.sign(clue.answer.m) &&
      Math.sign(opt.c) === Math.sign(clue.answer.c);
    if (isOk) {
      setStreak((s) => s + 1);
      audioEngine.playCorrect();
      onCelebrate({ confetti: 45, toast: 'Great graph match!' });
    } else {
      setStreak(0);
      audioEngine.playIncorrect();
    }
  };

  return (
    <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
        <div>
          <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Sign &amp; Parameter Graph Matcher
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
          <span>New Clue</span>
        </button>
      </div>

      <p className="theme-text-accent mt-3 text-sm font-bold">
        <RichMathText text={clue.prompt} />
      </p>

      <div className="mt-3 grid grid-cols-2 gap-3">
        {options.map((opt, idx) => {
          const isOk =
            Math.sign(opt.m) === Math.sign(clue.answer.m) &&
            Math.sign(opt.c) === Math.sign(clue.answer.c);
          let borderCls =
            'border-slate-200 hover:border-indigo-400 dark:border-slate-700 dark:hover:border-indigo-500';
          if (pickedIdx !== null) {
            if (idx === pickedIdx && isOk)
              borderCls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40';
            else if (idx === pickedIdx && !isOk)
              borderCls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/40';
            else if (isOk)
              borderCls = 'border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/25';
          }
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleChoose(idx)}
              className={`flex flex-col items-center rounded-xl border p-2.5 transition-colors cursor-pointer ${borderCls}`}
            >
              <div className="w-full max-w-[130px]">
                <StaticGridSvg
                  config={{ range: 4, lines: [{ m: opt.m, c: opt.c, color: '#6366f1' }] }}
                  size={140}
                  showNumbers={false}
                />
              </div>
              <span className="mt-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                Graph {String.fromCharCode(65 + idx)}
              </span>
            </button>
          );
        })}
      </div>

      {pickedIdx !== null && (
        <div
          className={`mt-3 flex items-start gap-2 rounded-lg border p-2.5 text-xs font-semibold ${
            Math.sign(options[pickedIdx].m) === Math.sign(clue.answer.m) &&
            Math.sign(options[pickedIdx].c) === Math.sign(clue.answer.c)
              ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-200'
              : 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-700 dark:bg-rose-950/40 dark:text-rose-200'
          }`}
        >
          {Math.sign(options[pickedIdx].m) === Math.sign(clue.answer.m) &&
          Math.sign(options[pickedIdx].c) === Math.sign(clue.answer.c) ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>
            <RichMathText text={clue.explain} />
          </span>
        </div>
      )}
    </article>
  );
};
