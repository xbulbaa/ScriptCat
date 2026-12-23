import { BookOpen, Dumbbell, Shield, ShoppingBag, Target, User } from 'lucide-react';
import { NavTab } from '../types';
import { CatLogo } from './CatLogo';
import { PWAInstallButton } from './PWAInstallButton';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  mistakeCount: number;
  claimableQuestsCount: number;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: typeof BookOpen }[] = [
  { id: 'learn', label: 'Nauka', icon: BookOpen },
  { id: 'practice', label: 'Praktyka', icon: Dumbbell },
  { id: 'leaderboard', label: 'Ranking', icon: Shield },
  { id: 'quests', label: 'Misje', icon: Target },
  { id: 'shop', label: 'Sklep', icon: ShoppingBag },
  { id: 'profile', label: 'Profil', icon: User },
];

export function Sidebar({ activeTab, onSelectTab, mistakeCount, claimableQuestsCount }: SidebarProps) {
  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex flex-col w-[88px] lg:w-[244px] shrink-0 h-screen sticky top-0 border-r border-[#d4d8df] dark:border-[#21252f] bg-[#f7f8fa] dark:bg-[#12141a] px-3 lg:px-4 py-6">
        <button
          type="button"
          onClick={() => onSelectTab('learn')}
          className="flex items-center gap-3 px-2 lg:px-3 mb-8 text-left cursor-pointer group"
        >
          <CatLogo size={42} className="group-hover:scale-105 transition-transform" />
          <span className="hidden lg:inline font-display text-2xl font-extrabold tracking-tight text-[#1a1d24] dark:text-[#eef0f4] whitespace-nowrap">
            KotKod
          </span>
        </button>

        <nav className="flex flex-col gap-1.5 flex-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            const badge =
              id === 'practice' && mistakeCount > 0
                ? mistakeCount
                : id === 'quests' && claimableQuestsCount > 0
                ? claimableQuestsCount
                : null;

            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                className={`relative flex items-center justify-center lg:justify-start gap-3.5 px-3 py-3 rounded-xl border text-[15px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#e3e6ec] border-[#b7beca] text-[#14171d] dark:bg-[#232732] dark:border-[#4b5160] dark:text-[#f3f4f7]'
                    : 'bg-transparent border-transparent text-[#555c6a] hover:bg-[#ebedf2] dark:text-[#989fae] dark:hover:bg-[#1b1e26]'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" strokeWidth={active ? 2.4 : 2} />
                <span className="hidden lg:inline">{label}</span>
                {badge !== null && (
                  <span className="lg:ml-auto inline-flex min-w-[20px] h-5 items-center justify-center rounded-md bg-[#3c414d] text-[#f3f4f7] dark:bg-[#cfd4df] dark:text-[#111318] px-1.5 text-[11px] font-bold tabular-nums">
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:flex flex-col gap-2.5 px-1 pt-4 border-t border-[#dcdfe6] dark:border-[#21252f]">
          <PWAInstallButton compact />
          <div className="px-2 text-[11px] text-[#6e7482] dark:text-[#6f7584]">
            Postępy zapisywane lokalnie w przeglądarce
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Nav (strictly compact height) */}
      <nav
        aria-label="Nawigacja mobilna"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t border-[#d4d8df] dark:border-[#242833] bg-[#f7f8fa]/95 dark:bg-[#12141a]/95 backdrop-blur-md px-1 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))]"
      >
        {NAV_ITEMS.slice(0, 6).map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-label={label}
              className={`flex flex-col items-center justify-center gap-0.5 min-w-[48px] min-h-[44px] rounded-xl px-2 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#e3e6ec] text-[#14171d] dark:bg-[#252935] dark:text-[#f3f4f7]'
                  : 'text-[#646b79] dark:text-[#8d94a3]'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 2} />
              <span className="text-[10px] font-semibold leading-none whitespace-nowrap">{label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
