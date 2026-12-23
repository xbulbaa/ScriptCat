import { useState } from 'react';
import {
  BookOpen,
  Check,
  Crown,
  Dumbbell,
  FastForward,
  Gift,
  Lock,
  Play,
  Star,
  Trophy,
  X,
} from 'lucide-react';
import { COURSES, getPlayableLessonNodes } from '../data/curriculum';
import { LanguageId, LessonNode, Unit } from '../types';
import { CatLogo } from './CatLogo';
import { SyntaxBlock } from './SyntaxBlock';

interface LearningPathProps {
  languageId: LanguageId;
  completedLessons: Record<string, number>;
  legendaryLessons: Record<string, boolean>;
  claimedChests: Record<string, boolean>;
  hearts: number;
  onStartLesson: (node: LessonNode, legendary?: boolean) => void;
  onOpenChest: (node: LessonNode) => void;
  onJumpToUnit: (unit: Unit) => void;
  onNoHearts: () => void;
}

const NODE_OFFSETS = [0, -52, -76, -34, 24, 62, 34, -18];

export function LearningPath({
  languageId,
  completedLessons,
  legendaryLessons,
  claimedChests,
  hearts,
  onStartLesson,
  onOpenChest,
  onJumpToUnit,
  onNoHearts,
}: LearningPathProps) {
  const course = COURSES[languageId];
  const playableNodes = getPlayableLessonNodes(languageId);
  const firstUnfinishedId = playableNodes.find((n) => !(completedLessons[n.id] > 0))?.id ?? null;

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [guidebookUnit, setGuidebookUnit] = useState<Unit | null>(null);
  const [chestToast, setChestToast] = useState<string | null>(null);

  const isNodeUnlocked = (node: LessonNode): boolean => {
    if (node.kind === 'chest') {
      // Unlock chest when at least 1 prior playable node in same unit is done (or all completed)
      const unit = course.units.find((u) => u.nodes.some((n) => n.id === node.id));
      if (!unit) return false;
      const idx = unit.nodes.findIndex((n) => n.id === node.id);
      const prevPlayable = unit.nodes.slice(0, idx).filter((n) => n.kind !== 'chest');
      return prevPlayable.every((p) => (completedLessons[p.id] ?? 0) > 0);
    }
    if ((completedLessons[node.id] ?? 0) > 0) return true;
    return node.id === firstUnfinishedId;
  };

  let globalNodeIdx = 0;

  return (
    <div className="relative max-w-[660px] mx-auto px-4 pt-6 pb-28 md:pb-16">
      {/* Subtle language header */}
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#646b79] dark:text-[#8e95a6]">
            Aktywny kurs · {course.difficulty}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#181b22] dark:text-[#f1f3f7] mt-0.5">
            {course.name}
          </h1>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-xs font-mono tabular-nums text-[#5b6270] dark:text-[#969dac]">
          <span>
            {playableNodes.filter((n) => (completedLessons[n.id] ?? 0) > 0).length} / {playableNodes.length} lekcji
          </span>
        </div>
      </div>

      {/* Chest reward toast */}
      {chestToast && (
        <div className="fixed bottom-20 md:bottom-8 left-1/2 -translate-x-1/2 z-50 rounded-xl border border-[#3e4454] bg-[#1a1d26] text-[#eef0f4] px-5 py-3 shadow-2xl flex items-center gap-2.5 animate-pop-in">
          <Gift className="w-5 h-5 text-[#fbbf24]" />
          <span className="text-sm font-bold">{chestToast}</span>
        </div>
      )}

      {/* Units */}
      <div className="flex flex-col gap-12">
        {course.units.map((unit, unitIdx) => {
          const unitPlayable = unit.nodes.filter((n) => n.kind !== 'chest');
          const unitStarted = unitPlayable.some((n) => (completedLessons[n.id] ?? 0) > 0);
          const unitHasActive = unitPlayable.some((n) => n.id === firstUnfinishedId);
          const unitLocked = unitIdx > 0 && !unitStarted && !unitHasActive;

          return (
            <section key={unit.id} className="flex flex-col items-center">
              {/* Unit Banner */}
              <div
                className={`w-full rounded-2xl border p-5 sm:p-6 flex items-center justify-between gap-4 ${
                  unitLocked
                    ? 'bg-[#e9ecf1] border-[#d0d5df] text-[#4b5260] dark:bg-[#14171e] dark:border-[#242834] dark:text-[#8b92a1]'
                    : 'bg-[#2a2e39] border-[#3d4352] text-[#f3f5f8] dark:bg-[#222631] dark:border-[#394050] dark:text-[#f2f4f8]'
                }`}
              >
                <div className="min-w-0">
                  <div className={`text-xs font-semibold ${unitLocked ? 'text-[#6c7382] dark:text-[#6f7686]' : 'text-[#b6bcc9]'}`}>
                    {unit.sectionTitle} · Rozdział {unit.unitNumber}
                  </div>
                  <h2 className="font-display text-lg sm:text-xl font-extrabold mt-0.5 leading-snug">
                    {unit.title}
                  </h2>
                  <p className={`text-xs sm:text-sm mt-1 ${unitLocked ? 'text-[#687080] dark:text-[#6c7382]' : 'text-[#c3c8d4]'}`}>
                    {unit.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setGuidebookUnit(unit)}
                  className={`btn-3d inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border-2 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                    unitLocked
                      ? 'border-[#b9c0cd] text-[#484f5d] hover:bg-[#dfe3eb] dark:border-[#323746] dark:text-[#a1a8b8] dark:hover:bg-[#1e222c]'
                      : 'border-[#545c6e] bg-[#343947] text-[#f3f5f8] hover:bg-[#3e4454]'
                  }`}
                >
                  <BookOpen className="w-4 h-4" />
                  <span className="hidden sm:inline">Przewodnik</span>
                </button>
              </div>

              {/* Jump-ahead prompt on locked units */}
              {unitLocked && unitPlayable.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    if (hearts <= 0) {
                      onNoHearts();
                      return;
                    }
                    onJumpToUnit(unit);
                  }}
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#c3c9d4] dark:border-[#2e3342] bg-[#f4f6f9] dark:bg-[#171a22] text-xs font-bold text-[#3f4654] dark:text-[#c7ccd8] hover:bg-[#e8ebf0] dark:hover:bg-[#202430] transition-colors cursor-pointer"
                >
                  <FastForward className="w-3.5 h-3.5" />
                  Przeskocz tutaj (test poziomujący)
                </button>
              )}

              {/* Winding S-Curve Nodes */}
              <div className="relative mt-10 flex flex-col items-center gap-6 w-full">
                {unit.nodes.map((node, localIdx) => {
                  const offset = NODE_OFFSETS[globalNodeIdx % NODE_OFFSETS.length];
                  globalNodeIdx++;

                  const unlocked = isNodeUnlocked(node);
                  const completed = (completedLessons[node.id] ?? 0) > 0;
                  const legendary = Boolean(legendaryLessons[node.id]);
                  const isActive = node.id === firstUnfinishedId && node.kind !== 'chest';
                  const chestClaimed = Boolean(claimedChests[node.id]);
                  const selected = selectedNodeId === node.id;

                  const NodeIcon =
                    node.kind === 'chest'
                      ? Gift
                      : legendary
                      ? Crown
                      : node.kind === 'boss'
                      ? Trophy
                      : node.kind === 'practice'
                      ? Dumbbell
                      : completed
                      ? Check
                      : Star;

                  let buttonClasses =
                    'bg-[#d5d9e2] border-[#9aa1b0] text-[#4c5362] dark:bg-[#20242e] dark:border-[#12151b] dark:text-[#555c6c]';
                  if (node.kind === 'chest') {
                    if (chestClaimed) {
                      buttonClasses =
                        'bg-[#cfd4de] border-[#a0a7b6] text-[#6d7485] dark:bg-[#1c2029] dark:border-[#111318] dark:text-[#666d7e]';
                    } else if (unlocked) {
                      buttonClasses =
                        'bg-[#eab308] border-[#a16207] text-[#1c1917]';
                    }
                  } else if (legendary) {
                    buttonClasses =
                      'bg-[#e5e7eb] border-[#9ca3af] text-[#111318] ring-4 ring-[#fbbf24]/50';
                  } else if (completed) {
                    buttonClasses =
                      'bg-[#6f7480] border-[#484c57] text-[#f5f6f8] dark:bg-[#525866] dark:border-[#303440] dark:text-[#f2f4f8]';
                  } else if (isActive) {
                    buttonClasses =
                      'bg-[#2e3340] border-[#151820] text-[#f4f6f9] dark:bg-[#d7dbe4] dark:border-[#8e94a4] dark:text-[#111318] ring-[6px] ring-[#9ba2b1]/35 dark:ring-[#cfd4df]/25';
                  }

                  return (
                    <div
                      key={node.id}
                      style={{ transform: `translateX(${offset}px)` }}
                      className="relative flex flex-col items-center"
                    >
                      {/* Floating START badge over active node */}
                      {isActive && !selected && (
                        <div className="mb-2 animate-float-gentle pointer-events-none select-none rounded-lg border border-[#c0c6d2] bg-white text-[#181b22] dark:border-[#4b5163] dark:bg-[#232734] dark:text-[#f3f5f8] px-3 py-1 text-xs font-extrabold tracking-wide shadow-md">
                          START
                        </div>
                      )}

                      {/* Companion cat peek beside active node */}
                      {isActive && (
                        <div
                          className={`hidden sm:block absolute top-1/2 -translate-y-1/2 pointer-events-none ${
                            offset < 0 ? 'left-[104px]' : 'right-[104px]'
                          }`}
                        >
                          <CatLogo size={68} mood="thinking" className="opacity-95 shadow-lg" />
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          if (node.kind === 'chest') {
                            if (!unlocked || chestClaimed) {
                              setSelectedNodeId((prev) => (prev === node.id ? null : node.id));
                              return;
                            }
                            onOpenChest(node);
                            setChestToast(`Otwarto skrzynkę! +${node.fishReward ?? 25} rybek`);
                            window.setTimeout(() => setChestToast(null), 2600);
                            setSelectedNodeId(null);
                            return;
                          }
                          setSelectedNodeId((prev) => (prev === node.id ? null : node.id));
                        }}
                        aria-label={node.title}
                        className={`node-3d relative flex items-center justify-center w-[72px] h-[64px] rounded-[28px] border-b-[6px] cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#9aa1b2] ${buttonClasses}`}
                      >
                        <NodeIcon className="w-7 h-7" strokeWidth={2.4} />
                      </button>

                      {/* Small unobtrusive node label under button */}
                      <span
                        className={`mt-2 text-xs font-semibold text-center max-w-[140px] leading-tight ${
                          unlocked
                            ? 'text-[#393f4d] dark:text-[#c7ccd8]'
                            : 'text-[#878e9e] dark:text-[#5d6475]'
                        }`}
                      >
                        {node.title}
                      </span>

                      {/* Inline Popover on Click */}
                      {selected && (
                        <div className="mt-3 w-[270px] rounded-2xl border border-[#c3c9d4] dark:border-[#3c4252] bg-white dark:bg-[#191d26] p-4 shadow-2xl z-20 animate-pop-in">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="font-display font-bold text-base text-[#181b22] dark:text-[#f2f4f8]">
                                {node.title}
                              </h3>
                              <p className="text-xs text-[#646b7a] dark:text-[#969dac] mt-0.5">
                                {node.subtitle}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setSelectedNodeId(null)}
                              className="p-1 text-[#707786] hover:text-[#181b22] dark:hover:text-white cursor-pointer"
                              aria-label="Zamknij"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="mt-4 flex flex-col gap-2">
                            {node.kind === 'chest' ? (
                              <div className="text-xs text-[#666d7c] dark:text-[#9aa1b0] flex items-center gap-2">
                                <Lock className="w-3.5 h-3.5" />
                                {chestClaimed
                                  ? 'Ta skrzynka została już odebrana.'
                                  : 'Ukończ poprzednie lekcje w rozdziale, aby ją otworzyć.'}
                              </div>
                            ) : !unlocked ? (
                              <div className="text-xs text-[#666d7c] dark:text-[#9aa1b0] flex items-center gap-2">
                                <Lock className="w-3.5 h-3.5 shrink-0" />
                                Ukończ wcześniejsze lekcje, aby odblokować ten etap.
                              </div>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedNodeId(null);
                                    if (hearts <= 0) {
                                      onNoHearts();
                                      return;
                                    }
                                    onStartLesson(node, false);
                                  }}
                                  className="btn-3d w-full py-2.5 px-4 rounded-xl bg-[#292d38] text-white border-b-[3px] border-[#111318] dark:bg-[#d7dbe4] dark:text-[#111318] dark:border-[#8e94a4] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                                >
                                  <Play className="w-4 h-4 fill-current" />
                                  {completed ? `Powtórz (+${Math.max(5, Math.round(node.xpReward / 2))} XP)` : `Start (+${node.xpReward} XP)`}
                                </button>

                                {completed && !legendary && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedNodeId(null);
                                      if (hearts <= 0) {
                                        onNoHearts();
                                        return;
                                      }
                                      onStartLesson(node, true);
                                    }}
                                    className="btn-3d w-full py-2 px-4 rounded-xl border border-[#b8bfcc] bg-[#f1f3f6] text-[#1f242e] dark:border-[#4c5364] dark:bg-[#232732] dark:text-[#f0c75e] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                                  >
                                    <Crown className="w-3.5 h-3.5" />
                                    Poziom Legendarny (+40 XP)
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Subtle path connector dot between nodes */}
                      {localIdx < unit.nodes.length - 1 && (
                        <span className="mt-2 h-3 w-1 rounded-full bg-[#ced3dd] dark:bg-[#232732]" aria-hidden="true" />
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Unit Guidebook Modal */}
      {guidebookUnit && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl border border-[#c6ccd6] dark:border-[#303645] bg-[#f7f8fa] dark:bg-[#14171f] shadow-2xl animate-pop-in">
            <div className="sticky top-0 flex items-center justify-between gap-4 px-6 py-4 border-b border-[#dcdfe6] dark:border-[#242936] bg-[#f7f8fa] dark:bg-[#14171f]">
              <div>
                <div className="text-xs font-semibold text-[#646b79] dark:text-[#8f96a6]">
                  Przewodnik · {course.name} · Rozdział {guidebookUnit.unitNumber}
                </div>
                <h2 className="font-display text-xl font-extrabold text-[#181b22] dark:text-[#f2f4f8]">
                  {guidebookUnit.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setGuidebookUnit(null)}
                className="p-2 rounded-xl hover:bg-[#e4e7ee] dark:hover:bg-[#222631] text-[#545b69] dark:text-[#a2a8b8] cursor-pointer"
                aria-label="Zamknij przewodnik"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {guidebookUnit.guidebook.map((entry, idx) => (
                <div key={idx} className="space-y-2.5">
                  <h3 className="font-display text-base font-bold text-[#181b22] dark:text-[#eef0f4]">
                    {entry.title}
                  </h3>
                  <p className="text-sm text-[#565d6c] dark:text-[#a6adbc] leading-relaxed">
                    {entry.description}
                  </p>
                  <SyntaxBlock code={entry.code} languageId={languageId} showCopy />
                  {entry.note && (
                    <p className="text-xs text-[#6b7280] dark:text-[#8f96a6]">
                      Wskazówka: {entry.note}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
