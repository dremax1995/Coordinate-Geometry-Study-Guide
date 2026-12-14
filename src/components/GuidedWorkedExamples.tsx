import React, { useState } from 'react';
import { Volume2, Play, RotateCcw, CheckCircle2, AlertCircle } from 'lucide-react';
import { WorkedExample } from '../data/lessons';
import { checkAnswer } from '../utils/mathEngine';
import { audioEngine } from '../utils/audioEngine';
import { StaticGridSvg } from './StaticGridSvg';
import { MathTex, RichMathText } from './MathTex';

interface Props {
  examples: WorkedExample[];
  onCelebrate: (opts: { toast?: string; confetti?: number; rocket?: { title: string; sub: string } }) => void;
}

interface ExampleCardProps {
  ex: WorkedExample;
  onCelebrate: Props['onCelebrate'];
}

const ExampleCard: React.FC<ExampleCardProps> = ({ ex, onCelebrate }) => {
  const [shownCount, setShownCount] = useState(0);
  const [checkInputs, setCheckInputs] = useState<Record<number, string>>({});
  const [checkStatus, setCheckStatus] = useState<Record<number, 'ok' | 'bad' | undefined>>({});

  const handleNext = () => {
    if (shownCount >= ex.steps.length) return;
    if (shownCount > 0) {
      const prevIdx = shownCount - 1;
      if (ex.steps[prevIdx].checkin && checkStatus[prevIdx] !== 'ok') {
        audioEngine.playIncorrect();
        onCelebrate({ toast: 'Complete the guided check-in before advancing!' });
        return;
      }
    }
    const nextStep = ex.steps[shownCount];
    setShownCount((c) => c + 1);
    audioEngine.playStep();
    audioEngine.autoSpeak(
      nextStep.speech || `${nextStep.algebraLines.join('. ')}. ${nextStep.note ? nextStep.note : ''}`
    );
  };

  const handleReset = () => {
    setShownCount(0);
    setCheckInputs({});
    setCheckStatus({});
  };

  const handleSpeakCurrent = () => {
    if (shownCount === 0) {
      audioEngine.speak(ex.prompt.replace(/\$/g, ''), true);
    } else {
      const s = ex.steps[shownCount - 1];
      audioEngine.speak(
        (s.speech || `${s.algebraLines.join('. ')}. ${s.note ? s.note : ''}`).replace(/\$/g, ''),
        true
      );
    }
  };

  const handleCheck = (idx: number) => {
    const step = ex.steps[idx];
    if (!step.checkin) return;
    const raw = checkInputs[idx] || '';
    if (checkAnswer(raw, step.checkin.answer)) {
      setCheckStatus((prev) => ({ ...prev, [idx]: 'ok' }));
      audioEngine.playCorrect();
      if (shownCount >= ex.steps.length) {
        onCelebrate({
          confetti: 90,
          toast: 'Good job!',
          rocket: {
            title: 'Worked Example Complete',
            sub: 'You solved every step and check-in accurately.',
          },
        });
      } else {
        onCelebrate({ confetti: 50, toast: 'Good job!' });
      }
    } else {
      setCheckStatus((prev) => ({ ...prev, [idx]: 'bad' }));
      audioEngine.playIncorrect();
    }
  };

  return (
    <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
        <div>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {ex.visual ? 'Visual Grid Example · Read from axes' : 'Guided Worked Example'}
          </div>
          <h4 className="mt-0.5 text-base font-bold text-slate-900 dark:text-slate-100">
            <RichMathText text={ex.title} />
          </h4>
        </div>
        <button
          type="button"
          onClick={handleSpeakCurrent}
          aria-label={`Read step aloud for ${ex.title}`}
          className="theme-soft-surface theme-text-accent inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
        >
          <Volume2 className="h-3.5 w-3.5" />
          <span>Listen</span>
        </button>
      </div>

      <p className="mt-3 text-sm font-medium text-slate-800 leading-relaxed dark:text-slate-200">
        <RichMathText text={ex.prompt} />
      </p>

      {ex.gridConfig && (
        <div className="mx-auto mt-3 w-full max-w-[260px]">
          <StaticGridSvg config={ex.gridConfig} size={250} />
        </div>
      )}

      <div className="mt-4 flex-1 space-y-3">
        {shownCount === 0 ? (
          <p className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
            Click &ldquo;Show Next Step&rdquo; below to reveal each vertical algebraic line cleanly from top to bottom.
          </p>
        ) : (
          ex.steps.slice(0, shownCount).map((step, idx) => {
            const st = checkStatus[idx];
            return (
              <div
                key={idx}
                className="rounded-lg border border-slate-200 bg-slate-50/75 p-3.5 dark:border-slate-700 dark:bg-slate-800/60"
              >
                <div className="theme-text-accent text-xs font-semibold">Step {idx + 1}</div>
                <div className="mt-2 space-y-2 text-base text-slate-900 dark:text-slate-100">
                  {step.algebraLines.map((line, lIdx) => (
                    <div key={lIdx} className="leading-relaxed">
                      <MathTex tex={line} />
                    </div>
                  ))}
                </div>
                {step.note && (
                  <p className="theme-soft-surface mt-2.5 rounded-md border px-3 py-2 text-xs text-slate-700 leading-relaxed dark:text-slate-200">
                    <RichMathText text={step.note} />
                  </p>
                )}

                {step.checkin && (
                  <div
                    className={`mt-3 rounded-lg border p-3 ${
                      st === 'ok'
                        ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/40'
                        : 'border-amber-300 bg-amber-50/70 dark:border-amber-700/70 dark:bg-amber-950/30'
                    }`}
                  >
                    <label
                      htmlFor={`ci-${ex.id}-${idx}`}
                      className="block text-sm font-semibold text-slate-900 dark:text-slate-100"
                    >
                      Guided Check-In: <RichMathText text={step.checkin.question} />
                    </label>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <input
                        id={`ci-${ex.id}-${idx}`}
                        type="text"
                        value={checkInputs[idx] || ''}
                        onChange={(e) =>
                          setCheckInputs((prev) => ({ ...prev, [idx]: e.target.value }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleCheck(idx);
                        }}
                        placeholder={step.checkin.placeholder || 'Enter value'}
                        className="w-36 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num text-slate-900 focus:border-indigo-600 focus:outline-none dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                      />
                      <button
                        type="button"
                        onClick={() => handleCheck(idx)}
                        className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 transition-colors cursor-pointer"
                      >
                        Check
                      </button>
                      {st === 'ok' && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                          <CheckCircle2 className="h-4 w-4" />
                          Good job!
                        </span>
                      )}
                      {st === 'bad' && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 dark:text-rose-300">
                          <AlertCircle className="h-4 w-4" />
                          <RichMathText text={step.checkin.hint} />
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
        <button
          type="button"
          onClick={handleNext}
          disabled={shownCount >= ex.steps.length}
          className="theme-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50 transition-colors cursor-pointer"
        >
          <Play className="h-3.5 w-3.5" />
          <span>
            {shownCount >= ex.steps.length
              ? 'Example Complete'
              : `Show Next Step (${shownCount + 1}/${ex.steps.length})`}
          </span>
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset</span>
        </button>
      </div>
    </article>
  );
};

export const GuidedWorkedExamples: React.FC<Props> = ({ examples, onCelebrate }) => {
  return (
    <section className="mt-6">
      <div className="mb-3">
        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          Step-by-Step Worked Examples
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Reveal one vertical step at a time and complete the guided check-ins to continue.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {examples.map((ex) => (
          <ExampleCard key={ex.id} ex={ex} onCelebrate={onCelebrate} />
        ))}
      </div>
    </section>
  );
};
