import { useCallback, useEffect, useState } from 'react';
import { CAT_ACCESSORIES } from '../data/accessories';
import { COURSES } from '../data/curriculum';
import { CAT_SNACKS, DAILY_QUESTS, SHOP_COSTS, STREAK_MILESTONES, USER_TITLES } from '../data/gamification';
import {
  ActiveLessonSession,
  AppSettings,
  CatAccessoryCategory,
  Exercise,
  LanguageId,
  UserProgressState,
} from '../types';
import { playChestSound, playPurchaseSound } from '../utils/sound';

const STORAGE_KEY = 'kotkod_state_v1';
const HEART_REGEN_MS = 15 * 60 * 1000; // 15 min per heart

export function getTodayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getDaysDiff(dateA: string, dateB: string): number {
  const a = new Date(`${dateA}T00:00:00`);
  const b = new Date(`${dateB}T00:00:00`);
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}

export function createInitialState(): UserProgressState {
  const today = getTodayKey();
  return {
    profileName: 'KociProgramista',
    activeTitleId: 'koci-junior',
    ownedTitleIds: ['koci-junior'],
    ownedAccessories: [],
    equippedOutfit: {
      hat: null,
      socks: null,
      coat: null,
    },
    catMood: 70,
    lastFedAt: null,
    claimedStreakMilestones: [],
    activeLanguage: 'python',
    totalXp: 0,
    weeklyXp: 0,
    languageXp: {
      python: 0,
      javascript: 0,
      typescript: 0,
      web: 0,
      sql: 0,
      cpp: 0,
      java: 0,
      csharp: 0,
    },
    fish: 250,
    hearts: 5,
    maxHearts: 5,
    nextHeartAt: null,
    streak: 0,
    longestStreak: 0,
    lastActiveDate: null,
    streakFreezes: 1,
    xpBoostUntil: null,
    completedLessons: {},
    legendaryLessons: {},
    claimedChests: {},
    mistakes: [],
    dailyHistory: {},
    quests: {
      dateKey: today,
      xpEarnedToday: 0,
      lessonsCompletedToday: 0,
      bestComboToday: 0,
      perfectLessonsToday: 0,
      claimedIds: [],
    },
    bestBlitzScore: 0,
    perfectLessonsTotal: 0,
    totalCorrectAnswers: 0,
    leagueIndex: 0,
    settings: {
      theme: 'dark',
      soundEnabled: true,
      animationsEnabled: true,
      dailyGoalXp: 30,
    },
  };
}

function normalizeState(parsed: Partial<UserProgressState>): UserProgressState {
  const base = createInitialState();
  const today = getTodayKey();
  const validLangs: LanguageId[] = ['python', 'javascript', 'typescript', 'web', 'sql', 'cpp', 'java', 'csharp'];
  const activeLanguage =
    parsed.activeLanguage && validLangs.includes(parsed.activeLanguage)
      ? parsed.activeLanguage
      : base.activeLanguage;

  return {
    ...base,
    ...parsed,
    activeLanguage,
    profileName:
      typeof parsed.profileName === 'string' && parsed.profileName.trim()
        ? parsed.profileName.trim().slice(0, 24)
        : base.profileName,
    ownedTitleIds: Array.isArray(parsed.ownedTitleIds) ? parsed.ownedTitleIds : base.ownedTitleIds,
    ownedAccessories: Array.isArray(parsed.ownedAccessories) ? parsed.ownedAccessories : [],
    equippedOutfit: { ...base.equippedOutfit, ...(parsed.equippedOutfit ?? {}) },
    catMood: typeof parsed.catMood === 'number' ? Math.max(0, Math.min(100, parsed.catMood)) : 70,
    lastFedAt: typeof parsed.lastFedAt === 'number' ? parsed.lastFedAt : null,
    claimedStreakMilestones: Array.isArray(parsed.claimedStreakMilestones) ? parsed.claimedStreakMilestones : [],
    totalXp: typeof parsed.totalXp === 'number' && Number.isFinite(parsed.totalXp) ? Math.max(0, parsed.totalXp) : 0,
    weeklyXp: typeof parsed.weeklyXp === 'number' && Number.isFinite(parsed.weeklyXp) ? Math.max(0, parsed.weeklyXp) : 0,
    fish: typeof parsed.fish === 'number' && Number.isFinite(parsed.fish) ? Math.max(0, parsed.fish) : base.fish,
    hearts: typeof parsed.hearts === 'number' ? Math.max(0, Math.min(base.maxHearts, parsed.hearts)) : base.hearts,
    streak: typeof parsed.streak === 'number' && Number.isFinite(parsed.streak) ? Math.max(0, parsed.streak) : 0,
    longestStreak:
      typeof parsed.longestStreak === 'number' && Number.isFinite(parsed.longestStreak)
        ? Math.max(0, parsed.longestStreak)
        : 0,
    languageXp: { ...base.languageXp, ...(parsed.languageXp ?? {}) },
    completedLessons:
      parsed.completedLessons && typeof parsed.completedLessons === 'object' ? parsed.completedLessons : {},
    legendaryLessons:
      parsed.legendaryLessons && typeof parsed.legendaryLessons === 'object' ? parsed.legendaryLessons : {},
    claimedChests:
      parsed.claimedChests && typeof parsed.claimedChests === 'object' ? parsed.claimedChests : {},
    mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes.slice(0, 40) : [],
    dailyHistory:
      parsed.dailyHistory && typeof parsed.dailyHistory === 'object' ? parsed.dailyHistory : {},
    settings: { ...base.settings, ...(parsed.settings ?? {}) },
    quests:
      parsed.quests && parsed.quests.dateKey === today
        ? { ...base.quests, ...parsed.quests }
        : base.quests,
  };
}

function loadState(): UserProgressState {
  if (typeof window === 'undefined') return createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<UserProgressState>;
    const today = getTodayKey();

    let state = normalizeState(parsed);

    // Apply streak freeze or reset if missed days
    if (state.lastActiveDate) {
      const diff = getDaysDiff(state.lastActiveDate, today);
      if (diff === 2 && state.streakFreezes > 0 && state.streak > 0) {
        state = {
          ...state,
          streakFreezes: state.streakFreezes - 1,
          lastActiveDate: today,
        };
      } else if (diff > 1) {
        state = { ...state, streak: 0 };
      }
    }

    // Regenerate offline hearts
    if (state.hearts < state.maxHearts && state.nextHeartAt) {
      const now = Date.now();
      if (now >= state.nextHeartAt) {
        const gained = 1 + Math.floor((now - state.nextHeartAt) / HEART_REGEN_MS);
        const nextHearts = Math.min(state.maxHearts, state.hearts + gained);
        state = {
          ...state,
          hearts: nextHearts,
          nextHeartAt: nextHearts < state.maxHearts ? state.nextHeartAt + gained * HEART_REGEN_MS : null,
        };
      }
    }

    return state;
  } catch {
    return createInitialState();
  }
}

export function useAppState() {
  const [state, setState] = useState<UserProgressState>(loadState);
  const [now, setNow] = useState(() => Date.now());

  // Persist to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  // Sync dark/light class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.settings.theme]);

  // Tick timer every second when heart regen or XP boost is active
  useEffect(() => {
    const hasTimer =
      (state.hearts < state.maxHearts && state.nextHeartAt !== null) ||
      (state.xpBoostUntil !== null && state.xpBoostUntil > Date.now());
    if (!hasTimer) return;

    const id = window.setInterval(() => {
      const ts = Date.now();
      setNow(ts);

      setState((prev) => {
        let updated = prev;
        if (prev.hearts < prev.maxHearts && prev.nextHeartAt && ts >= prev.nextHeartAt) {
          const newHearts = Math.min(prev.maxHearts, prev.hearts + 1);
          updated = {
            ...updated,
            hearts: newHearts,
            nextHeartAt: newHearts < prev.maxHearts ? ts + HEART_REGEN_MS : null,
          };
        }
        if (prev.xpBoostUntil && ts >= prev.xpBoostUntil) {
          updated = { ...updated, xpBoostUntil: null };
        }
        return updated;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [state.hearts, state.maxHearts, state.nextHeartAt, state.xpBoostUntil]);

  const setActiveLanguage = useCallback((languageId: LanguageId) => {
    setState((prev) => ({ ...prev, activeLanguage: languageId }));
  }, []);

  const loseHeart = useCallback(() => {
    setState((prev) => {
      if (prev.hearts <= 0) return prev;
      const nextHearts = Math.max(0, prev.hearts - 1);
      return {
        ...prev,
        hearts: nextHearts,
        nextHeartAt: prev.nextHeartAt ?? Date.now() + HEART_REGEN_MS,
      };
    });
  }, []);

  const recordMistake = useCallback((languageId: LanguageId, lessonId: string, exercise: Exercise) => {
    setState((prev) => {
      if (prev.mistakes.some((m) => m.exercise.id === exercise.id)) return prev;
      const entry = {
        id: `${exercise.id}-${Date.now()}`,
        languageId,
        lessonId,
        exercise,
        addedAt: Date.now(),
      };
      return {
        ...prev,
        mistakes: [entry, ...prev.mistakes].slice(0, 40),
      };
    });
  }, []);

  const resolveMistake = useCallback((exerciseId: string) => {
    setState((prev) => ({
      ...prev,
      mistakes: prev.mistakes.filter((m) => m.exercise.id !== exerciseId),
    }));
  }, []);

  const completeSession = useCallback(
    (
      session: ActiveLessonSession,
      stats: {
        earnedXp: number;
        correctFirstTry: number;
        totalExercises: number;
        maxCombo: number;
        perfect: boolean;
      blitzScore?: number;
    }
  ): { streakIncreased: boolean; previousStreak: number; newStreak: number } => {
    const today = getTodayKey();
    const previousStreak = state.streak;
    let nextStreakPreview = state.streak;
    if (state.lastActiveDate !== today) {
      if (state.lastActiveDate && getDaysDiff(state.lastActiveDate, today) === 1) {
        nextStreakPreview = state.streak + 1;
      } else {
        nextStreakPreview = 1;
      }
    }
    const streakIncreased = state.lastActiveDate !== today && nextStreakPreview > 0;

    setState((prev) => {
      const isBoosted = Boolean(prev.xpBoostUntil && prev.xpBoostUntil > Date.now());
      const finalXp = isBoosted ? stats.earnedXp * 2 : stats.earnedXp;
      const fishBonus = stats.perfect ? 15 : 8;

      // Streak update
      let nextStreak = prev.streak;
      if (prev.lastActiveDate !== today) {
        if (prev.lastActiveDate && getDaysDiff(prev.lastActiveDate, today) === 1) {
          nextStreak = prev.streak + 1;
        } else {
          nextStreak = 1;
        }
      }

        const nextCompleted = { ...prev.completedLessons };
        const nextLegendary = { ...prev.legendaryLessons };

        if (session.mode === 'lesson' && session.lessonId) {
          nextCompleted[session.lessonId] = (nextCompleted[session.lessonId] ?? 0) + 1;
        } else if (session.mode === 'legendary' && session.lessonId) {
          nextCompleted[session.lessonId] = Math.max(1, nextCompleted[session.lessonId] ?? 0);
          nextLegendary[session.lessonId] = true;
        } else if (session.mode === 'jump_unit' && session.unitId) {
          // Unlock all lessons before target unit
          const course = COURSES[session.languageId];
          const targetIdx = course.units.findIndex((u) => u.id === session.unitId);
          for (let i = 0; i < targetIdx; i++) {
            for (const node of course.units[i].nodes) {
              if (node.kind !== 'chest' && !nextCompleted[node.id]) {
                nextCompleted[node.id] = 1;
              }
            }
          }
        }

        const nextHearts =
          session.mode === 'heart_recovery'
            ? Math.min(prev.maxHearts, prev.hearts + 1)
            : prev.hearts;

        const baseQuests =
          prev.quests.dateKey === today
            ? prev.quests
            : {
                dateKey: today,
                xpEarnedToday: 0,
                lessonsCompletedToday: 0,
                bestComboToday: 0,
                perfectLessonsToday: 0,
                claimedIds: [],
              };

        const nextWeeklyXp = prev.weeklyXp + finalXp;
        // Dynamic league promotion check
        let nextLeagueIndex = prev.leagueIndex;
        if (nextWeeklyXp >= 500 && prev.leagueIndex < 4) {
          nextLeagueIndex = Math.min(4, Math.floor(nextWeeklyXp / 500));
        }

        return {
          ...prev,
          totalXp: prev.totalXp + finalXp,
          weeklyXp: nextWeeklyXp,
          languageXp: {
            ...prev.languageXp,
            [session.languageId]: (prev.languageXp[session.languageId] ?? 0) + finalXp,
          },
          fish: prev.fish + fishBonus,
          hearts: nextHearts,
          nextHeartAt: nextHearts >= prev.maxHearts ? null : prev.nextHeartAt,
          streak: nextStreak,
          longestStreak: Math.max(prev.longestStreak, nextStreak),
          lastActiveDate: today,
          completedLessons: nextCompleted,
          legendaryLessons: nextLegendary,
          dailyHistory: {
            ...prev.dailyHistory,
            [today]: (prev.dailyHistory[today] ?? 0) + finalXp,
          },
          quests: {
            ...baseQuests,
            xpEarnedToday: baseQuests.xpEarnedToday + finalXp,
            lessonsCompletedToday:
              session.mode === 'lesson' || session.mode === 'legendary' || session.mode === 'jump_unit'
                ? baseQuests.lessonsCompletedToday + 1
                : baseQuests.lessonsCompletedToday,
            bestComboToday: Math.max(baseQuests.bestComboToday, stats.maxCombo),
            perfectLessonsToday: stats.perfect
              ? baseQuests.perfectLessonsToday + 1
              : baseQuests.perfectLessonsToday,
          },
          bestBlitzScore:
            typeof stats.blitzScore === 'number'
              ? Math.max(prev.bestBlitzScore, stats.blitzScore)
              : prev.bestBlitzScore,
          perfectLessonsTotal: stats.perfect ? prev.perfectLessonsTotal + 1 : prev.perfectLessonsTotal,
          totalCorrectAnswers: prev.totalCorrectAnswers + stats.correctFirstTry,
          leagueIndex: nextLeagueIndex,
        };
      });

      return {
        streakIncreased,
        previousStreak,
        newStreak: nextStreakPreview,
      };
    },
    [state.streak, state.lastActiveDate]
  );

  const openChest = useCallback((chestId: string, rewardFish: number) => {
    setState((prev) => {
      if (prev.claimedChests[chestId]) return prev;
      playChestSound(prev.settings.soundEnabled);
      return {
        ...prev,
        fish: prev.fish + rewardFish,
        claimedChests: { ...prev.claimedChests, [chestId]: true },
      };
    });
  }, []);

  const claimQuest = useCallback((questId: string) => {
    const template = DAILY_QUESTS.find((q) => q.id === questId);
    if (!template) return;
    setState((prev) => {
      if (prev.quests.claimedIds.includes(questId)) return prev;
      if (prev.quests[template.metric] < template.goal) return prev;
      playChestSound(prev.settings.soundEnabled);
      return {
        ...prev,
        fish: prev.fish + template.rewardFish,
        quests: {
          ...prev.quests,
          claimedIds: [...prev.quests.claimedIds, questId],
        },
      };
    });
  }, []);

  const buyRefillHearts = useCallback(() => {
    let ok = false;
    setState((prev) => {
      if (prev.hearts >= prev.maxHearts || prev.fish < SHOP_COSTS.refillHearts) return prev;
      ok = true;
      playPurchaseSound(prev.settings.soundEnabled);
      return {
        ...prev,
        hearts: prev.maxHearts,
        nextHeartAt: null,
        fish: prev.fish - SHOP_COSTS.refillHearts,
      };
    });
    return ok;
  }, []);

  const buyStreakFreeze = useCallback(() => {
    let ok = false;
    setState((prev) => {
      if (prev.streakFreezes >= 2 || prev.fish < SHOP_COSTS.streakFreeze) return prev;
      ok = true;
      playPurchaseSound(prev.settings.soundEnabled);
      return {
        ...prev,
        streakFreezes: prev.streakFreezes + 1,
        fish: prev.fish - SHOP_COSTS.streakFreeze,
      };
    });
    return ok;
  }, []);

  const buyXpBoost = useCallback(() => {
    let ok = false;
    setState((prev) => {
      if (prev.fish < SHOP_COSTS.xpBoost) return prev;
      ok = true;
      playPurchaseSound(prev.settings.soundEnabled);
      const base = prev.xpBoostUntil && prev.xpBoostUntil > Date.now() ? prev.xpBoostUntil : Date.now();
      return {
        ...prev,
        xpBoostUntil: base + 15 * 60 * 1000,
        fish: prev.fish - SHOP_COSTS.xpBoost,
      };
    });
    return ok;
  }, []);

  const buyOrEquipTitle = useCallback((titleId: string) => {
    const item = USER_TITLES.find((t) => t.id === titleId);
    if (!item) return;
    setState((prev) => {
      if (prev.ownedTitleIds.includes(titleId)) {
        return { ...prev, activeTitleId: titleId };
      }
      if (prev.fish < item.cost) return prev;
      playPurchaseSound(prev.settings.soundEnabled);
      return {
        ...prev,
        fish: prev.fish - item.cost,
        ownedTitleIds: [...prev.ownedTitleIds, titleId],
        activeTitleId: titleId,
      };
    });
  }, []);

  const buyOrToggleAccessory = useCallback((accessoryId: string) => {
    const item = CAT_ACCESSORIES.find((a) => a.id === accessoryId);
    if (!item) return;
    setState((prev) => {
      const owned = prev.ownedAccessories.includes(accessoryId);
      const currentlyEquipped = prev.equippedOutfit[item.category] === accessoryId;

      if (owned) {
        return {
          ...prev,
          equippedOutfit: {
            ...prev.equippedOutfit,
            [item.category]: currentlyEquipped ? null : accessoryId,
          },
        };
      }

      if (prev.fish < item.cost) return prev;
      playPurchaseSound(prev.settings.soundEnabled);
      return {
        ...prev,
        fish: prev.fish - item.cost,
        ownedAccessories: [...prev.ownedAccessories, accessoryId],
        equippedOutfit: {
          ...prev.equippedOutfit,
          [item.category]: accessoryId,
        },
      };
    });
  }, []);

  const unequipCategory = useCallback((category: CatAccessoryCategory) => {
    setState((prev) => ({
      ...prev,
      equippedOutfit: {
        ...prev.equippedOutfit,
        [category]: null,
      },
    }));
  }, []);

  const feedCat = useCallback((snackId: string) => {
    const snack = CAT_SNACKS.find((s) => s.id === snackId);
    if (!snack) return false;
    let ok = false;
    setState((prev) => {
      if (prev.fish < snack.cost) return prev;
      ok = true;
      playPurchaseSound(prev.settings.soundEnabled);
      return {
        ...prev,
        fish: prev.fish - snack.cost,
        catMood: Math.min(100, prev.catMood + snack.moodGain),
        lastFedAt: Date.now(),
      };
    });
    return ok;
  }, []);

  const petCatMood = useCallback(() => {
    setState((prev) => ({
      ...prev,
      catMood: Math.min(100, prev.catMood + 3),
    }));
  }, []);

  const claimStreakMilestone = useCallback((days: number) => {
    const milestone = STREAK_MILESTONES.find((m) => m.days === days);
    if (!milestone) return;
    setState((prev) => {
      if (prev.claimedStreakMilestones.includes(days)) return prev;
      if (prev.longestStreak < days) return prev;
      playChestSound(prev.settings.soundEnabled);
      return {
        ...prev,
        fish: prev.fish + milestone.rewardFish,
        claimedStreakMilestones: [...prev.claimedStreakMilestones, days],
      };
    });
  }, []);

  const updateProfileName = useCallback((name: string) => {
    const clean = name.trim().slice(0, 24);
    if (!clean) return;
    setState((prev) => ({ ...prev, profileName: clean }));
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const importProgress = useCallback((rawJson: string): boolean => {
    try {
      const parsed = JSON.parse(rawJson) as unknown;
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return false;
      const candidate = parsed as Partial<UserProgressState>;
      const hasKnownField =
        typeof candidate.totalXp === 'number' ||
        typeof candidate.profileName === 'string' ||
        Boolean(candidate.completedLessons && typeof candidate.completedLessons === 'object');
      if (!hasKnownField) return false;
      setState(normalizeState(candidate));
      return true;
    } catch {
      return false;
    }
  }, []);

  const resetProgress = useCallback(() => {
    const fresh = createInitialState();
    setState(fresh);
  }, []);

  const isXpBoostActive = Boolean(state.xpBoostUntil && state.xpBoostUntil > now);
  const xpBoostRemainingSec = isXpBoostActive && state.xpBoostUntil ? Math.max(0, Math.floor((state.xpBoostUntil - now) / 1000)) : 0;
  const nextHeartRemainingSec =
    state.hearts < state.maxHearts && state.nextHeartAt
      ? Math.max(0, Math.floor((state.nextHeartAt - now) / 1000))
      : 0;

  return {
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
  };
}
