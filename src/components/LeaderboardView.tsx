import { useMemo } from 'react';
import { ArrowUp, Shield } from 'lucide-react';
import { COURSES } from '../data/curriculum';
import { BASE_LEAGUE_CODERS, LEAGUE_TIERS, USER_TITLES } from '../data/gamification';
import { LeagueCoder, UserProgressState } from '../types';
import { CatLogo } from './CatLogo';

interface LeaderboardViewProps {
  state: UserProgressState;
}

const COAT_CLASSES: Record<LeagueCoder['coatTone'], string> = {
  silver: 'bg-[#bfc5d1] text-[#181b22]',
  slate: 'bg-[#6e7482] text-[#f4f6f9]',
  charcoal: 'bg-[#2c313d] text-[#eef0f4]',
  ash: 'bg-[#949aa8] text-[#181b22]',
  graphite: 'bg-[#4d5361] text-[#f2f4f8]',
};

export function LeaderboardView({ state }: LeaderboardViewProps) {
  const tier = LEAGUE_TIERS[state.leagueIndex] ?? LEAGUE_TIERS[0];
  const activeTitle = USER_TITLES.find((t) => t.id === state.activeTitleId)?.label ?? 'Koci Junior';

  const rankings = useMemo(() => {
    const scale = 1 + state.leagueIndex * 0.65;
    const rivals: LeagueCoder[] = BASE_LEAGUE_CODERS.map((c) => ({
      ...c,
      xp: Math.round(c.xp * scale),
    }));
    const me: LeagueCoder = {
      id: 'user-me',
      name: state.profileName,
      title: activeTitle,
      xp: state.weeklyXp,
      favoriteLang: state.activeLanguage,
      isUser: true,
      coatTone: 'slate',
    };
    return [...rivals, me].sort((a, b) => b.xp - a.xp);
  }, [state.leagueIndex, state.profileName, activeTitle, state.weeklyXp, state.activeLanguage]);

  const userRank = rankings.findIndex((r) => r.isUser) + 1;

  return (
    <div className="max-w-[740px] mx-auto px-4 sm:px-6 pt-6 pb-28 md:pb-16 space-y-6">
      {/* League Tiers Header */}
      <div className="rounded-2xl border border-[#d4d8df] dark:border-[#262b38] bg-[#f7f8fa] dark:bg-[#151820] p-6">
        <div className="flex items-center justify-center gap-3 sm:gap-5 mb-5">
          {LEAGUE_TIERS.map((t, idx) => {
            const isCurrent = idx === state.leagueIndex;
            const unlocked = idx <= state.leagueIndex;
            return (
              <div
                key={t.id}
                className={`flex items-center justify-center rounded-2xl transition-all ${
                  isCurrent
                    ? 'w-14 h-14 bg-[#2b303c] text-[#f3f5f8] dark:bg-[#cfd4df] dark:text-[#111318] shadow-lg'
                    : unlocked
                    ? 'w-11 h-11 bg-[#dcdfe7] text-[#4e5564] dark:bg-[#252a36] dark:text-[#b2b8c6]'
                    : 'w-10 h-10 bg-[#eaedf2] text-[#a0a7b5] dark:bg-[#1b1f29] dark:text-[#4e5564]'
                }`}
                title={t.name}
              >
                <Shield className={isCurrent ? 'w-7 h-7' : 'w-5 h-5'} />
              </div>
            );
          })}
        </div>

        <div className="text-center">
          <h1 className="font-display text-2xl font-extrabold text-[#181b22] dark:text-[#f2f4f8]">
            {tier.name}
          </h1>
          <p className="text-sm text-[#616876] dark:text-[#969dac] mt-1">
            {tier.description}
          </p>
          <p className="mt-2 text-xs text-[#6f7686] dark:text-[#7c8393]">
            Twoja pozycja: <span className="font-mono font-bold tabular-nums text-[#181b22] dark:text-[#e5e8ef]">#{userRank}</span> · Liga lokalna (offline)
          </p>
        </div>
      </div>

      {/* Rankings Table */}
      <div className="rounded-2xl border border-[#d4d8df] dark:border-[#262b38] bg-[#f7f8fa] dark:bg-[#151820] overflow-hidden">
        {rankings.map((coder, idx) => {
          const rank = idx + 1;
          const isPromoZone = tier.minPromoRank > 0 && rank <= tier.minPromoRank;

          return (
            <div key={coder.id}>
              {tier.minPromoRank > 0 && rank === tier.minPromoRank + 1 && (
                <div className="flex items-center justify-center gap-2 py-2 bg-[#eceff4] dark:bg-[#1a1e28] text-[11px] font-bold text-[#525969] dark:text-[#8f96a6] border-y border-[#d8dde6] dark:border-[#262b37]">
                  <ArrowUp className="w-3.5 h-3.5 text-[#22c55e] dark:text-[#4ade80]" />
                  Strefa awansu powyżej tej linii
                </div>
              )}
              <div
                className={`flex items-center gap-3.5 px-4 sm:px-5 py-3.5 border-b last:border-b-0 border-[#e1e4eb] dark:border-[#222632] ${
                  coder.isUser
                    ? 'bg-[#e3e7ef] dark:bg-[#232734]'
                    : 'hover:bg-[#eff1f5] dark:hover:bg-[#1a1e27]'
                }`}
              >
                <span
                  className={`w-7 font-mono text-sm font-extrabold tabular-nums text-center shrink-0 ${
                    isPromoZone
                      ? 'text-[#16a34a] dark:text-[#4ade80]'
                      : 'text-[#666d7c] dark:text-[#8e95a5]'
                  }`}
                >
                  {rank}
                </span>

                {coder.isUser ? (
                  <CatLogo size={40} />
                ) : (
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-display text-sm font-extrabold shrink-0 ${COAT_CLASSES[coder.coatTone]}`}
                  >
                    {coder.name.slice(0, 2).toUpperCase()}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[#181b22] dark:text-[#f2f4f8] truncate">
                      {coder.name}
                      {coder.isUser && <span className="text-xs font-normal text-[#5e6575] dark:text-[#9ea5b5]"> (Ty)</span>}
                    </span>
                  </div>
                  <div className="text-xs text-[#666d7c] dark:text-[#8e95a6] truncate">
                    {coder.title} · {COURSES[coder.favoriteLang].name}
                  </div>
                </div>

                <span className="font-mono text-sm font-extrabold tabular-nums text-[#232732] dark:text-[#e5e8ef] shrink-0">
                  {coder.xp} XP
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
