import { Award, CheckCircle2, Heart, Shield, Target } from 'lucide-react';
import { DAILY_QUESTS, LEAGUE_TIERS } from '../data/gamification';
import { NavTab, UserProgressState } from '../types';

interface RightRailProps {
  state: UserProgressState;
  onNavigateTab: (tab: NavTab) => void;
  onStartHeartRecovery: () => void;
  onClaimQuest: (questId: string) => void;
}

export function RightRail({
  state,
  onNavigateTab,
  onStartHeartRecovery,
  onClaimQuest,
}: RightRailProps) {
  const league = LEAGUE_TIERS[state.leagueIndex] ?? LEAGUE_TIERS[0];
  const dailyPercent = Math.min(
    100,
    Math.round((state.quests.xpEarnedToday / state.settings.dailyGoalXp) * 100)
  );

  return (
    <aside className="hidden xl:flex flex-col gap-5 w-[312px] shrink-0 py-6 pr-6">
      {/* Daily Goal Card */}
      <section className="rounded-2xl border border-[#d4d8df] dark:border-[#242834] bg-[#f7f8fa] dark:bg-[#151820] p-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-base font-bold text-[#181b22] dark:text-[#eef0f4]">
            Cel dnia
          </h3>
          <span className="text-xs font-mono font-semibold tabular-nums text-[#616876] dark:text-[#969dac]">
            {state.quests.xpEarnedToday} / {state.settings.dailyGoalXp} XP
          </span>
        </div>
        <div className="mt-3 h-2.5 rounded-full bg-[#dce0e8] dark:bg-[#252936] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#4b5160] dark:bg-[#cfd4df] transition-all duration-300"
            style={{ width: `${dailyPercent}%` }}
          />
        </div>
        <p className="mt-2.5 text-xs text-[#616876] dark:text-[#8f96a6]">
          {dailyPercent >= 100
            ? 'Cel osiągnięty! Kot jest z Ciebie dumny.'
            : `Brakuje ${Math.max(0, state.settings.dailyGoalXp - state.quests.xpEarnedToday)} XP do celu na dziś.`}
        </p>
      </section>

      {/* League Card */}
      <section className="rounded-2xl border border-[#d4d8df] dark:border-[#242834] bg-[#f7f8fa] dark:bg-[#151820] p-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 className="font-display text-base font-bold text-[#181b22] dark:text-[#eef0f4]">
            Twoja liga
          </h3>
          <button
            type="button"
            onClick={() => onNavigateTab('leaderboard')}
            className="text-xs font-bold text-[#4f5666] hover:text-[#181b22] dark:text-[#aeb4c2] dark:hover:text-white cursor-pointer whitespace-nowrap"
          >
            Zobacz ranking
          </button>
        </div>
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#e4e7ee] dark:bg-[#212530] flex items-center justify-center shrink-0">
            <Shield className="w-6 h-6 text-[#464c5a] dark:text-[#cfd4df]" />
          </div>
          <div className="min-w-0">
            <div className="font-bold text-sm text-[#181b22] dark:text-[#eef0f4]">
              {league.name}
            </div>
            <div className="text-xs font-mono tabular-nums text-[#636a78] dark:text-[#969dac] mt-0.5">
              {state.weeklyXp} XP w tym tygodniu
            </div>
          </div>
        </div>
      </section>

      {/* Daily Quests Card */}
      <section className="rounded-2xl border border-[#d4d8df] dark:border-[#242834] bg-[#f7f8fa] dark:bg-[#151820] p-5">
        <div className="flex items-center justify-between gap-2 mb-4">
          <h3 className="font-display text-base font-bold text-[#181b22] dark:text-[#eef0f4] flex items-center gap-2">
            <Target className="w-4 h-4 text-[#5e6575] dark:text-[#9ea5b5]" />
            Dzienne misje
          </h3>
          <button
            type="button"
            onClick={() => onNavigateTab('quests')}
            className="text-xs font-bold text-[#4f5666] hover:text-[#181b22] dark:text-[#aeb4c2] dark:hover:text-white cursor-pointer whitespace-nowrap"
          >
            Wszystkie
          </button>
        </div>

        <div className="flex flex-col gap-4">
          {DAILY_QUESTS.map((q) => {
            const value = state.quests[q.metric];
            const done = value >= q.goal;
            const claimed = state.quests.claimedIds.includes(q.id);
            const pct = Math.min(100, Math.round((value / q.goal) * 100));

            return (
              <div key={q.id} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#1e222b] dark:text-[#e6e9ef] truncate">
                    {q.title}
                  </span>
                  <span className="text-[11px] font-mono tabular-nums text-[#6a7180] dark:text-[#8f96a6] shrink-0">
                    {Math.min(value, q.goal)}/{q.goal}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#dce0e8] dark:bg-[#252936] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      done ? 'bg-[#22c55e] dark:bg-[#4ade80]' : 'bg-[#5d6475] dark:bg-[#9aa1b2]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                {done && !claimed && (
                  <button
                    type="button"
                    onClick={() => onClaimQuest(q.id)}
                    className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-bold text-[#15803d] dark:text-[#4ade80] hover:underline cursor-pointer"
                  >
                    <Award className="w-3.5 h-3.5" />
                    Odbierz +{q.rewardFish} rybek
                  </button>
                )}
                {claimed && (
                  <div className="inline-flex items-center gap-1 text-[11px] text-[#666d7c] dark:text-[#7c8393]">
                    <CheckCircle2 className="w-3 h-3 text-[#4ade80]" />
                    Odebrano
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Heart Recovery / Mistake Review Shortcut */}
      {state.hearts < state.maxHearts && (
        <section className="rounded-2xl border border-[#d4d8df] dark:border-[#2e3342] bg-[#f7f8fa] dark:bg-[#171a22] p-5">
          <div className="flex items-center gap-3 mb-3">
            <Heart className="w-6 h-6 text-[#e11d48] fill-[#e11d48] dark:text-[#fb7185] dark:fill-[#fb7185] shrink-0" />
            <div>
              <div className="font-bold text-sm text-[#181b22] dark:text-[#eef0f4]">
                Brakuje Ci {state.maxHearts - state.hearts} serc
              </div>
              <div className="text-xs text-[#646b78] dark:text-[#969dac]">
                Krótka powtórka odnowi +1 serce.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onStartHeartRecovery}
            className="btn-3d w-full py-2.5 rounded-xl bg-[#272b36] text-white border-b-[3px] border-[#111318] dark:bg-[#d5d9e2] dark:text-[#111318] dark:border-[#8e94a3] text-sm font-bold cursor-pointer"
          >
            Odzyskaj serce
          </button>
        </section>
      )}
    </aside>
  );
}
