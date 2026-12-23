import { useState } from 'react';
import { Fish, Heart } from 'lucide-react';
import { getAllExercisesForLanguage } from './data/curriculum';
import { DAILY_QUESTS } from './data/gamification';
import { useAppState } from './hooks/useAppState';
import { ActiveLessonSession, LessonNode, NavTab, Unit } from './types';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { RightRail } from './components/RightRail';
import { LearningPath } from './components/LearningPath';
import { LessonRunner } from './components/LessonRunner';
import { PracticeView } from './components/PracticeView';
import { LeaderboardView } from './components/LeaderboardView';
import { QuestsView } from './components/QuestsView';
import { ShopView } from './components/ShopView';
import { ProfileView } from './components/ProfileView';
import { StreakCelebration } from './components/StreakCelebration';
import { OfflineIndicator } from './components/OfflineIndicator';

function pickRandomExercises<T>(items: T[], count: number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

export default function App() {
  const {
    state,
    isXpBoostActive,
    xpBoostRemainingSec,
    nextHeartRemainingSec,
    setActiveLanguage,
    loseHeart,
    recordMistake,
    resolveMistake,
    completeSession,
    openChest,
    claimQuest,
    buyRefillHearts,
    buyStreakFreeze,
    buyXpBoost,
    buyOrEquipTitle,
    buyOrToggleAccessory,
    unequipCategory,
    feedCat,
    petCatMood,
    claimStreakMilestone,
    updateProfileName,
    updateSettings,
    importProgress,
    resetProgress,
  } = useAppState();

  const [activeTab, setActiveTab] = useState<NavTab>('learn');
  const [activeSession, setActiveSession] = useState<ActiveLessonSession | null>(null);
  const [noHeartsModal, setNoHeartsModal] = useState(false);
  const [pendingStreak, setPendingStreak] = useState<{ previous: number; next: number } | null>(null);
  const [showStreakOverlay, setShowStreakOverlay] = useState<{ previous: number; next: number } | null>(null);

  const claimableQuestsCount = DAILY_QUESTS.filter(
    (q) => state.quests[q.metric] >= q.goal && !state.quests.claimedIds.includes(q.id)
  ).length;

  const startLesson = (node: LessonNode, legendary = false) => {
    const isRepeat = (state.completedLessons[node.id] ?? 0) > 0;
    setActiveSession({
      mode: legendary ? 'legendary' : 'lesson',
      languageId: state.activeLanguage,
      lessonId: node.id,
      title: legendary ? `Legendarny · ${node.title}` : node.title,
      xpReward: legendary ? 40 : isRepeat ? Math.max(5, Math.round(node.xpReward / 2)) : node.xpReward,
      exercises: node.exercises,
      startedAt: Date.now(),
    });
  };

  const startJumpToUnit = (unit: Unit) => {
    const pool = unit.nodes.flatMap((n) => n.exercises);
    const exercises = pickRandomExercises(
      pool.length >= 4 ? pool : getAllExercisesForLanguage(state.activeLanguage),
      4
    );
    setActiveSession({
      mode: 'jump_unit',
      languageId: state.activeLanguage,
      unitId: unit.id,
      title: `Test poziomujący · ${unit.title}`,
      xpReward: 35,
      exercises,
      startedAt: Date.now(),
    });
  };

  const startMistakesReview = () => {
    if (state.mistakes.length === 0) return;
    const firstLang = state.mistakes[0].languageId;
    const items = state.mistakes.slice(0, 6).map((m) => m.exercise);
    setActiveSession({
      mode: 'mistakes',
      languageId: firstLang,
      title: 'Powtórka błędów',
      xpReward: 15,
      exercises: items,
      startedAt: Date.now(),
    });
  };

  const startHeartRecovery = () => {
    const pool = getAllExercisesForLanguage(state.activeLanguage);
    setActiveSession({
      mode: 'heart_recovery',
      languageId: state.activeLanguage,
      title: 'Odzyskaj serce',
      xpReward: 10,
      exercises: pickRandomExercises(pool, 5),
      startedAt: Date.now(),
    });
  };

  const startBlitz = () => {
    const pool = getAllExercisesForLanguage(state.activeLanguage);
    setActiveSession({
      mode: 'blitz',
      languageId: state.activeLanguage,
      title: 'Wyzwanie 60s',
      xpReward: 0,
      exercises: pickRandomExercises(pool, pool.length),
      startedAt: Date.now(),
    });
  };

  return (
    <div className="min-h-screen flex bg-[#eef0f3] text-[#181b22] dark:bg-[#0e1015] dark:text-[#eef0f4] transition-colors">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        mistakeCount={state.mistakes.length}
        claimableQuestsCount={claimableQuestsCount}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          activeLanguage={state.activeLanguage}
          onSelectLanguage={setActiveLanguage}
          languageXp={state.languageXp}
          completedLessons={state.completedLessons}
          streak={state.streak}
          streakFreezes={state.streakFreezes}
          fish={state.fish}
          hearts={state.hearts}
          maxHearts={state.maxHearts}
          nextHeartRemainingSec={nextHeartRemainingSec}
          isXpBoostActive={isXpBoostActive}
          xpBoostRemainingSec={xpBoostRemainingSec}
          onNavigateTab={setActiveTab}
          onPreviewStreak={() =>
            setShowStreakOverlay({
              previous: Math.max(0, state.streak - 1),
              next: Math.max(1, state.streak),
            })
          }
        />

        <div className="flex-1 flex justify-center">
          <main className="flex-1 min-w-0">
            {activeTab === 'learn' && (
              <LearningPath
                languageId={state.activeLanguage}
                completedLessons={state.completedLessons}
                legendaryLessons={state.legendaryLessons}
                claimedChests={state.claimedChests}
                hearts={state.hearts}
                onStartLesson={startLesson}
                onOpenChest={(node) => openChest(node.id, node.fishReward ?? 25)}
                onJumpToUnit={startJumpToUnit}
                onNoHearts={() => setNoHeartsModal(true)}
              />
            )}

            {activeTab === 'practice' && (
              <PracticeView
                languageId={state.activeLanguage}
                hearts={state.hearts}
                maxHearts={state.maxHearts}
                mistakes={state.mistakes}
                bestBlitzScore={state.bestBlitzScore}
                onStartMistakesReview={startMistakesReview}
                onStartHeartRecovery={startHeartRecovery}
                onStartBlitz={startBlitz}
              />
            )}

            {activeTab === 'leaderboard' && <LeaderboardView state={state} />}

            {activeTab === 'quests' && (
              <QuestsView state={state} onClaimQuest={claimQuest} />
            )}

            {activeTab === 'shop' && (
              <ShopView
                state={state}
                isXpBoostActive={isXpBoostActive}
                xpBoostRemainingSec={xpBoostRemainingSec}
                onBuyRefillHearts={buyRefillHearts}
                onBuyStreakFreeze={buyStreakFreeze}
                onBuyXpBoost={buyXpBoost}
                onBuyOrEquipTitle={buyOrEquipTitle}
                onBuyOrToggleAccessory={buyOrToggleAccessory}
                onUnequipCategory={unequipCategory}
                onFeedCat={feedCat}
                onPetCat={petCatMood}
              />
            )}

            {activeTab === 'profile' && (
              <ProfileView
                state={state}
                onUpdateName={updateProfileName}
                onUpdateSettings={updateSettings}
                onSelectLanguage={(lang) => {
                  setActiveLanguage(lang);
                  setActiveTab('learn');
                }}
                onImportProgress={importProgress}
                onResetProgress={resetProgress}
                onClaimStreakMilestone={claimStreakMilestone}
                onPetCat={petCatMood}
              />
            )}
          </main>

          <RightRail
            state={state}
            onNavigateTab={setActiveTab}
            onStartHeartRecovery={startHeartRecovery}
            onClaimQuest={claimQuest}
          />
        </div>
      </div>

      {/* Interactive Lesson Runner Overlay */}
      {activeSession && (
        <LessonRunner
          session={activeSession}
          hearts={state.hearts}
          maxHearts={state.maxHearts}
          soundEnabled={state.settings.soundEnabled}
          animationsEnabled={state.settings.animationsEnabled}
          isXpBoostActive={isXpBoostActive}
          fish={state.fish}
          onLoseHeart={loseHeart}
          onRecordMistake={(ex) =>
            recordMistake(activeSession.languageId, activeSession.lessonId ?? activeSession.mode, ex)
          }
          onResolveMistake={resolveMistake}
          onComplete={(stats) => {
            const res = completeSession(activeSession, stats);
            if (res.streakIncreased) {
              setPendingStreak({ previous: res.previousStreak, next: res.newStreak });
            }
          }}
          onExit={() => {
            setActiveSession(null);
            if (pendingStreak) {
              setShowStreakOverlay(pendingStreak);
              setPendingStreak(null);
            }
          }}
          onRefillHearts={buyRefillHearts}
          onGoToShop={() => {
            setActiveSession(null);
            setPendingStreak(null);
            setActiveTab('shop');
          }}
        />
      )}

      {/* New Streak Celebration Overlay */}
      {showStreakOverlay && (
        <StreakCelebration
          previousStreak={showStreakOverlay.previous}
          newStreak={showStreakOverlay.next}
          dailyHistory={state.dailyHistory}
          soundEnabled={state.settings.soundEnabled}
          animationsEnabled={state.settings.animationsEnabled}
          onClose={() => setShowStreakOverlay(null)}
        />
      )}

      {/* No Hearts Prompt when trying to start a lesson */}
      {noHeartsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl border border-[#c6ccd6] dark:border-[#323848] bg-white dark:bg-[#171a22] p-6 text-center shadow-2xl animate-pop-in">
            <div className="flex justify-center mb-3">
              <Heart className="w-12 h-12 text-[#e11d48] fill-[#e11d48]/20" />
            </div>
            <h2 className="font-display text-xl font-extrabold text-[#181b22] dark:text-[#f2f4f8]">
              Brak serc
            </h2>
            <p className="mt-2 text-sm text-[#5d6472] dark:text-[#989fae]">
              Poćwicz za darmo, aby odzyskać +1 serce, lub uzupełnij wszystkie za 100 rybek.
            </p>
            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setNoHeartsModal(false);
                  startHeartRecovery();
                }}
                className="btn-3d w-full py-3 rounded-xl bg-[#272b36] text-white border-b-[3px] border-[#111318] dark:bg-[#d7dbe4] dark:text-[#111318] dark:border-[#8e94a4] text-sm font-extrabold cursor-pointer"
              >
                Poćwicz (+1 serce)
              </button>
              <button
                type="button"
                disabled={state.fish < 100}
                onClick={() => {
                  if (buyRefillHearts()) setNoHeartsModal(false);
                }}
                className={`w-full py-2.5 rounded-xl border text-sm font-bold flex items-center justify-center gap-1.5 ${
                  state.fish >= 100
                    ? 'border-[#b7becb] dark:border-[#3c4252] text-[#181b22] dark:text-[#eef0f4] cursor-pointer'
                    : 'border-[#dce0e8] dark:border-[#242834] text-[#8a91a1] cursor-not-allowed'
                }`}
              >
                <Fish className="w-4 h-4" />
                Uzupełnij za 100 rybek
              </button>
              <button
                type="button"
                onClick={() => setNoHeartsModal(false)}
                className="w-full py-2 text-xs font-bold text-[#666d7c] dark:text-[#8f96a6] cursor-pointer"
              >
                Zamknij
              </button>
            </div>
          </div>
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
}
