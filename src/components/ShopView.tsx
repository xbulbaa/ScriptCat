import { useState } from 'react';
import { Check, Eye, Fish, Heart, Shield, X, Zap } from 'lucide-react';
import {
  CAT_ACCESSORIES,
  CATEGORY_LABELS,
  CATEGORY_PLURAL_LABELS,
  getAccessoryById,
} from '../data/accessories';
import { CAT_SNACKS, SHOP_COSTS, USER_TITLES } from '../data/gamification';
import { CatAccessoryCategory, EquippedCatOutfit, UserProgressState } from '../types';
import { CatCabinScene } from './CatCabinScene';
import { DecoratedCat } from './DecoratedCat';

interface ShopViewProps {
  state: UserProgressState;
  isXpBoostActive: boolean;
  xpBoostRemainingSec: number;
  onBuyRefillHearts: () => boolean;
  onBuyStreakFreeze: () => boolean;
  onBuyXpBoost: () => boolean;
  onBuyOrEquipTitle: (titleId: string) => void;
  onBuyOrToggleAccessory: (accessoryId: string) => void;
  onUnequipCategory: (category: CatAccessoryCategory) => void;
  onFeedCat: (snackId: string) => boolean;
  onPetCat: () => void;
}

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function ShopView({
  state,
  isXpBoostActive,
  xpBoostRemainingSec,
  onBuyRefillHearts,
  onBuyStreakFreeze,
  onBuyXpBoost,
  onBuyOrEquipTitle,
  onBuyOrToggleAccessory,
  onUnequipCategory,
  onFeedCat,
  onPetCat,
}: ShopViewProps) {
  const [shopTab, setShopTab] = useState<'decor' | 'boosts'>('decor');
  const [categoryFilter, setCategoryFilter] = useState<'all' | CatAccessoryCategory>('all');
  const [previewItemId, setPreviewItemId] = useState<string | null>(null);
  const [feedPulse, setFeedPulse] = useState(0);

  const previewItem = getAccessoryById(previewItemId);
  const displayOutfit: EquippedCatOutfit = previewItem
    ? { ...state.equippedOutfit, [previewItem.category]: previewItem.id }
    : state.equippedOutfit;

  const filteredAccessories =
    categoryFilter === 'all'
      ? CAT_ACCESSORIES
      : CAT_ACCESSORIES.filter((a) => a.category === categoryFilter);

  return (
    <div className="max-w-[820px] mx-auto px-4 sm:px-6 pt-6 pb-28 md:pb-16 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#181b22] dark:text-[#f2f4f8]">
            Sklep i dekoracje kota
          </h1>
          <p className="text-sm text-[#616876] dark:text-[#969dac] mt-1">
            Ubierz swojego kotka w przytulnej chatce z choinką i kominkiem lub kup wspomagacze.
          </p>
        </div>

        <div className="flex items-center gap-2 px-4 py-2 rounded-xl border border-[#cfd4de] dark:border-[#2e3342] bg-[#f7f8fa] dark:bg-[#171a22] shrink-0">
          <Fish className="w-5 h-5 text-[#64748b] dark:text-[#9fb3c8]" />
          <span className="font-mono text-base font-extrabold tabular-nums text-[#181b22] dark:text-[#f2f4f8]">
            {state.fish}
          </span>
        </div>
      </div>

      {/* Main Shop Tabs */}
      <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#e3e7ef] dark:bg-[#1c202a] border border-[#cfd4de] dark:border-[#2a2f3d]">
        <button
          type="button"
          onClick={() => setShopTab('decor')}
          className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors whitespace-nowrap cursor-pointer ${
            shopTab === 'decor'
              ? 'bg-white text-[#181b22] shadow-sm dark:bg-[#2c3140] dark:text-[#f3f5f8]'
              : 'text-[#5b6270] hover:text-[#181b22] dark:text-[#969dac] dark:hover:text-white'
          }`}
        >
          Dekoracje kota
        </button>
        <button
          type="button"
          onClick={() => {
            setPreviewItemId(null);
            setShopTab('boosts');
          }}
          className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors whitespace-nowrap cursor-pointer ${
            shopTab === 'boosts'
              ? 'bg-white text-[#181b22] shadow-sm dark:bg-[#2c3140] dark:text-[#f3f5f8]'
              : 'text-[#5b6270] hover:text-[#181b22] dark:text-[#969dac] dark:hover:text-white'
          }`}
        >
          Wspomagacze i tytuły
        </button>
      </div>

      {shopTab === 'decor' ? (
        <div className="space-y-6">
          {/* Interactive Festive Cabin Dressing Stage */}
          <CatCabinScene
            outfit={displayOutfit}
            catMood={state.catMood}
            soundEnabled={state.settings.soundEnabled}
            animationsEnabled={state.settings.animationsEnabled}
            previewLabel={previewItem?.name ?? null}
            recentFeedPulse={feedPulse}
            onPet={onPetCat}
          />

          {/* Feed Cat with Fish */}
          <div className="rounded-2xl border border-[#d4d8df] dark:border-[#262b38] bg-[#f7f8fa] dark:bg-[#151820] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="text-sm font-bold text-[#181b22] dark:text-[#f2f4f8]">
                Nakarm kotka rybkami
              </div>
              <span className="text-xs font-mono font-bold tabular-nums text-[#616876] dark:text-[#969dac]">
                Humor: {state.catMood}%
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {CAT_SNACKS.map((snack) => {
                const canAfford = state.fish >= snack.cost;
                const full = state.catMood >= 100;
                return (
                  <button
                    key={snack.id}
                    type="button"
                    disabled={!canAfford || full}
                    onClick={() => {
                      const ok = onFeedCat(snack.id);
                      if (ok) {
                        setFeedPulse(Date.now());
                        window.setTimeout(() => setFeedPulse(0), 1000);
                      }
                    }}
                    className={`btn-3d rounded-xl border p-3 text-left transition-colors ${
                      canAfford && !full
                        ? 'border-[#c3c9d4] bg-white hover:bg-[#eef0f4] dark:border-[#363d4f] dark:bg-[#1d212c] dark:hover:bg-[#252a38] cursor-pointer'
                        : 'border-[#dce0e8] bg-[#eceff4] opacity-60 dark:border-[#242834] dark:bg-[#14171f] cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#181b22] dark:text-[#f2f4f8]">
                        {snack.name}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-[#5b6270] dark:text-[#9fb3c8]">
                        <Fish className="w-3.5 h-3.5" />
                        {snack.cost}
                      </span>
                    </div>
                    <div className="text-[11px] font-semibold text-[#16a34a] dark:text-[#4ade80] mt-1">
                      +{snack.moodGain}% humoru
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Currently Equipped Slots */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            {(['hat', 'socks', 'coat'] as CatAccessoryCategory[]).map((cat) => {
              const equipped = getAccessoryById(state.equippedOutfit[cat]);
              return (
                <div
                  key={cat}
                  className="rounded-xl border border-[#d4d8df] dark:border-[#262b38] bg-[#f7f8fa] dark:bg-[#151820] px-3 py-2.5 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-[#6b7280] dark:text-[#8b92a1]">
                      {CATEGORY_LABELS[cat]}
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-[#181b22] dark:text-[#eef0f4] truncate">
                      {equipped ? equipped.name : 'Brak'}
                    </div>
                  </div>
                  {equipped && (
                    <button
                      type="button"
                      onClick={() => onUnequipCategory(cat)}
                      aria-label={`Zdejmij: ${equipped.name}`}
                      className="p-1 rounded-lg text-[#6f7686] hover:bg-[#e4e7ee] dark:hover:bg-[#232732] cursor-pointer shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#e6e9f0] dark:bg-[#1a1e28]">
              {(['all', 'hat', 'socks', 'coat'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                    categoryFilter === cat
                      ? 'bg-[#272b36] text-white dark:bg-[#d7dbe4] dark:text-[#111318]'
                      : 'text-[#5b6270] dark:text-[#969dac] hover:text-[#181b22] dark:hover:text-white'
                  }`}
                >
                  {cat === 'all' ? 'Wszystkie' : CATEGORY_PLURAL_LABELS[cat]}
                </button>
              ))}
            </div>

            {previewItem && (
              <button
                type="button"
                onClick={() => setPreviewItemId(null)}
                className="text-xs font-bold text-[#616876] dark:text-[#aeb4c2] hover:underline cursor-pointer"
              >
                Zakończ podgląd
              </button>
            )}
          </div>

          {/* Accessories Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAccessories.map((item) => {
              const owned = state.ownedAccessories.includes(item.id);
              const equipped = state.equippedOutfit[item.category] === item.id;
              const isPreviewing = previewItemId === item.id;
              const canAfford = state.fish >= item.cost;

              const thumbOutfit: EquippedCatOutfit = {
                hat: item.category === 'hat' ? item.id : null,
                socks: item.category === 'socks' ? item.id : null,
                coat: item.category === 'coat' ? item.id : null,
              };

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-colors ${
                    equipped
                      ? 'border-[#7c8496] bg-white dark:border-[#626a7f] dark:bg-[#1c202b]'
                      : isPreviewing
                      ? 'border-[#d97706] bg-white dark:border-[#f59e0b]/70 dark:bg-[#1c202b]'
                      : 'border-[#d4d8df] bg-[#f7f8fa] dark:border-[#262b38] dark:bg-[#151820]'
                  }`}
                >
                  <div>
                    {/* Mini Cat Thumbnail wearing this item */}
                    <div className="h-28 rounded-xl bg-[#eaedf2] dark:bg-[#11131a] border border-[#dce0e8] dark:border-[#222632] flex items-center justify-center mb-3 overflow-hidden">
                      <DecoratedCat outfit={thumbOutfit} size={102} mood="idle" />
                    </div>

                    <div className="text-[11px] font-semibold text-[#6a7180] dark:text-[#8b92a1]">
                      {CATEGORY_LABELS[item.category]}
                    </div>
                    <h3 className="font-display text-base font-bold text-[#181b22] dark:text-[#f2f4f8] leading-snug mt-0.5">
                      {item.name}
                    </h3>
                    <p className="text-xs text-[#616876] dark:text-[#969dac] mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    {!owned && (
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewItemId((curr) => (curr === item.id ? null : item.id))
                        }
                        title="Przymierz na kotku w chatce"
                        className={`p-2 rounded-xl border transition-colors cursor-pointer shrink-0 ${
                          isPreviewing
                            ? 'border-[#f59e0b] bg-[#f59e0b]/15 text-[#d97706] dark:text-[#fbbf24]'
                            : 'border-[#c6ccd6] dark:border-[#343a49] text-[#555c6b] dark:text-[#a2a8b8] hover:bg-[#eaedf2] dark:hover:bg-[#222631]'
                        }`}
                        aria-label={`Przymierz ${item.name}`}
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={!owned && !canAfford}
                      onClick={() => {
                        onBuyOrToggleAccessory(item.id);
                        if (previewItemId === item.id) setPreviewItemId(null);
                      }}
                      className={`btn-3d flex-1 py-2 px-3 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                        equipped
                          ? 'bg-[#e3e7ef] text-[#232732] border border-[#b4bccb] dark:bg-[#2a3040] dark:text-[#4ade80] dark:border-[#4b5367] cursor-pointer'
                          : owned
                          ? 'border border-[#b8bfcc] text-[#181b22] hover:bg-[#eef0f4] dark:border-[#434a5c] dark:text-[#eef0f4] dark:hover:bg-[#232734] cursor-pointer'
                          : canAfford
                          ? 'bg-[#272b36] text-white border-b-[3px] border-[#111318] dark:bg-[#d7dbe4] dark:text-[#111318] dark:border-[#8e94a4] cursor-pointer'
                          : 'bg-[#dde1e8] text-[#8d94a3] dark:bg-[#20242f] dark:text-[#5c6374] cursor-not-allowed'
                      }`}
                    >
                      {equipped ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          Założone
                        </>
                      ) : owned ? (
                        'Załóż'
                      ) : (
                        <>
                          <Fish className="w-3.5 h-3.5" />
                          Kup ({item.cost})
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Power-ups */}
          <section className="space-y-3">
            <h2 className="font-display text-lg font-bold text-[#181b22] dark:text-[#f2f4f8]">
              Wspomagacze
            </h2>

            <div className="flex flex-col gap-3">
              {/* Refill Hearts */}
              <div className="rounded-2xl border border-[#d4d8df] dark:border-[#262b38] bg-[#f7f8fa] dark:bg-[#151820] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#e6e9f0] dark:bg-[#222632] flex items-center justify-center shrink-0">
                    <Heart className="w-6 h-6 text-[#e11d48] fill-[#e11d48] dark:text-[#fb7185] dark:fill-[#fb7185]" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold text-[#181b22] dark:text-[#f2f4f8]">
                      Uzupełnienie serc
                    </h3>
                    <p className="text-sm text-[#616876] dark:text-[#969dac] mt-0.5">
                      Natychmiast przywraca komplet {state.maxHearts} serc. Obecnie masz {state.hearts}/{state.maxHearts}.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={state.hearts >= state.maxHearts || state.fish < SHOP_COSTS.refillHearts}
                  onClick={onBuyRefillHearts}
                  className={`btn-3d inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-extrabold border-b-[3px] whitespace-nowrap shrink-0 ${
                    state.hearts < state.maxHearts && state.fish >= SHOP_COSTS.refillHearts
                      ? 'bg-[#272b36] text-white border-[#111318] dark:bg-[#d7dbe4] dark:text-[#111318] dark:border-[#8e94a4] cursor-pointer'
                      : 'bg-[#dde1e8] text-[#8d94a3] border-[#cfd4de] dark:bg-[#20242f] dark:text-[#5c6374] dark:border-[#181b23] cursor-not-allowed'
                  }`}
                >
                  {state.hearts >= state.maxHearts ? (
                    'Pełne'
                  ) : (
                    <>
                      <Fish className="w-4 h-4" />
                      {SHOP_COSTS.refillHearts}
                    </>
                  )}
                </button>
              </div>

              {/* Streak Freeze */}
              <div className="rounded-2xl border border-[#d4d8df] dark:border-[#262b38] bg-[#f7f8fa] dark:bg-[#151820] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#e6e9f0] dark:bg-[#222632] flex items-center justify-center shrink-0">
                    <Shield className="w-6 h-6 text-[#64748b] dark:text-[#93c5fd]" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold text-[#181b22] dark:text-[#f2f4f8]">
                      Zamrożenie serii ({state.streakFreezes} / 2)
                    </h3>
                    <p className="text-sm text-[#616876] dark:text-[#969dac] mt-0.5">
                      Chroni Twoją serię dni, jeśli przegapisz jeden dzień nauki.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={state.streakFreezes >= 2 || state.fish < SHOP_COSTS.streakFreeze}
                  onClick={onBuyStreakFreeze}
                  className={`btn-3d inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-extrabold border-b-[3px] whitespace-nowrap shrink-0 ${
                    state.streakFreezes < 2 && state.fish >= SHOP_COSTS.streakFreeze
                      ? 'bg-[#272b36] text-white border-[#111318] dark:bg-[#d7dbe4] dark:text-[#111318] dark:border-[#8e94a4] cursor-pointer'
                      : 'bg-[#dde1e8] text-[#8d94a3] border-[#cfd4de] dark:bg-[#20242f] dark:text-[#5c6374] dark:border-[#181b23] cursor-not-allowed'
                  }`}
                >
                  {state.streakFreezes >= 2 ? (
                    'Wyposażono'
                  ) : (
                    <>
                      <Fish className="w-4 h-4" />
                      {SHOP_COSTS.streakFreeze}
                    </>
                  )}
                </button>
              </div>

              {/* XP Boost */}
              <div className="rounded-2xl border border-[#d4d8df] dark:border-[#262b38] bg-[#f7f8fa] dark:bg-[#151820] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#e6e9f0] dark:bg-[#222632] flex items-center justify-center shrink-0">
                    <Zap className="w-6 h-6 text-[#f59e0b] fill-[#f59e0b]/25" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold text-[#181b22] dark:text-[#f2f4f8]">
                      Podwójne XP (15 minut)
                    </h3>
                    <p className="text-sm text-[#616876] dark:text-[#969dac] mt-0.5">
                      {isXpBoostActive
                        ? `Aktywne! Pozostało ${formatTimer(xpBoostRemainingSec)}.`
                        : 'Wszystkie zdobyte XP przez 15 minut będą liczone podwójnie.'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={state.fish < SHOP_COSTS.xpBoost}
                  onClick={onBuyXpBoost}
                  className={`btn-3d inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-extrabold border-b-[3px] whitespace-nowrap shrink-0 ${
                    state.fish >= SHOP_COSTS.xpBoost
                      ? 'bg-[#272b36] text-white border-[#111318] dark:bg-[#d7dbe4] dark:text-[#111318] dark:border-[#8e94a4] cursor-pointer'
                      : 'bg-[#dde1e8] text-[#8d94a3] border-[#cfd4de] dark:bg-[#20242f] dark:text-[#5c6374] dark:border-[#181b23] cursor-not-allowed'
                  }`}
                >
                  <Fish className="w-4 h-4" />
                  {SHOP_COSTS.xpBoost}
                </button>
              </div>
            </div>
          </section>

          {/* Cosmetic Titles */}
          <section className="space-y-3">
            <h2 className="font-display text-lg font-bold text-[#181b22] dark:text-[#f2f4f8]">
              Tytuły kota w rankingu
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {USER_TITLES.map((item) => {
                const owned = state.ownedTitleIds.includes(item.id);
                const active = state.activeTitleId === item.id;
                const canBuy = state.fish >= item.cost;

                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-[#d4d8df] dark:border-[#262b38] bg-[#f7f8fa] dark:bg-[#151820] p-4 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <h3 className="font-display text-base font-bold text-[#181b22] dark:text-[#f2f4f8]">
                        {item.label}
                      </h3>
                      <p className="text-xs text-[#646b79] dark:text-[#8f96a6] mt-0.5">
                        {item.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={!owned && !canBuy}
                      onClick={() => onBuyOrEquipTitle(item.id)}
                      className={`btn-3d w-full py-2 px-3 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 ${
                        active
                          ? 'bg-[#e3e7ef] text-[#232732] dark:bg-[#272c3a] dark:text-[#4ade80] cursor-default'
                          : owned
                          ? 'border border-[#b8bfcc] dark:border-[#3c4252] text-[#181b22] dark:text-[#eef0f4] cursor-pointer'
                          : canBuy
                          ? 'bg-[#272b36] text-white border-b-[3px] border-[#111318] dark:bg-[#d7dbe4] dark:text-[#111318] dark:border-[#8e94a4] cursor-pointer'
                          : 'bg-[#dde1e8] text-[#8d94a3] dark:bg-[#20242f] dark:text-[#5c6374] cursor-not-allowed'
                      }`}
                    >
                      {active ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          Aktywny
                        </>
                      ) : owned ? (
                        'Ustaw tytuł'
                      ) : (
                        <>
                          <Fish className="w-3.5 h-3.5" />
                          {item.cost}
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
