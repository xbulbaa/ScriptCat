import { Award, CheckCircle2, Fish, Target, Trophy } from 'lucide-react';
import { ACHIEVEMENTS, DAILY_QUESTS } from '../data/gamification';
import { UserProgressState } from '../types';

interface QuestsViewProps {
  state: UserProgressState;
  onClaimQuest: (questId: string) => void;
}

export function QuestsView({ state, onClaimQuest }: QuestsViewProps) {
  const completedCount = Object.values(state.completedLessons).filter((v) => v > 0).length;
  const languagesStarted = Object.values(state.languageXp).filter((xp) => xp > 0).length;
  const legendaryCount = Object.values(state.legendaryLessons).filter(Boolean).length;

  const achMetrics = {
    completedCount,
    longestStreak: state.longestStreak,
    languagesStarted,
    totalXp: state.totalXp,
    perfectLessonsTotal: state.perfectLessonsTotal,
    totalCorrectAnswers: state.totalCorrectAnswers,
    bestBlitzScore: state.bestBlitzScore,
    legendaryCount,
  };

  return (
    <div className="max-w-[760px] mx-auto px-4 sm:px-6 pt-6 pb-28 md:pb-16 space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#181b22] dark:text-[#f2f4f8]">
          Misje i osiągnięcia
        </h1>
        <p className="text-sm text-[#616876] dark:text-[#969dac] mt-1">
          Realizuj dzienne cele, aby zdobywać dodatkowe rybki do sklepu.
        </p>
      </div>

      {/* Daily Quests */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-[#181b22] dark:text-[#f2f4f8] flex items-center gap-2">
          <Target className="w-5 h-5 text-[#616876] dark:text-[#9aa1b2]" />
          Dzienne misje
        </h2>

        <div className="flex flex-col gap-3">
          {DAILY_QUESTS.map((quest) => {
            const val = state.quests[quest.metric];
            const done = val >= quest.goal;
            const claimed = state.quests.claimedIds.includes(quest.id);
            const pct = Math.min(100, Math.round((val / quest.goal) * 100));

            return (
              <div
                key={quest.id}
                className="rounded-2xl border border-[#d4d8df] dark:border-[#262b38] bg-[#f7f8fa] dark:bg-[#151820] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-[#181b22] dark:text-[#f2f4f8]">
                      {quest.title}
                    </h3>
                    <span className="font-mono text-xs font-bold tabular-nums text-[#616876] dark:text-[#969dac] shrink-0">
                      {Math.min(val, quest.goal)} / {quest.goal}
                    </span>
                  </div>
                  <p className="text-xs text-[#666d7c] dark:text-[#8f96a6] mt-0.5">
                    {quest.description}
                  </p>
                  <div className="mt-3 h-2.5 rounded-full bg-[#dce0e8] dark:bg-[#252936] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        done ? 'bg-[#22c55e] dark:bg-[#4ade80]' : 'bg-[#5a6172] dark:bg-[#adb4c4]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="shrink-0">
                  {claimed ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#16a34a] dark:text-[#4ade80] px-3 py-2">
                      <CheckCircle2 className="w-4 h-4" />
                      Odebrano
                    </span>
                  ) : done ? (
                    <button
                      type="button"
                      onClick={() => onClaimQuest(quest.id)}
                      className="btn-3d inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#272b36] text-white border-b-[3px] border-[#111318] dark:bg-[#d7dbe4] dark:text-[#111318] dark:border-[#8e94a4] text-xs font-extrabold cursor-pointer whitespace-nowrap"
                    >
                      <Award className="w-4 h-4" />
                      Odbierz +{quest.rewardFish}
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#666d7c] dark:text-[#969dac] px-3 py-2">
                      <Fish className="w-4 h-4" />
                      +{quest.rewardFish}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Achievements */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-[#181b22] dark:text-[#f2f4f8] flex items-center gap-2">
          <Trophy className="w-5 h-5 text-[#616876] dark:text-[#9aa1b2]" />
          Osiągnięcia
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {ACHIEVEMENTS.map((ach) => {
            const current = ach.getValue(achMetrics);
            const unlocked = current >= ach.goal;
            const pct = Math.min(100, Math.round((current / ach.goal) * 100));

            return (
              <div
                key={ach.id}
                className={`rounded-2xl border p-4 space-y-2.5 ${
                  unlocked
                    ? 'border-[#b4bccb] bg-white dark:border-[#4b5163] dark:bg-[#1b1f29]'
                    : 'border-[#d4d8df] bg-[#f7f8fa] dark:border-[#242834] dark:bg-[#14171f]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#181b22] dark:text-[#f2f4f8]">
                      {ach.title}
                    </h3>
                    <p className="text-xs text-[#646b79] dark:text-[#8f96a6] mt-0.5">
                      {ach.description}
                    </p>
                  </div>
                  {unlocked && <CheckCircle2 className="w-5 h-5 text-[#22c55e] dark:text-[#4ade80] shrink-0" />}
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-2 flex-1 rounded-full bg-[#dce0e8] dark:bg-[#252936] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        unlocked ? 'bg-[#22c55e] dark:bg-[#4ade80]' : 'bg-[#687082] dark:bg-[#8e95a6]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="font-mono text-[11px] tabular-nums text-[#676e7d] dark:text-[#8f96a6] shrink-0">
                    {Math.min(current, ach.goal)}/{ach.goal}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
