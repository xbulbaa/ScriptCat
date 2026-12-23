import { useMemo, useRef, useState } from 'react';
import {
  Award,
  Calendar,
  Check,
  CheckCircle2,
  Download,
  Fish,
  Flame,
  Moon,
  Pencil,
  RotateCcw,
  Sun,
  Trophy,
  Upload,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { COURSE_LIST, getLanguageCompletionStats } from '../data/curriculum';
import { LEAGUE_TIERS, STREAK_MILESTONES, USER_TITLES } from '../data/gamification';
import { AppSettings, LanguageId, UserProgressState } from '../types';
import { playCorrectSound, playWrongSound } from '../utils/sound';
import { CatCabinScene } from './CatCabinScene';
import { CatLogo } from './CatLogo';
import { PWAInstallButton } from './PWAInstallButton';

interface ProfileViewProps {
  state: UserProgressState;
  onUpdateName: (name: string) => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onSelectLanguage: (id: LanguageId) => void;
  onImportProgress: (rawJson: string) => boolean;
  onResetProgress: () => void;
  onClaimStreakMilestone: (days: number) => void;
  onPetCat: () => void;
}

const DAY_LABELS = ['Nd', 'Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'Sb'];

export function ProfileView({
  state,
  onUpdateName,
  onUpdateSettings,
  onSelectLanguage,
  onImportProgress,
  onResetProgress,
  onClaimStreakMilestone,
  onPetCat,
}: ProfileViewProps) {
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(state.profileName);
  const [confirmReset, setConfirmReset] = useState(false);
  const [transferNotice, setTransferNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    try {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'kotkod-postepy.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setTransferNotice({ ok: true, text: 'Pobrano plik z postępami. Wyślij go na drugie urządzenie i wczytaj.' });
    } catch {
      setTransferNotice({ ok: false, text: 'Nie udało się wyeksportować pliku.' });
    }
  };

  const handleImportFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const ok = onImportProgress(content);
      setTransferNotice(
        ok
          ? { ok: true, text: 'Postępy zostały wczytane!' }
          : { ok: false, text: 'Nieprawidłowy plik kopii zapasowej KotKod.' }
      );
    };
    reader.onerror = () => {
      setTransferNotice({ ok: false, text: 'Nie udało się odczytać pliku.' });
    };
    reader.readAsText(file);
  };

  const activeTitle = USER_TITLES.find((t) => t.id === state.activeTitleId)?.label ?? 'Koci Junior';
  const league = LEAGUE_TIERS[state.leagueIndex] ?? LEAGUE_TIERS[0];

  const last7Days = useMemo(() => {
    const days: { key: string; label: string; xp: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      days.push({
        key,
        label: DAY_LABELS[d.getDay()],
        xp: state.dailyHistory[key] ?? 0,
      });
    }
    return days;
  }, [state.dailyHistory]);

  const last30Days = useMemo(() => {
    const days: { key: string; dayNum: number; xp: number; isToday: boolean }[] = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      days.push({
        key,
        dayNum: d.getDate(),
        xp: state.dailyHistory[key] ?? 0,
        isToday: i === 0,
      });
    }
    return days;
  }, [state.dailyHistory]);

  const maxDayXp = Math.max(state.settings.dailyGoalXp, ...last7Days.map((d) => d.xp), 20);

  return (
    <div className="max-w-[760px] mx-auto px-4 sm:px-6 pt-6 pb-28 md:pb-16 space-y-8">
      {/* Profile Hero */}
      <section className="rounded-2xl border border-[#d4d8df] dark:border-[#262b38] bg-[#f7f8fa] dark:bg-[#151820] p-6 flex flex-col sm:flex-row sm:items-center gap-5">
        <CatLogo size={88} className="shadow-lg" />
        <div className="flex-1 min-w-0">
          {editingName ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onUpdateName(nameDraft);
                setEditingName(false);
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                maxLength={24}
                autoFocus
                className="flex-1 min-w-0 rounded-xl border border-[#b4bccb] dark:border-[#3c4252] bg-white dark:bg-[#1e222d] px-3 py-2 text-base font-bold text-[#181b22] dark:text-[#f2f4f8] focus:outline-none"
              />
              <button
                type="submit"
                className="p-2 rounded-xl bg-[#272b36] text-white dark:bg-[#d7dbe4] dark:text-[#111318] cursor-pointer"
                aria-label="Zapisz nazwę"
              >
                <Check className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#181b22] dark:text-[#f2f4f8] truncate">
                {state.profileName}
              </h1>
              <button
                type="button"
                onClick={() => {
                  setNameDraft(state.profileName);
                  setEditingName(true);
                }}
                className="p-1.5 rounded-lg text-[#666d7c] hover:bg-[#e3e7ef] dark:hover:bg-[#232734] cursor-pointer"
                aria-label="Edytuj nazwę"
              >
                <Pencil className="w-4 h-4" />
              </button>
            </div>
          )}
          <p className="text-sm text-[#616876] dark:text-[#969dac] mt-1">
            {activeTitle} · {league.name}
          </p>
        </div>
      </section>

      {/* Cozy Cabin Cat Portrait */}
      <section>
        <CatCabinScene
          outfit={state.equippedOutfit}
          catMood={state.catMood}
          soundEnabled={state.settings.soundEnabled}
          animationsEnabled={state.settings.animationsEnabled}
          onPet={onPetCat}
          compact
        />
      </section>

      {/* Core Stats */}
      <section className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-[#d4d8df] dark:border-[#262b38] bg-[#f7f8fa] dark:bg-[#151820] p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#666d7c] dark:text-[#8f96a6]">
            <Flame className="w-4 h-4 text-[#f59e0b]" />
            Seria
          </div>
          <div className="mt-1.5 font-mono text-2xl font-extrabold tabular-nums text-[#181b22] dark:text-[#f2f4f8]">
            {state.streak}
          </div>
        </div>
        <div className="rounded-2xl border border-[#d4d8df] dark:border-[#262b38] bg-[#f7f8fa] dark:bg-[#151820] p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#666d7c] dark:text-[#8f96a6]">
            <Zap className="w-4 h-4 text-[#9fb3c8]" />
            Łączne XP
          </div>
          <div className="mt-1.5 font-mono text-2xl font-extrabold tabular-nums text-[#181b22] dark:text-[#f2f4f8]">
            {state.totalXp}
          </div>
        </div>
        <div className="rounded-2xl border border-[#d4d8df] dark:border-[#262b38] bg-[#f7f8fa] dark:bg-[#151820] p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#666d7c] dark:text-[#8f96a6]">
            <Trophy className="w-4 h-4 text-[#a3a8b5]" />
            Bez błędów
          </div>
          <div className="mt-1.5 font-mono text-2xl font-extrabold tabular-nums text-[#181b22] dark:text-[#f2f4f8]">
            {state.perfectLessonsTotal}
          </div>
        </div>
      </section>

      {/* 7-Day XP Chart */}
      <section className="rounded-2xl border border-[#d4d8df] dark:border-[#262b38] bg-[#f7f8fa] dark:bg-[#151820] p-6">
        <div className="flex items-center justify-between gap-2 mb-5">
          <h2 className="font-display text-lg font-bold text-[#181b22] dark:text-[#f2f4f8]">
            Aktywność (ostatnie 7 dni)
          </h2>
          <span className="text-xs font-mono tabular-nums text-[#666d7c] dark:text-[#8f96a6]">
            Cel: {state.settings.dailyGoalXp} XP
          </span>
        </div>

        <div className="grid grid-cols-7 gap-2 sm:gap-3 items-end h-36">
          {last7Days.map((day) => {
            const heightPct = day.xp > 0 ? Math.max(10, Math.round((day.xp / maxDayXp) * 100)) : 4;
            return (
              <div key={day.key} className="flex flex-col items-center gap-2 h-full justify-end">
                <span className="text-[11px] font-mono tabular-nums text-[#666d7c] dark:text-[#8f96a6]">
                  {day.xp}
                </span>
                <div className="w-full max-w-[38px] flex-1 flex items-end">
                  <div
                    className={`w-full rounded-t-lg transition-all duration-300 ${
                      day.xp >= state.settings.dailyGoalXp
                        ? 'bg-[#2e3340] dark:bg-[#d7dbe4]'
                        : day.xp > 0
                        ? 'bg-[#7b8294] dark:bg-[#6e7688]'
                        : 'bg-[#dde1e8] dark:bg-[#232732]'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <span className="text-xs font-semibold text-[#5a6170] dark:text-[#969dac]">
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 30-Day Streak Calendar & Rewards (7, 14, 30 days) */}
      <section className="rounded-2xl border border-[#d4d8df] dark:border-[#262b38] bg-[#f7f8fa] dark:bg-[#151820] p-6 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-[#181b22] dark:text-[#f2f4f8] flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#616876] dark:text-[#9aa1b2]" />
            Kalendarz serii (30 dni)
          </h2>
          <span className="text-xs font-mono font-bold tabular-nums text-[#616876] dark:text-[#969dac]">
            Rekord: {state.longestStreak} dni
          </span>
        </div>

        <div className="grid grid-cols-10 gap-1.5 sm:gap-2">
          {last30Days.map((day) => {
            const active = day.xp > 0;
            const goalMet = day.xp >= state.settings.dailyGoalXp;
            return (
              <div
                key={day.key}
                title={`${day.key}: ${day.xp} XP`}
                className={`aspect-square rounded-lg flex items-center justify-center font-mono text-[11px] font-bold tabular-nums border ${
                  goalMet
                    ? 'bg-[#f59e0b] border-[#d97706] text-[#14161c]'
                    : active
                    ? 'bg-[#f59e0b]/30 border-[#f59e0b]/50 text-[#92400e] dark:text-[#fbbf24]'
                    : 'bg-[#e6e9f0] border-[#d5dae3] text-[#888f9e] dark:bg-[#1f232e] dark:border-[#292e3b] dark:text-[#5c6374]'
                } ${day.isToday ? 'ring-2 ring-[#2b303c] dark:ring-[#eef0f4]' : ''}`}
              >
                {day.dayNum}
              </div>
            );
          })}
        </div>

        <div className="pt-4 border-t border-[#e1e4eb] dark:border-[#232732] space-y-2.5">
          <div className="text-xs font-bold text-[#616876] dark:text-[#969dac]">
            Nagrody za passę
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {STREAK_MILESTONES.map((m) => {
              const reached = state.longestStreak >= m.days;
              const claimed = state.claimedStreakMilestones.includes(m.days);
              return (
                <div
                  key={m.days}
                  className="rounded-xl border border-[#d0d5df] dark:border-[#2a2f3d] bg-white dark:bg-[#1a1e28] p-3.5 flex flex-col justify-between gap-2.5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-extrabold text-[#181b22] dark:text-[#f2f4f8]">
                        {m.days} dni
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-[#5b6270] dark:text-[#9fb3c8]">
                        <Fish className="w-3.5 h-3.5" />
                        +{m.rewardFish}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#6a7180] dark:text-[#8f96a6] mt-0.5">
                      {m.label}
                    </div>
                  </div>
                  {claimed ? (
                    <div className="inline-flex items-center gap-1 text-xs font-bold text-[#16a34a] dark:text-[#4ade80]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Odebrano
                    </div>
                  ) : reached ? (
                    <button
                      type="button"
                      onClick={() => onClaimStreakMilestone(m.days)}
                      className="btn-3d w-full py-1.5 rounded-lg bg-[#f59e0b] text-[#14161c] text-xs font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Award className="w-3.5 h-3.5" />
                      Odbierz
                    </button>
                  ) : (
                    <div className="text-[11px] font-mono text-[#7c8393]">
                      {Math.min(state.longestStreak, m.days)} / {m.days} dni
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Progress per Programming Language */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-[#181b22] dark:text-[#f2f4f8]">
          Postępy w językach programowania
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {COURSE_LIST.map((course) => {
            const stats = getLanguageCompletionStats(course.id, state.completedLessons);
            const active = course.id === state.activeLanguage;
            return (
              <button
                key={course.id}
                type="button"
                onClick={() => onSelectLanguage(course.id)}
                className={`text-left rounded-2xl border p-4 transition-colors cursor-pointer ${
                  active
                    ? 'border-[#969dac] bg-white dark:border-[#4e5568] dark:bg-[#1c202a]'
                    : 'border-[#d4d8df] bg-[#f7f8fa] hover:bg-white dark:border-[#242834] dark:bg-[#151820] dark:hover:bg-[#1b1f29]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#252a36] text-[#f2f4f8] dark:bg-[#cfd4df] dark:text-[#111318] font-mono text-[11px] font-bold">
                      {course.shortCode}
                    </span>
                    <span className="font-bold text-sm text-[#181b22] dark:text-[#f2f4f8]">
                      {course.name}
                    </span>
                  </div>
                  <span className="font-mono text-xs font-bold tabular-nums text-[#616876] dark:text-[#969dac]">
                    {state.languageXp[course.id] ?? 0} XP
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <div className="h-2 flex-1 rounded-full bg-[#dce0e8] dark:bg-[#262b38] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#4b5160] dark:bg-[#cfd4df]"
                      style={{ width: `${stats.percent}%` }}
                    />
                  </div>
                  <span className="font-mono text-[11px] tabular-nums text-[#666d7c] dark:text-[#8f96a6]">
                    {stats.done}/{stats.total}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Settings */}
      <section className="rounded-2xl border border-[#d4d8df] dark:border-[#262b38] bg-[#f7f8fa] dark:bg-[#151820] p-6 space-y-5">
        <h2 className="font-display text-lg font-bold text-[#181b22] dark:text-[#f2f4f8]">
          Ustawienia
        </h2>

        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#e1e4eb] dark:border-[#232732]">
          <div>
            <div className="text-sm font-bold text-[#181b22] dark:text-[#eef0f4]">Instalacja na urządzeniu</div>
            <div className="text-xs text-[#666d7c] dark:text-[#8f96a6]">
              Dodaj KotKoda jako aplikację na telefon lub komputer (działa też offline).
            </div>
          </div>
          <PWAInstallButton />
        </div>

        {/* Cross-device progress transfer */}
        <div className="flex flex-col gap-3 pb-4 border-b border-[#e1e4eb] dark:border-[#232732]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-bold text-[#181b22] dark:text-[#eef0f4]">
                Przenieś postępy (telefon ↔ komputer)
              </div>
              <div className="text-xs text-[#666d7c] dark:text-[#8f96a6]">
                Zapisz kopię zapasową i wczytaj ją na drugim urządzeniu.
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#c3c9d4] dark:border-[#343a49] text-xs font-bold text-[#181b22] dark:text-[#eef0f4] hover:bg-[#e8ebf0] dark:hover:bg-[#232732] cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                Eksportuj
              </button>
              <button
                type="button"
                onClick={() => importInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#c3c9d4] dark:border-[#343a49] text-xs font-bold text-[#181b22] dark:text-[#eef0f4] hover:bg-[#e8ebf0] dark:hover:bg-[#232732] cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                Importuj
              </button>
              <input
                ref={importInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => {
                  handleImportFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </div>
          </div>
          {transferNotice && (
            <div
              className={`text-xs font-semibold ${
                transferNotice.ok ? 'text-[#16a34a] dark:text-[#4ade80]' : 'text-[#dc2626] dark:text-[#f87171]'
              }`}
            >
              {transferNotice.text}
            </div>
          )}
        </div>

        {/* Theme Switch */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {state.settings.theme === 'dark' ? (
              <Moon className="w-5 h-5 text-[#9ca3af]" />
            ) : (
              <Sun className="w-5 h-5 text-[#525866]" />
            )}
            <div>
              <div className="text-sm font-bold text-[#181b22] dark:text-[#eef0f4]">Motyw szary</div>
              <div className="text-xs text-[#666d7c] dark:text-[#8f96a6]">
                {state.settings.theme === 'dark' ? 'Ciemny grafit' : 'Jasny popiel'}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#e4e7ee] dark:bg-[#222632]">
            <button
              type="button"
              onClick={() => onUpdateSettings({ theme: 'dark' })}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                state.settings.theme === 'dark'
                  ? 'bg-[#363c4c] text-white'
                  : 'text-[#555c6b] hover:text-[#181b22]'
              }`}
            >
              Ciemny
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ theme: 'light' })}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                state.settings.theme === 'light'
                  ? 'bg-white text-[#181b22] shadow-sm'
                  : 'text-[#969dac] hover:text-white'
              }`}
            >
              Jasny
            </button>
          </div>
        </div>

        {/* Sound Toggle */}
        <div className="flex flex-col gap-3 pt-4 border-t border-[#e1e4eb] dark:border-[#232732]">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {state.settings.soundEnabled ? (
                <Volume2 className="w-5 h-5 text-[#525866] dark:text-[#b4bac8]" />
              ) : (
                <VolumeX className="w-5 h-5 text-[#888f9e]" />
              )}
              <div>
                <div className="text-sm font-bold text-[#181b22] dark:text-[#eef0f4]">Efekty dźwiękowe</div>
                <div className="text-xs text-[#666d7c] dark:text-[#8f96a6]">
                  Dźwięki przy kliknięciach, poprawnej i błędnej odpowiedzi
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onUpdateSettings({ soundEnabled: !state.settings.soundEnabled })}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                state.settings.soundEnabled
                  ? 'bg-[#272b36] text-white dark:bg-[#d7dbe4] dark:text-[#111318]'
                  : 'bg-[#e3e7ef] text-[#555c6b] dark:bg-[#232732] dark:text-[#969dac]'
              }`}
            >
              {state.settings.soundEnabled ? 'Włączone' : 'Wyłączone'}
            </button>
          </div>
          {state.settings.soundEnabled && (
            <div className="flex flex-wrap items-center gap-2 pl-8">
              <button
                type="button"
                onClick={() => playCorrectSound(true, 1)}
                className="px-3 py-1.5 rounded-lg border border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d] dark:border-[#24593d] dark:bg-[#11241b] dark:text-[#4ade80] text-xs font-bold cursor-pointer hover:opacity-90"
              >
                Test: poprawna
              </button>
              <button
                type="button"
                onClick={() => playWrongSound(true)}
                className="px-3 py-1.5 rounded-lg border border-[#fecaca] bg-[#fef2f2] text-[#b91c1c] dark:border-[#622b36] dark:bg-[#281519] dark:text-[#f87171] text-xs font-bold cursor-pointer hover:opacity-90"
              >
                Test: zła
              </button>
            </div>
          )}
        </div>

        {/* Daily Goal */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-[#e1e4eb] dark:border-[#232732]">
          <div>
            <div className="text-sm font-bold text-[#181b22] dark:text-[#eef0f4]">Dzienny cel XP</div>
            <div className="text-xs text-[#666d7c] dark:text-[#8f96a6]">
              Ile punktów XP chcesz zdobywać każdego dnia
            </div>
          </div>
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#e4e7ee] dark:bg-[#222632]">
            {([10, 20, 30, 50] as const).map((goal) => (
              <button
                key={goal}
                type="button"
                onClick={() => onUpdateSettings({ dailyGoalXp: goal })}
                className={`px-3 py-1.5 rounded-lg font-mono text-xs font-bold cursor-pointer ${
                  state.settings.dailyGoalXp === goal
                    ? 'bg-[#272b36] text-white dark:bg-[#d7dbe4] dark:text-[#111318]'
                    : 'text-[#555c6b] dark:text-[#969dac]'
                }`}
              >
                {goal}
              </button>
            ))}
          </div>
        </div>

        {/* Reset Progress */}
        <div className="pt-4 border-t border-[#e1e4eb] dark:border-[#232732]">
          {confirmReset ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-bold text-[#dc2626] dark:text-[#f87171]">
                Czy na pewno wyzerować wszystkie postępy?
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1.5 rounded-lg border border-[#c3c9d4] dark:border-[#343a49] text-xs font-bold text-[#181b22] dark:text-[#eef0f4] cursor-pointer"
                >
                  Anuluj
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#dc2626] text-white text-xs font-bold cursor-pointer"
                >
                  Resetuj wszystko
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 text-xs font-bold text-[#dc2626] dark:text-[#f87171] hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Wyzeruj postępy lokalne
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
