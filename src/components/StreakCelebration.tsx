import { useEffect, useMemo, useState } from 'react';
import { Check, Flame } from 'lucide-react';
import { getTodayKey } from '../hooks/useAppState';
import { playStreakSound } from '../utils/sound';
import { CatLogo } from './CatLogo';

interface StreakCelebrationProps {
  previousStreak: number;
  newStreak: number;
  dailyHistory: Record<string, number>;
  soundEnabled: boolean;
  animationsEnabled: boolean;
  onClose: () => void;
}

const WEEK_LABELS = ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'Sb', 'Nd'];

const EMBERS = [
  { left: '34%', delay: '0.1s', duration: '1.5s', size: 6, x: '-26px', color: '#fbbf24' },
  { left: '46%', delay: '0.35s', duration: '1.7s', size: 5, x: '-10px', color: '#f59e0b' },
  { left: '54%', delay: '0.05s', duration: '1.4s', size: 7, x: '16px', color: '#fcd34d' },
  { left: '66%', delay: '0.45s', duration: '1.8s', size: 5, x: '30px', color: '#f59e0b' },
  { left: '40%', delay: '0.7s', duration: '1.6s', size: 4, x: '-34px', color: '#d4d7de' },
  { left: '60%', delay: '0.8s', duration: '1.65s', size: 5, x: '24px', color: '#fbbf24' },
  { left: '50%', delay: '1.0s', duration: '1.45s', size: 4, x: '4px', color: '#f97316' },
];

export function StreakCelebration({
  previousStreak,
  newStreak,
  dailyHistory,
  soundEnabled,
  animationsEnabled,
  onClose,
}: StreakCelebrationProps) {
  const [phase, setPhase] = useState<'ignite' | 'rolled'>(animationsEnabled ? 'ignite' : 'rolled');

  useEffect(() => {
    playStreakSound(soundEnabled);
    if (!animationsEnabled) {
      setPhase('rolled');
      return;
    }
    const timer = window.setTimeout(() => setPhase('rolled'), 480);
    return () => window.clearTimeout(timer);
  }, [soundEnabled, animationsEnabled]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const weekDays = useMemo(() => {
    const today = new Date();
    const todayKey = getTodayKey(today);
    const jsDay = today.getDay(); // 0=Sun..6=Sat
    const mondayOffset = jsDay === 0 ? -6 : 1 - jsDay;
    const monday = new Date(today);
    monday.setDate(today.getDate() + mondayOffset);

    return WEEK_LABELS.map((label, idx) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + idx);
      const key = getTodayKey(d);
      const isToday = key === todayKey;
      const active = isToday || (dailyHistory[key] ?? 0) > 0;
      return { key, label, isToday, active };
    });
  }, [dailyHistory]);

  const dayWord = newStreak === 1 ? 'dzień' : 'dni';
  const headline =
    newStreak === 1
      ? 'Nowa passa rozpoczęta!'
      : newStreak % 7 === 0
      ? `Tydzień za tygodniem! Passa ${newStreak} dni!`
      : 'Nowa passa!';

  return (
    <div
      className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[#eef0f3] dark:bg-[#0e1015] px-6 py-8 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Animacja nowej passy"
    >
      <div className="w-full max-w-md flex flex-col items-center text-center">
        {/* Animated Flame + Expanding Rings + Rising Embers */}
        <div className="relative flex items-center justify-center w-48 h-48 mb-2">
          {animationsEnabled && (
            <>
              <span
                aria-hidden="true"
                className="absolute w-32 h-32 rounded-full border-2 border-[#f59e0b]/45 animate-ring-expand"
              />
              <span
                aria-hidden="true"
                className="absolute w-32 h-32 rounded-full border border-[#cfd4df]/30 animate-ring-expand"
                style={{ animationDelay: '0.55s' }}
              />
              <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                {EMBERS.map((e, i) => (
                  <span
                    key={i}
                    className="animate-ember-rise absolute bottom-12 rounded-full"
                    style={{
                      left: e.left,
                      width: e.size,
                      height: e.size,
                      backgroundColor: e.color,
                      animationDelay: e.delay,
                      animationDuration: e.duration,
                      ['--ember-x' as string]: e.x,
                    }}
                  />
                ))}
              </div>
            </>
          )}

          <div className={`relative ${animationsEnabled ? 'animate-flame-ignite' : ''}`}>
            <div className={animationsEnabled ? 'animate-flame-flicker' : ''}>
              <div className="w-32 h-32 rounded-[36px] bg-gradient-to-b from-[#fbbf24]/25 to-[#f59e0b]/10 border border-[#f59e0b]/35 flex items-center justify-center shadow-[0_0_56px_rgba(245,158,11,0.28)]">
                <Flame
                  className="w-20 h-20 text-[#f59e0b] fill-[#f59e0b]"
                  strokeWidth={1.6}
                />
              </div>
            </div>
          </div>

          {/* Cheering cat peeking at corner of flame */}
          <div className="absolute -bottom-1 -right-1">
            <CatLogo size={54} mood="happy" className="shadow-xl ring-2 ring-[#262b38]" />
          </div>
        </div>

        {/* Rolling Streak Counter */}
        <div className="relative h-20 overflow-hidden flex items-center justify-center w-full">
          {phase === 'ignite' && previousStreak !== newStreak ? (
            <span
              key="old"
              className="absolute font-display text-7xl font-extrabold font-mono tabular-nums text-[#9da3b2] animate-number-roll-out"
            >
              {previousStreak}
            </span>
          ) : null}
          <span
            key="new"
            className={`font-display text-7xl font-extrabold font-mono tabular-nums text-[#f59e0b] drop-shadow-[0_4px_20px_rgba(245,158,11,0.3)] ${
              phase === 'rolled' && animationsEnabled ? 'animate-number-roll-in' : phase === 'ignite' ? 'opacity-0' : ''
            }`}
          >
            {newStreak}
          </span>
        </div>

        <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#181b22] dark:text-[#f3f5f8] mt-1">
          {headline}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#5c6373] dark:text-[#9ea5b5]">
          Masz już <span className="font-bold text-[#181b22] dark:text-[#eef0f4]">{newStreak} {dayWord}</span> nauki z rzędu.
        </p>

        {/* Weekly Streak Strip */}
        <div className="mt-8 w-full rounded-2xl border border-[#d0d5df] dark:border-[#2a2f3d] bg-white dark:bg-[#151820] p-5">
          <div className="grid grid-cols-7 gap-2">
            {weekDays.map((day, idx) => (
              <div key={day.key} className="flex flex-col items-center gap-2">
                <span
                  className={`text-xs font-bold ${
                    day.isToday
                      ? 'text-[#d97706] dark:text-[#fbbf24]'
                      : 'text-[#6a7180] dark:text-[#8b92a1]'
                  }`}
                >
                  {day.label}
                </span>
                <div
                  style={day.isToday && animationsEnabled ? { animationDelay: `${380 + idx * 30}ms` } : undefined}
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                    day.active
                      ? day.isToday
                        ? `bg-[#f59e0b] text-[#14161c] shadow-[0_0_16px_rgba(245,158,11,0.45)] ${animationsEnabled ? 'animate-day-check-pop' : ''}`
                        : 'bg-[#f59e0b]/25 text-[#d97706] dark:text-[#fbbf24]'
                      : 'bg-[#e5e8ef] dark:bg-[#232732] text-[#969dac]'
                  }`}
                >
                  {day.active ? (
                    <Check className="w-4 h-4" strokeWidth={3} />
                  ) : (
                    <span className="w-1.5 h-1.5 rounded-full bg-current opacity-40" />
                  )}
                </div>
              </div>
            ))}
          </div>

          <p className="mt-4 pt-3 border-t border-[#e4e7ee] dark:border-[#242834] text-xs text-[#646b79] dark:text-[#8f96a6]">
            Ukończ przynajmniej 1 lekcję jutro, aby podtrzymać płomień passy.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="btn-3d mt-8 w-full py-3.5 rounded-xl bg-[#f59e0b] hover:bg-[#fbbf24] text-[#14161c] border-b-[4px] border-[#b45309] text-base font-extrabold cursor-pointer"
        >
          Świetnie!
        </button>
      </div>
    </div>
  );
}
