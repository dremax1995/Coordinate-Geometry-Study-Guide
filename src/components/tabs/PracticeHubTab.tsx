import React, { useState } from 'react';
import { Lightbulb, BookOpen, CheckCircle2, AlertCircle, FileText } from 'lucide-react';
import { CoreTopic, PracticeQuestion, QUESTION_BANK } from '../../data/questionBank';
import { CSEC_PAST_PAPERS, PastPaperPart } from '../../data/pastPapers';
import { checkAnswer } from '../../utils/mathEngine';
import { audioEngine } from '../../utils/audioEngine';
import { StaticGridSvg } from '../StaticGridSvg';
import { RandomLineChallenge } from '../RandomLineChallenge';
import { SignMatcherChallenge } from '../SignMatcherChallenge';
import { MathTex, RichMathText } from '../MathTex';

interface Props {
  filterTopic: 'all' | CoreTopic;
  onFilterChange: (t: 'all' | CoreTopic) => void;
  solvedIds: Set<string>;
  onMarkSolved: (q: PracticeQuestion) => void;
  onCelebrate: (opts: { toast?: string; confetti?: number; rocket?: { title: string; sub: string } }) => void;
}

const TOPICS: Array<{ key: 'all' | CoreTopic; label: string }> = [
  { key: 'all', label: 'All Topics' },
  { key: 'distance', label: 'Distance & Midpoint' },
  { key: 'gradients', label: 'Gradients & Lines' },
  { key: 'equations', label: 'Equations y = mx + c' },
  { key: 'parallel', label: 'Parallel & Perpendicular' },
  { key: 'intersecting', label: 'Intersecting Lines' },
];

export const PracticeHubTab: React.FC<Props> = ({
  filterTopic,
  onFilterChange,
  solvedIds,
  onMarkSolved,
  onCelebrate,
}) => {
  const [subMode, setSubMode] = useState<'questions' | 'visual' | 'past-papers'>('questions');
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [attempts, setAttempts] = useState<Record<string, 'ok' | 'bad' | undefined>>({});
  const [showHints, setShowHints] = useState<Record<string, boolean>>({});
  const [showSolutions, setShowSolutions] = useState<Record<string, boolean>>({});

  // Past paper sub-part state
  const [ppInputs, setPpInputs] = useState<Record<string, string>>({});
  const [ppAttempts, setPpAttempts] = useState<Record<string, 'ok' | 'bad' | undefined>>({});
  const [ppHints, setPpHints] = useState<Record<string, boolean>>({});
  const [ppSolutions, setPpSolutions] = useState<Record<string, boolean>>({});

  const visibleQuestions =
    filterTopic === 'all' ? QUESTION_BANK : QUESTION_BANK.filter((q) => q.topic === filterTopic);

  const totalSolved = solvedIds.size;
  const pct = Math.round((totalSolved / QUESTION_BANK.length) * 100);

  const topicScore = (t: CoreTopic) =>
    QUESTION_BANK.filter((q) => q.topic === t && solvedIds.has(q.id)).length;

  const submitAnswer = (q: PracticeQuestion, overrideVal?: string) => {
    const val = overrideVal ?? inputs[q.id] ?? '';
    const isOk = checkAnswer(val, q.answer);
    if (isOk) {
      setAttempts((prev) => ({ ...prev, [q.id]: 'ok' }));
      audioEngine.playCorrect();
      onMarkSolved(q);
    } else {
      setAttempts((prev) => ({ ...prev, [q.id]: 'bad' }));
      audioEngine.playIncorrect();
    }
  };

  const submitPastPaperPart = (part: PastPaperPart) => {
    const val = ppInputs[part.id] ?? '';
    if (checkAnswer(val, part.answer)) {
      setPpAttempts((prev) => ({ ...prev, [part.id]: 'ok' }));
      audioEngine.playCorrect();
      onCelebrate({ confetti: 60, toast: 'Correct CSEC Paper 2 part!' });
    } else {
      setPpAttempts((prev) => ({ ...prev, [part.id]: 'bad' }));
      audioEngine.playIncorrect();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Mastery Progress */}
      <section className="theme-banner flex flex-wrap items-center justify-between gap-6 rounded-xl border px-6 py-5">
        <div className="max-w-xl">
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Practice &amp; Visual Challenges Hub
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            50 CSEC-style topic questions, interactive graph challenges, and real CSEC Paper 2 past paper questions.
          </p>
        </div>

        <div className="min-w-[240px] flex-1 max-w-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>Overall Mastery</span>
            <span className="font-mono-num" data-testid="practice-mastery-text">
              {totalSolved} / {QUESTION_BANK.length} ({pct}%)
            </span>
          </div>
          <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <div
              className="h-full bg-gradient-to-r from-indigo-600 to-emerald-600 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Mode Switcher — Past Papers placed at the end */}
      <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-200/70 p-1 dark:bg-slate-800/80" role="group" aria-label="Practice mode">
        <button
          type="button"
          onClick={() => setSubMode('questions')}
          className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            subMode === 'questions'
              ? 'theme-text-accent bg-white shadow-xs dark:bg-slate-900'
              : 'text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
          }`}
        >
          50 Topic Questions
        </button>
        <button
          type="button"
          onClick={() => setSubMode('visual')}
          className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            subMode === 'visual'
              ? 'theme-text-accent bg-white shadow-xs dark:bg-slate-900'
              : 'text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
          }`}
        >
          Visual Challenge Arena
        </button>
        <button
          type="button"
          onClick={() => setSubMode('past-papers')}
          data-testid="practice-subtab-past-papers"
          className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            subMode === 'past-papers'
              ? 'theme-text-accent bg-white shadow-xs dark:bg-slate-900'
              : 'text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
          }`}
        >
          CSEC Past Papers (Paper 2)
        </button>
      </div>

      {subMode === 'questions' && (
        <div className="space-y-5">
          {/* Topic Filter Bar */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Filter by CSEC Topic
            </div>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Topic filters">
              {TOPICS.map((t) => {
                const active = filterTopic === t.key;
                const countText =
                  t.key === 'all'
                    ? `${totalSolved}/${QUESTION_BANK.length}`
                    : `${topicScore(t.key)}/10`;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => onFilterChange(t.key)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'theme-btn-primary'
                        : 'border border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {t.label} ({countText})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Question List */}
          <div className="space-y-4">
            {visibleQuestions.map((q, idx) => {
              const isSolved = solvedIds.has(q.id);
              const att = attempts[q.id];
              const hasAttempted = att !== undefined;
              return (
                <article
                  key={q.id}
                  data-testid={`question-card-${q.id}`}
                  className={`rounded-xl border p-5 transition-colors ${
                    isSolved
                      ? 'border-emerald-300 bg-emerald-50/40 dark:border-emerald-800/70 dark:bg-emerald-950/25'
                      : att === 'bad'
                        ? 'border-rose-300 bg-white dark:border-rose-800/70 dark:bg-slate-900'
                        : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <div>
                      <span className="theme-text-accent font-semibold">{q.topicLabel}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono-num">Question {idx + 1}</span>
                    </div>
                    {isSolved && (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mastered
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-sm font-semibold leading-relaxed text-slate-900 dark:text-slate-100">
                    <RichMathText text={q.prompt} />
                  </p>

                  {q.grid && (
                    <div className="mx-auto mt-3 w-full max-w-[240px]">
                      <StaticGridSvg config={q.grid} size={235} />
                    </div>
                  )}

                  {q.inputType === 'mcq' && q.options ? (
                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {q.options.map((opt) => {
                        const selected = inputs[q.id] === opt;
                        let cls =
                          'border-slate-300 bg-white text-slate-800 hover:border-indigo-500 hover:bg-indigo-50/50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-400 dark:hover:bg-slate-700';
                        if (selected && att === 'ok')
                          cls =
                            'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-200';
                        else if (selected && att === 'bad')
                          cls =
                            'border-rose-500 bg-rose-50 text-rose-900 dark:border-rose-600 dark:bg-rose-950/60 dark:text-rose-200';
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              setInputs((prev) => ({ ...prev, [q.id]: opt }));
                              submitAnswer(q, opt);
                            }}
                            className={`rounded-lg border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors cursor-pointer ${cls}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        aria-label={`Answer for question ${idx + 1}`}
                        value={inputs[q.id] || ''}
                        onChange={(e) => setInputs((prev) => ({ ...prev, [q.id]: e.target.value }))}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') submitAnswer(q);
                        }}
                        placeholder={q.placeholder || 'Enter answer'}
                        className="w-56 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-mono-num text-slate-900 focus:border-indigo-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-indigo-400"
                      />
                      <button
                        type="button"
                        onClick={() => submitAnswer(q)}
                        className="theme-btn-primary rounded-lg px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                      >
                        Check Answer
                      </button>
                    </div>
                  )}

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowHints((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-200 dark:hover:bg-amber-950/80 cursor-pointer"
                    >
                      <Lightbulb className="h-3.5 w-3.5" />
                      <span>{showHints[q.id] ? 'Hide Hint' : 'Hint'}</span>
                    </button>
                    {hasAttempted && (
                      <button
                        type="button"
                        onClick={() =>
                          setShowSolutions((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>{showSolutions[q.id] ? 'Hide Worked Solution' : 'Worked Solution'}</span>
                      </button>
                    )}
                  </div>

                  {att === 'ok' && (
                    <div className="mt-3 flex items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 p-2.5 text-xs font-semibold text-emerald-900 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-200">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>Good job! Correct answer.</span>
                    </div>
                  )}

                  {att === 'bad' && (
                    <div className="mt-3 flex items-center gap-2 rounded-lg border border-rose-300 bg-rose-50 p-2.5 text-xs font-semibold text-rose-800 dark:border-rose-800/70 dark:bg-rose-950/50 dark:text-rose-200">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>Not quite — use the Hint or reveal the Worked Solution to review the steps.</span>
                    </div>
                  )}

                  {showHints[q.id] && (
                    <div className="mt-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
                      <strong>Hint:</strong> <RichMathText text={q.hint} />
                    </div>
                  )}

                  {showSolutions[q.id] && (
                    <div className="mt-2.5 rounded-lg border border-sky-200 bg-sky-50/70 p-3 text-xs text-slate-900 dark:border-sky-800/60 dark:bg-sky-950/35 dark:text-slate-100">
                      <div className="font-bold text-sky-900 dark:text-sky-300">Worked Solution:</div>
                      <div className="mt-1.5 space-y-1.5 text-sm">
                        {q.solutionLines.map((line, lIdx) => (
                          <div key={lIdx}>
                            <MathTex tex={line} />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {subMode === 'visual' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <RandomLineChallenge onCelebrate={onCelebrate} showStreak={true} />
          <SignMatcherChallenge onCelebrate={onCelebrate} showStreak={true} />
        </div>
      )}

      {subMode === 'past-papers' && (
        <div className="space-y-5" data-testid="past-papers-panel">
          <div className="theme-soft-surface rounded-xl border p-4">
            <div className="theme-text-accent flex items-center gap-2 text-sm font-bold">
              <FileText className="h-4 w-4" />
              <span>Actual CSEC Mathematics Paper 2 Past Paper Questions</span>
            </div>
            <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
              Authentic CXC CSEC Paper 2 examination questions organised by sitting month and year (excluding Specimen papers and Paper 3). Work through each part vertically and check your answers.
            </p>
          </div>

          {CSEC_PAST_PAPERS.map((paper) => (
            <section
              key={paper.id}
              data-testid={`past-paper-${paper.id}`}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    {paper.month} {paper.year} · {paper.paper}
                  </h3>
                  <div className="theme-text-accent text-xs font-semibold">{paper.questionNumber}</div>
                </div>
                <span className="text-xs font-mono-num font-semibold text-slate-500 dark:text-slate-400">
                  {paper.parts.reduce((acc, p) => acc + p.marks, 0)} marks total
                </span>
              </div>

              <p className="mt-3 text-sm font-semibold leading-relaxed text-slate-900 dark:text-slate-100">
                <RichMathText text={paper.stem} />
              </p>

              <div className="mt-4 space-y-3">
                {paper.parts.map((part) => {
                  const att = ppAttempts[part.id];
                  return (
                    <div
                      key={part.id}
                      className={`rounded-lg border p-4 ${
                        att === 'ok'
                          ? 'border-emerald-300 bg-emerald-50/40 dark:border-emerald-800/70 dark:bg-emerald-950/25'
                          : att === 'bad'
                            ? 'border-rose-300 bg-slate-50/40 dark:border-rose-800/70 dark:bg-slate-800/50'
                            : 'border-slate-200 bg-slate-50/50 dark:border-slate-700 dark:bg-slate-800/50'
                      }`}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="text-sm font-medium leading-relaxed text-slate-900 dark:text-slate-100">
                          <strong className="theme-text-accent mr-1.5">{part.label}</strong>
                          <RichMathText text={part.prompt} />
                        </p>
                        <span className="text-xs font-mono-num font-semibold text-slate-500 dark:text-slate-400">
                          [{part.marks} {part.marks === 1 ? 'mark' : 'marks'}]
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          aria-label={`${paper.month} ${paper.year} ${part.label}`}
                          value={ppInputs[part.id] || ''}
                          onChange={(e) =>
                            setPpInputs((prev) => ({ ...prev, [part.id]: e.target.value }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') submitPastPaperPart(part);
                          }}
                          placeholder={part.placeholder}
                          className="w-48 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-mono-num text-slate-900 focus:border-indigo-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-indigo-400"
                        />
                        <button
                          type="button"
                          onClick={() => submitPastPaperPart(part)}
                          className="theme-btn-primary rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer"
                        >
                          Check
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setPpHints((prev) => ({ ...prev, [part.id]: !prev[part.id] }))
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-200 dark:hover:bg-amber-950/80 cursor-pointer"
                        >
                          <Lightbulb className="h-3.5 w-3.5" />
                          <span>Hint</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setPpSolutions((prev) => ({ ...prev, [part.id]: !prev[part.id] }))
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                          <span>{ppSolutions[part.id] ? 'Hide Solution' : 'Worked Solution'}</span>
                        </button>
                      </div>

                      {att === 'ok' && (
                        <div className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                          <CheckCircle2 className="h-4 w-4 shrink-0" />
                          <span>Good job! Correct Paper 2 answer.</span>
                        </div>
                      )}
                      {att === 'bad' && (
                        <div className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300">
                          <AlertCircle className="h-4 w-4 shrink-0" />
                          <span>Check your working or reveal the vertical Worked Solution.</span>
                        </div>
                      )}

                      {ppHints[part.id] && (
                        <div className="mt-2.5 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
                          <strong>Hint:</strong> <RichMathText text={part.hint} />
                        </div>
                      )}

                      {ppSolutions[part.id] && (
                        <div className="mt-2.5 rounded-lg border border-sky-200 bg-sky-50/70 p-3 text-xs text-slate-900 dark:border-sky-800/60 dark:bg-sky-950/35 dark:text-slate-100">
                          <div className="font-bold text-sky-900 dark:text-sky-300">
                            Vertical Worked Solution:
                          </div>
                          <div className="mt-1.5 space-y-1.5 text-sm">
                            {part.solutionLines.map((line, lIdx) => (
                              <div key={lIdx}>
                                <MathTex tex={line} />
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
