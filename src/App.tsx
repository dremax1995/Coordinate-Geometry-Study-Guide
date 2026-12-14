import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Menu,
  Settings,
  Trophy,
  Compass,
  Ruler,
  TrendingUp,
  FunctionSquare,
  GitCompareArrows,
  Crosshair,
  ClipboardCheck,
  X,
} from 'lucide-react';
import { audioEngine, VoiceGender } from './utils/audioEngine';
import {
  applyDisplayPrefs,
  DISPLAY_PREFS_STORAGE_KEY,
  parseDisplayPrefs,
  ThemeId,
  UserDisplayPrefs,
} from './utils/theme';
import { CoreTopic, PracticeQuestion, QUESTION_BANK } from './data/questionBank';
import {
  CelebrationOverlay,
  CelebrationState,
  CelebrationVariant,
} from './components/CelebrationOverlay';
import { SettingsMenu } from './components/SettingsMenu';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OfflineVoicePrompt } from './components/OfflineVoicePrompt';
import { useOfflineVoices } from './hooks/useOfflineVoices';
import { OverviewTab } from './components/tabs/OverviewTab';
import { DistanceMidpointTab } from './components/tabs/DistanceMidpointTab';
import { GradientsTab } from './components/tabs/GradientsTab';
import { EquationsTab } from './components/tabs/EquationsTab';
import { ParallelPerpTab } from './components/tabs/ParallelPerpTab';
import { IntersectingTab } from './components/tabs/IntersectingTab';
import { PracticeHubTab } from './components/tabs/PracticeHubTab';

type TabId =
  | 'overview'
  | 'distance'
  | 'gradients'
  | 'equations'
  | 'parallel'
  | 'intersecting'
  | 'practice';

const STORAGE_KEY = 'csec_coord_geom_solved_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [practiceFilter, setPracticeFilter] = useState<'all' | CoreTopic>('all');

  // Collapsible side menu (collapsed to slim rail on desktop / hidden on mobile until horizontal bars clicked)
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Settings popover menu accessed via cog button in top-right
  const [settingsOpen, setSettingsOpen] = useState(false);
  const cogBtnRef = useRef<HTMLButtonElement | null>(null);

  // Theme & Dark mode preferences
  const [displayPrefs, setDisplayPrefs] = useState<UserDisplayPrefs>(() => {
    try {
      return parseDisplayPrefs(localStorage.getItem(DISPLAY_PREFS_STORAGE_KEY));
    } catch {
      return { theme: 'indigo', darkMode: false };
    }
  });

  // Audio UI state synced with audioEngine
  const [sfxOn, setSfxOn] = useState(true);
  const [voiceOn, setVoiceOn] = useState(false);
  const [muted, setMuted] = useState(false);
  const [voiceGender, setVoiceGender] = useState<VoiceGender>('female');
  const [speaking, setSpeaking] = useState(false);
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const offlineVoices = useOfflineVoices();

  const [solvedIds, setSolvedIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return new Set(JSON.parse(saved) as string[]);
    } catch {
      // Ignore storage failures
    }
    return new Set();
  });

  const [celebration, setCelebration] = useState<CelebrationState>({
    confettiTrigger: 0,
    confettiCount: 60,
    toastMessage: null,
    rocketInfo: null,
  });

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rocketTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    applyDisplayPrefs(displayPrefs);
    try {
      localStorage.setItem(DISPLAY_PREFS_STORAGE_KEY, JSON.stringify(displayPrefs));
    } catch {
      // Ignore storage failures
    }
  }, [displayPrefs]);

  useEffect(() => {
    return audioEngine.onStatusChange((status) => {
      setSpeaking(status.speaking);
      setVoiceLoading(status.loading);
      setVoiceError(status.error);
    });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...solvedIds]));
    } catch {
      // Ignore storage failures
    }
  }, [solvedIds]);

  const handleCelebrate = useCallback(
    (opts: {
      toast?: string;
      confetti?: number;
      variant?: CelebrationVariant;
      rocket?: { title: string; sub: string };
    }) => {
      if (opts.toast) {
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        toastTimerRef.current = setTimeout(() => {
          setCelebration((prev) => ({ ...prev, toastMessage: null }));
        }, 2300);
      }
      if (opts.rocket) {
        audioEngine.playMilestone();
        if (rocketTimerRef.current) clearTimeout(rocketTimerRef.current);
        rocketTimerRef.current = setTimeout(() => {
          setCelebration((prev) => ({ ...prev, rocketInfo: null }));
        }, 2400);
      }

      setCelebration((prev) => ({
        confettiTrigger: opts.confetti ? prev.confettiTrigger + 1 : prev.confettiTrigger,
        confettiCount: opts.confetti ?? prev.confettiCount,
        variant: opts.variant,
        toastMessage: opts.toast !== undefined ? opts.toast : prev.toastMessage,
        rocketInfo: opts.rocket !== undefined ? opts.rocket : prev.rocketInfo,
      }));
    },
    []
  );

  const handleMarkSolved = useCallback(
    (q: PracticeQuestion) => {
      setSolvedIds((prev) => {
        if (prev.has(q.id)) {
          handleCelebrate({ confetti: 45, toast: 'Good job!' });
          return prev;
        }
        const next = new Set(prev);
        next.add(q.id);
        const topicSolved = QUESTION_BANK.filter(
          (item) => item.topic === q.topic && next.has(item.id)
        ).length;
        if (topicSolved === 10) {
          handleCelebrate({
            confetti: 110,
            toast: `Topic Mastered: ${q.topicLabel}!`,
            rocket: {
              title: `${q.topicLabel} Mastered!`,
              sub: '10 out of 10 questions completed accurately!',
            },
          });
        } else if (next.size % 5 === 0) {
          handleCelebrate({
            confetti: 95,
            toast: `${next.size} questions solved!`,
            rocket: {
              title: `${next.size} Questions Milestone!`,
              sub: 'Strong CSEC Coordinate Geometry progress!',
            },
          });
        } else {
          handleCelebrate({ confetti: 55, toast: 'Good job!' });
        }
        return next;
      });
    },
    [handleCelebrate]
  );

  const jumpToTopicPractice = (topic: CoreTopic) => {
    setPracticeFilter(topic);
    setActiveTab('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleSfx = () => {
    const next = !sfxOn;
    setSfxOn(next);
    audioEngine.sfxEnabled = next;
    if (next) audioEngine.playStep();
  };

  const toggleVoice = () => {
    const next = !voiceOn;
    setVoiceOn(next);
    audioEngine.voiceEnabled = next;
    if (next) audioEngine.speak('Voice narration is now enabled.', true);
    else audioEngine.stopSpeech();
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    audioEngine.muted = next;
    if (next) audioEngine.stopSpeech();
  };

  const handleGenderChange = (g: VoiceGender) => {
    setVoiceGender(g);
    audioEngine.gender = g;
    if (voiceOn && !muted) {
      void audioEngine.speak(
        g === 'female'
          ? 'Hello! I am Kore, your natural female study guide narrator.'
          : 'Hello! I am Charon, your natural male study guide narrator.',
        true
      );
    }
  };

  const handlePreviewVoice = () => {
    void audioEngine.speak(
      voiceGender === 'female'
        ? 'Welcome to Grade 11 Coordinate Geometry. Let us check the gradient formula y 2 minus y 1 over x 2 minus x 1 together.'
        : 'Welcome to Grade 11 Coordinate Geometry. Remember, y equals m x plus c tells us the gradient m and the y-intercept c.',
      true
    );
  };

  const handleThemeChange = (theme: ThemeId) => {
    setDisplayPrefs((prev) => ({ ...prev, theme }));
    audioEngine.playStep();
  };

  const handleToggleDarkMode = () => {
    setDisplayPrefs((prev) => ({ ...prev, darkMode: !prev.darkMode }));
    audioEngine.playStep();
  };

  const topicCount = (t: CoreTopic) =>
    QUESTION_BANK.filter((q) => q.topic === t && solvedIds.has(q.id)).length;

  const tabs: Array<{
    id: TabId;
    label: string;
    count?: string;
    icon: typeof Compass;
  }> = [
    { id: 'overview', label: 'Overview & Rules', icon: Compass },
    { id: 'distance', label: 'Distance & Midpoint', count: `${topicCount('distance')}/10`, icon: Ruler },
    { id: 'gradients', label: 'Gradients & Lines', count: `${topicCount('gradients')}/10`, icon: TrendingUp },
    { id: 'equations', label: 'Equations (y = mx + c)', count: `${topicCount('equations')}/10`, icon: FunctionSquare },
    { id: 'parallel', label: 'Parallel & Perpendicular', count: `${topicCount('parallel')}/10`, icon: GitCompareArrows },
    { id: 'intersecting', label: 'Intersecting Lines', count: `${topicCount('intersecting')}/10`, icon: Crosshair },
    { id: 'practice', label: 'Practice & Visual Challenges', count: '50+', icon: ClipboardCheck },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <CelebrationOverlay state={celebration} />

      {/* Top Studio Header */}
      <header className="theme-header sticky top-0 z-30 text-white shadow-md">
        <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5">
          {/* Left Zone: Horizontal Bars Side-Menu Trigger + App Title */}
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSidebarOpen((v) => !v);
                audioEngine.playStep();
              }}
              aria-label={sidebarOpen ? 'Collapse topic menu' : 'Expand topic menu'}
              aria-expanded={sidebarOpen}
              data-testid="sidebar-toggle-btn"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="truncate text-base font-extrabold tracking-tight text-white sm:text-xl">
              G11 Coordinate Geometry Study Guide
            </h1>
          </div>

          {/* Right Zone: Install App + Mastery Counter + Settings Cog */}
          <div className="flex shrink-0 items-center gap-2.5">
            <PWAInstallButton variant="header" />

            <div
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-mono-num font-semibold text-white whitespace-nowrap"
              data-testid="global-mastery-score"
            >
              <Trophy className="h-3.5 w-3.5 text-amber-300" />
              <span>
                {solvedIds.size} / {QUESTION_BANK.length}
              </span>
            </div>

            <button
              ref={cogBtnRef}
              type="button"
              onClick={() => {
                setSettingsOpen((v) => !v);
                audioEngine.playStep();
              }}
              aria-label="Open settings menu"
              aria-expanded={settingsOpen}
              data-testid="settings-cog-btn"
              className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                settingsOpen
                  ? 'border-white bg-white/25 text-white'
                  : 'border-white/20 bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Settings className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Top-Right Settings Menu Dialog */}
      <SettingsMenu
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        anchorRef={cogBtnRef}
        sfxOn={sfxOn}
        onToggleSfx={toggleSfx}
        voiceOn={voiceOn}
        onToggleVoice={toggleVoice}
        voiceGender={voiceGender}
        onChangeVoiceGender={handleGenderChange}
        muted={muted}
        onToggleMute={toggleMute}
        speaking={speaking}
        voiceLoading={voiceLoading}
        voiceError={voiceError}
        onPreviewVoice={handlePreviewVoice}
        onStopSpeaking={() => audioEngine.stopSpeech()}
        theme={displayPrefs.theme}
        onChangeTheme={handleThemeChange}
        darkMode={displayPrefs.darkMode}
        onToggleDarkMode={handleToggleDarkMode}
        offlineVoices={offlineVoices}
      />

      {voiceError && !settingsOpen && (
        <div
          role="alert"
          data-testid="global-voice-error"
          className="fixed bottom-6 left-6 z-40 flex max-w-sm items-center gap-3 rounded-lg border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-900 shadow-lg dark:border-rose-800/70 dark:bg-rose-950/90 dark:text-rose-100"
        >
          <span className="flex-1">{voiceError}</span>
          <button
            type="button"
            onClick={() => audioEngine.clearError()}
            aria-label="Dismiss voice notice"
            className="rounded p-1 hover:bg-rose-200/60 dark:hover:bg-rose-900 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Mobile Drawer Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/45 md:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Workspace Shell: Collapsible Side Menu + Main Content */}
      <div className="flex min-h-[calc(100vh-64px)]">
        <aside
          aria-label="Lesson Topics"
          data-testid="topic-sidebar"
          className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-slate-200 bg-white transition-all duration-200 dark:border-slate-800 dark:bg-slate-900 md:sticky md:top-16 md:z-20 md:h-[calc(100vh-64px)] ${
            sidebarOpen
              ? 'w-72 translate-x-0 md:w-76'
              : 'w-72 -translate-x-full md:w-16 md:translate-x-0'
          }`}
        >
          {/* Mobile Drawer Top Header */}
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800 md:hidden">
            <span className="text-sm font-bold text-slate-900 dark:text-slate-100">Topics</span>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close topic menu"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {sidebarOpen && (
            <div className="hidden px-4 pt-4 pb-1 text-xs font-bold text-slate-500 dark:text-slate-400 md:block">
              Study Topics
            </div>
          )}

          <nav
            className="flex-1 space-y-1.5 overflow-y-auto p-2.5"
            role="tablist"
            aria-orientation="vertical"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={tab.label}
                  title={tab.label}
                  data-testid={`sidebar-tab-${tab.id}`}
                  onClick={() => {
                    setActiveTab(tab.id);
                    audioEngine.playStep();
                    if (window.innerWidth < 768) {
                      setSidebarOpen(false);
                    }
                  }}
                  className={`flex w-full items-center rounded-lg px-2.5 py-2.5 text-left text-xs font-semibold transition-colors cursor-pointer ${
                    sidebarOpen ? 'justify-between gap-2.5' : 'justify-center'
                  } ${
                    active
                      ? 'theme-btn-primary shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    {sidebarOpen && <span className="truncate">{tab.label}</span>}
                  </span>
                  {sidebarOpen && tab.count && (
                    <span
                      className={`shrink-0 font-mono-num text-[11px] ${
                        active ? 'text-white/90' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Active Tab Content */}
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            {activeTab === 'overview' && (
              <OverviewTab onCelebrate={handleCelebrate} onJumpPractice={jumpToTopicPractice} />
            )}
            {activeTab === 'distance' && (
              <DistanceMidpointTab
                onCelebrate={handleCelebrate}
                onJumpPractice={() => jumpToTopicPractice('distance')}
              />
            )}
            {activeTab === 'gradients' && (
              <GradientsTab
                onCelebrate={handleCelebrate}
                onJumpPractice={() => jumpToTopicPractice('gradients')}
              />
            )}
            {activeTab === 'equations' && (
              <EquationsTab
                onCelebrate={handleCelebrate}
                onJumpPractice={() => jumpToTopicPractice('equations')}
              />
            )}
            {activeTab === 'parallel' && (
              <ParallelPerpTab
                onCelebrate={handleCelebrate}
                onJumpPractice={() => jumpToTopicPractice('parallel')}
              />
            )}
            {activeTab === 'intersecting' && (
              <IntersectingTab
                onCelebrate={handleCelebrate}
                onJumpPractice={() => jumpToTopicPractice('intersecting')}
              />
            )}
            {activeTab === 'practice' && (
              <PracticeHubTab
                filterTopic={practiceFilter}
                onFilterChange={setPracticeFilter}
                solvedIds={solvedIds}
                onMarkSolved={handleMarkSolved}
                onCelebrate={handleCelebrate}
              />
            )}
          </div>
        </main>
      </div>
      <OfflineIndicator />
      <OfflineVoicePrompt controller={offlineVoices} />
    </div>
  );
}
