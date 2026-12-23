import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Fish, Flame, Heart, Zap } from 'lucide-react';
import { COURSE_LIST, COURSES, getLanguageCompletionStats } from '../data/curriculum';
import { LanguageId, NavTab } from '../types';
import { CatLogo } from './CatLogo';

interface TopBarProps {
  activeLanguage: LanguageId;
  onSelectLanguage: (id: LanguageId) => void;
  languageXp: Record<LanguageId, number>;
  completedLessons: Record<string, number>;
  streak: number;
  streakFreezes: number;
  fish: number;
  hearts: number;
  maxHearts: number;
  nextHeartRemainingSec: number;
  isXpBoostActive: boolean;
  xpBoostRemainingSec: number;
  onNavigateTab: (tab: NavTab) => void;
  onPreviewStreak: () => void;
}

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function TopBar({
  activeLanguage,
  onSelectLanguage,
  languageXp,
  completedLessons,
  streak,
  streakFreezes,
  fish,
  hearts,
  maxHearts,
  nextHeartRemainingSec,
  isXpBoostActive,
  xpBoostRemainingSec,
  onNavigateTab,
  onPreviewStreak,
}: TopBarProps) {
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [statTooltip, setStatTooltip] = useState<'streak' | 'hearts' | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
        setStatTooltip(null);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const currentCourse = COURSES[activeLanguage];

  return (
    <header
      ref={menuRef}
      className="sticky top-0 z-30 flex items-center justify-between gap-3 px-4 md:px-6 pt-[env(safe-area-inset-top)] min-h-14 md:min-h-16 border-b border-[#d4d8df] dark:border-[#21252f] bg-[#f7f8fa]/95 dark:bg-[#0e1015]/95 backdrop-blur-md"
    >
      {/* Mobile Brand + Programming Language Switcher */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="md:hidden shrink-0">
          <CatLogo size={32} />
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setLangMenuOpen((v) => !v);
              setStatTooltip(null);
            }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#c7cdd8] bg-[#eceef2] hover:bg-[#e1e5ec] dark:border-[#2c313e] dark:bg-[#191c24] dark:hover:bg-[#222631] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            aria-expanded={langMenuOpen}
            aria-label="Zmień język programowania"
          >
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-[#2b303c] text-[#f3f4f7] dark:bg-[#d5d9e2] dark:text-[#111318] font-mono text-[11px] font-bold">
              {currentCourse.shortCode}
            </span>
            <span className="text-sm font-bold text-[#181b22] dark:text-[#eef0f4] max-w-[110px] sm:max-w-none truncate">
              {currentCourse.name}
            </span>
            <ChevronDown
              className={`w-4 h-4 text-[#636a78] dark:text-[#969dac] transition-transform ${
                langMenuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {langMenuOpen && (
            <div className="absolute left-0 top-full mt-2 w-[300px] sm:w-[340px] rounded-2xl border border-[#cbd0da] dark:border-[#2e3342] bg-white dark:bg-[#171a22] shadow-2xl p-2 animate-pop-in z-50">
              <div className="px-3 pt-2 pb-1.5 text-xs font-semibold text-[#666d7a] dark:text-[#8d94a4]">
                Wybierz język programowania
              </div>
              <div className="flex flex-col gap-1 max-h-[70vh] overflow-y-auto">
                {COURSE_LIST.map((course) => {
                  const isActive = course.id === activeLanguage;
                  const stats = getLanguageCompletionStats(course.id, completedLessons);
                  return (
                    <button
                      key={course.id}
                      type="button"
                      onClick={() => {
                        onSelectLanguage(course.id);
                        setLangMenuOpen(false);
                        onNavigateTab('learn');
                      }}
                      className={`w-full flex items-center gap-3 p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#eaedf2] border-[#b7becb] dark:bg-[#242834] dark:border-[#4b5163]'
                          : 'bg-transparent border-transparent hover:bg-[#f1f3f6] dark:hover:bg-[#1f232d]'
                      }`}
                    >
                      <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#232732] text-[#f3f4f7] dark:bg-[#cfd4df] dark:text-[#111318] font-mono text-xs font-extrabold shrink-0">
                        {course.shortCode}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-[#181b22] dark:text-[#f0f2f6] truncate">
                            {course.name}
                          </span>
                          <span className="text-xs font-mono tabular-nums text-[#676e7c] dark:text-[#969dac] shrink-0">
                            {languageXp[course.id] ?? 0} XP
                          </span>
                        </div>
                        <div className="mt-1.5 flex items-center gap-2">
                          <div className="h-1.5 flex-1 rounded-full bg-[#dce0e7] dark:bg-[#2b303d] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#4b5160] dark:bg-[#c5cad6] transition-all"
                              style={{ width: `${stats.percent}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-mono tabular-nums text-[#676e7c] dark:text-[#8b92a1] shrink-0">
                            {stats.percent}%
                          </span>
                        </div>
                      </div>
                      {isActive && <Check className="w-4 h-4 text-[#232732] dark:text-[#e5e8ef] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Stats Cluster */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {isXpBoostActive && (
          <button
            type="button"
            onClick={() => onNavigateTab('shop')}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#272b36] text-[#fbbf24] text-xs font-bold font-mono tabular-nums cursor-pointer whitespace-nowrap"
            title="Podwójne XP aktywne"
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            2x · {formatTimer(xpBoostRemainingSec)}
          </button>
        )}

        {/* Streak */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setStatTooltip((t) => (t === 'streak' ? null : 'streak'))}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl hover:bg-[#e8ebf0] dark:hover:bg-[#1a1d25] transition-colors cursor-pointer"
            aria-label={`Seria dni: ${streak}`}
          >
            <Flame
              className={`w-5 h-5 ${streak > 0 ? 'text-[#f59e0b] fill-[#f59e0b]' : 'text-[#878e9e]'}`}
            />
            <span className="text-sm font-extrabold font-mono tabular-nums text-[#1b1f27] dark:text-[#eef0f4]">
              {streak}
            </span>
          </button>

          {statTooltip === 'streak' && (
            <div className="absolute right-0 top-full mt-2 w-60 rounded-2xl border border-[#cbd0da] dark:border-[#2e3342] bg-white dark:bg-[#171a22] shadow-xl p-4 z-50 animate-pop-in">
              <div className="font-display font-bold text-sm text-[#181b22] dark:text-[#eef0f4]">
                Seria: {streak} {streak === 1 ? 'dzień' : 'dni'}
              </div>
              <p className="mt-1 text-xs text-[#616876] dark:text-[#969dac] leading-relaxed">
                {streak > 0
                  ? 'Świetna robota! Ukończ przynajmniej 1 lekcję dziennie, aby utrzymać serię.'
                  : 'Ukończ pierwszą lekcję dzisiaj, aby rozpocząć serię codziennej nauki.'}
              </p>
              <div className="mt-3 pt-2.5 border-t border-[#e1e4ea] dark:border-[#262a36] flex items-center justify-between text-xs text-[#5d6472] dark:text-[#a2a8b7]">
                <span>Zamrożenia serii</span>
                <span className="font-mono font-bold tabular-nums">{streakFreezes} / 2</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setStatTooltip(null);
                  onPreviewStreak();
                }}
                className="mt-3 w-full py-2 px-3 rounded-xl border border-[#c6ccd6] dark:border-[#343949] text-xs font-bold text-[#181b22] dark:text-[#fbbf24] hover:bg-[#eceef2] dark:hover:bg-[#232732] transition-colors cursor-pointer"
              >
                Zobacz animację passy
              </button>
            </div>
          )}
        </div>

        {/* Fish / Gems currency */}
        <button
          type="button"
          onClick={() => onNavigateTab('shop')}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl hover:bg-[#e8ebf0] dark:hover:bg-[#1a1d25] transition-colors cursor-pointer"
          aria-label={`Rybki: ${fish}`}
          title="Otwórz sklep"
        >
          <Fish className="w-5 h-5 text-[#64748b] dark:text-[#9fb3c8]" />
          <span className="text-sm font-extrabold font-mono tabular-nums text-[#1b1f27] dark:text-[#eef0f4]">
            {fish}
          </span>
        </button>

        {/* Hearts */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setStatTooltip((t) => (t === 'hearts' ? null : 'hearts'))}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl hover:bg-[#e8ebf0] dark:hover:bg-[#1a1d25] transition-colors cursor-pointer"
            aria-label={`Serca: ${hearts} z ${maxHearts}`}
          >
            <Heart
              className={`w-5 h-5 ${hearts > 0 ? 'text-[#e11d48] fill-[#e11d48] dark:text-[#fb7185] dark:fill-[#fb7185]' : 'text-[#858c9b]'}`}
            />
            <span className="text-sm font-extrabold font-mono tabular-nums text-[#1b1f27] dark:text-[#eef0f4]">
              {hearts}
            </span>
          </button>

          {statTooltip === 'hearts' && (
            <div className="absolute right-0 top-full mt-2 w-64 rounded-2xl border border-[#cbd0da] dark:border-[#2e3342] bg-white dark:bg-[#171a22] shadow-xl p-4 z-50 animate-pop-in">
              <div className="font-display font-bold text-sm text-[#181b22] dark:text-[#eef0f4]">
                Serca: {hearts} / {maxHearts}
              </div>
              <p className="mt-1 text-xs text-[#616876] dark:text-[#969dac] leading-relaxed">
                {hearts === maxHearts
                  ? 'Masz komplet serc! Możesz swobodnie uczyć się dalej.'
                  : `Kolejne serce odnowi się za ${formatTimer(nextHeartRemainingSec)}.`}
              </p>
              {hearts < maxHearts && (
                <div className="mt-3 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStatTooltip(null);
                      onNavigateTab('practice');
                    }}
                    className="w-full py-2 px-3 rounded-xl border border-[#c6ccd6] dark:border-[#343949] text-xs font-bold text-[#181b22] dark:text-[#eef0f4] hover:bg-[#eceef2] dark:hover:bg-[#232732] cursor-pointer"
                  >
                    Poćwicz (+1 serce)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStatTooltip(null);
                      onNavigateTab('shop');
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-[#272b36] text-white dark:bg-[#d5d9e2] dark:text-[#111318] text-xs font-bold cursor-pointer"
                  >
                    Uzupełnij w sklepie
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
