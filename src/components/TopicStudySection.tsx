import React from 'react';
import { BookOpen, Youtube, ExternalLink, WifiOff } from 'lucide-react';
import { TOPIC_STUDY_GUIDES, TopicGuideKey } from '../data/studyGuides';
import { RichMathText } from './MathTex';
import { useOnlineStatus } from '../hooks/usePWAInstall';

interface Props {
  topic: TopicGuideKey;
}

export const TopicStudySection: React.FC<Props> = ({ topic }) => {
  const guide = TOPIC_STUDY_GUIDES[topic];
  const isOnline = useOnlineStatus();

  return (
    <section
      className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
      data-testid={`study-guide-${topic}`}
    >
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
        <BookOpen className="theme-text-accent h-5 w-5" />
        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">{guide.notesTitle}</h3>
      </div>

      {/* Study Notes Grid */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {guide.notes.map((card, idx) => (
          <article
            key={idx}
            className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50"
          >
            <h4 className="theme-text-accent text-sm font-bold">{card.heading}</h4>
            <p className="mt-1.5 text-sm text-slate-700 leading-relaxed dark:text-slate-200">
              <RichMathText text={card.body} />
            </p>
            {card.bullets && card.bullets.length > 0 && (
              <ul className="mt-2.5 space-y-2 border-t border-slate-200/80 pt-2.5 text-sm text-slate-700 leading-relaxed dark:border-slate-700 dark:text-slate-200">
                {card.bullets.map((b, bIdx) => (
                  <li key={bIdx} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-current theme-text-accent" />
                    <span>
                      <RichMathText text={formatBoldSegments(b)} />
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>

      {/* YouTube Tutorial Links */}
      <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400">
            <Youtube className="h-4 w-4" />
            <span>Recommended YouTube Video Tutorials</span>
          </div>
          {!isOnline && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
              <WifiOff className="h-3.5 w-3.5" />
              Requires internet connection
            </span>
          )}
        </div>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
          {guide.videos.map((v, vIdx) => (
            <a
              key={vIdx}
              href={v.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 transition-colors hover:border-rose-300 hover:bg-rose-50/40 dark:border-slate-700 dark:bg-slate-800/70 dark:hover:border-rose-500/60 dark:hover:bg-rose-950/30"
            >
              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-900 group-hover:text-rose-800 dark:text-slate-100 dark:group-hover:text-rose-300">
                  {v.title}
                </div>
                <div className="mt-0.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {v.channel}
                </div>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed dark:text-slate-300">
                  <RichMathText text={v.summary} />
                </p>
              </div>
              <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 group-hover:text-rose-700 dark:text-slate-500 dark:group-hover:text-rose-300" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

function formatBoldSegments(s: string): string {
  return s.replace(/\*\*([^*]+)\*\*/g, '$1');
}
