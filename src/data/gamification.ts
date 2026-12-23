import { LeagueCoder, UserTitleItem } from '../types';

export interface LeagueTier {
  id: string;
  name: string;
  description: string;
  minPromoRank: number; // top N promote
}

export const LEAGUE_TIERS: LeagueTier[] = [
  { id: 'bronze', name: 'Liga Brązowa', description: 'Dobry start dla młodych kociaków kodu.', minPromoRank: 3 },
  { id: 'silver', name: 'Liga Srebrna', description: 'Systematyczne ćwiczenia każdego dnia.', minPromoRank: 3 },
  { id: 'gold', name: 'Liga Złota', description: 'Poważni łowcy bugów i czystego kodu.', minPromoRank: 3 },
  { id: 'sapphire', name: 'Liga Szafirowa', description: 'Elita szarych mruczków programowania.', minPromoRank: 3 },
  { id: 'obsidian', name: 'Liga Obsydianowa', description: 'Najwyższa liga mistrzów KotKoda.', minPromoRank: 0 },
];

export const BASE_LEAGUE_CODERS: LeagueCoder[] = [
  { id: 'c1', name: 'ZofiaK', title: 'Szary Architekt', xp: 460, favoriteLang: 'python', coatTone: 'silver' },
  { id: 'c2', name: 'MarekDebug', title: 'Puszysty Debuger', xp: 390, favoriteLang: 'typescript', coatTone: 'slate' },
  { id: 'c3', name: 'KasiaJS', title: 'Nocny Mruczek', xp: 315, favoriteLang: 'javascript', coatTone: 'ash' },
  { id: 'c4', name: 'TomekSQL', title: 'Koci Analityk', xp: 245, favoriteLang: 'sql', coatTone: 'graphite' },
  { id: 'c5', name: 'OlaWeb', title: 'Koci Junior', xp: 185, favoriteLang: 'web', coatTone: 'charcoal' },
  { id: 'c6', name: 'BartekPY', title: 'Koci Junior', xp: 130, favoriteLang: 'python', coatTone: 'slate' },
  { id: 'c7', name: 'NadiaTS', title: 'Koci Junior', xp: 85, favoriteLang: 'typescript', coatTone: 'silver' },
  { id: 'c8', name: 'FilipK', title: 'Koci Junior', xp: 45, favoriteLang: 'javascript', coatTone: 'ash' },
  { id: 'c9', name: 'HaniaCode', title: 'Koci Junior', xp: 20, favoriteLang: 'python', coatTone: 'graphite' },
];

export const USER_TITLES: UserTitleItem[] = [
  {
    id: 'koci-junior',
    label: 'Koci Junior',
    cost: 0,
    description: 'Domyślny tytuł każdego nowego programisty.',
  },
  {
    id: 'puszysty-debuger',
    label: 'Puszysty Debuger',
    cost: 120,
    description: 'Dla tych, którzy znajdują literówki jednym spojrzeniem.',
  },
  {
    id: 'nocny-mruczek',
    label: 'Nocny Mruczek',
    cost: 180,
    description: 'Najlepsze funkcje powstają przy zgaszonym świetle.',
  },
  {
    id: 'szary-architekt',
    label: 'Szary Architekt',
    cost: 300,
    description: 'Prestiżowy tytuł mistrzów czystej architektury.',
  },
  {
    id: 'legenda-terminala',
    label: 'Legenda Terminala',
    cost: 450,
    description: 'Rzadki tytuł dla prawdziwych weteranów KotKoda.',
  },
];

export interface QuestTemplate {
  id: string;
  title: string;
  description: string;
  goal: number;
  rewardFish: number;
  metric: 'xpEarnedToday' | 'lessonsCompletedToday' | 'bestComboToday';
}

export const DAILY_QUESTS: QuestTemplate[] = [
  {
    id: 'q-xp-40',
    title: 'Zdobądź 40 XP',
    description: 'Ukończ lekcje lub szybką praktykę dzisiaj.',
    goal: 40,
    rewardFish: 20,
    metric: 'xpEarnedToday',
  },
  {
    id: 'q-lessons-2',
    title: 'Ukończ 2 lekcje',
    description: 'Przerób dowolne 2 lekcje na ścieżce.',
    goal: 2,
    rewardFish: 25,
    metric: 'lessonsCompletedToday',
  },
  {
    id: 'q-combo-4',
    title: 'Seria 4 poprawnych z rzędu',
    description: 'Odpowiedz bezbłędnie 4 razy pod rząd.',
    goal: 4,
    rewardFish: 30,
    metric: 'bestComboToday',
  },
];

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  goal: number;
  getValue: (state: {
    completedCount: number;
    longestStreak: number;
    languagesStarted: number;
    totalXp: number;
    perfectLessonsTotal: number;
    totalCorrectAnswers: number;
    bestBlitzScore: number;
    legendaryCount: number;
  }) => number;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'ach-first',
    title: 'Pierwszy krok łapką',
    description: 'Ukończ swoją pierwszą lekcję programowania.',
    goal: 1,
    getValue: (s) => s.completedCount,
  },
  {
    id: 'ach-polyglot',
    title: 'Poliglota kodu',
    description: 'Zdobywaj XP w przynajmniej 2 językach programowania.',
    goal: 2,
    getValue: (s) => s.languagesStarted,
  },
  {
    id: 'ach-streak-3',
    title: 'Rozgrzana seria',
    description: 'Utrzymaj serię nauki przez 3 dni z rzędu.',
    goal: 3,
    getValue: (s) => s.longestStreak,
  },
  {
    id: 'ach-perfect',
    title: 'Bez jednej literówki',
    description: 'Ukończ 3 lekcje ze 100% celnością.',
    goal: 3,
    getValue: (s) => s.perfectLessonsTotal,
  },
  {
    id: 'ach-xp-250',
    title: 'Łowca punktów',
    description: 'Zdobądź łącznie 250 XP.',
    goal: 250,
    getValue: (s) => s.totalXp,
  },
  {
    id: 'ach-correct-30',
    title: 'Sprawne pazurki',
    description: 'Udziel 30 poprawnych odpowiedzi.',
    goal: 30,
    getValue: (s) => s.totalCorrectAnswers,
  },
  {
    id: 'ach-blitz',
    title: 'Refleks lamparta',
    description: 'Osiągnij wynik 6 poprawnych w Wyzwaniu 60s.',
    goal: 6,
    getValue: (s) => s.bestBlitzScore,
  },
  {
    id: 'ach-legend',
    title: 'Legendarny kot',
    description: 'Ukończ przynajmniej 1 lekcję na poziomie Legendarnym.',
    goal: 1,
    getValue: (s) => s.legendaryCount,
  },
];

export const SHOP_COSTS = {
  refillHearts: 100,
  streakFreeze: 200,
  xpBoost: 150,
};

export interface StreakMilestone {
  days: number;
  rewardFish: number;
  label: string;
}

export const STREAK_MILESTONES: StreakMilestone[] = [
  { days: 7, rewardFish: 50, label: 'Tydzień nauki' },
  { days: 14, rewardFish: 100, label: 'Dwa tygodnie bez przerwy' },
  { days: 30, rewardFish: 250, label: 'Miesiąc mistrzostwa' },
];

export interface CatSnackItem {
  id: string;
  name: string;
  cost: number;
  moodGain: number;
  description: string;
}

export const CAT_SNACKS: CatSnackItem[] = [
  { id: 'snack-sprat', name: 'Szprotka', cost: 10, moodGain: 15, description: 'Mała przekąska na szybkie mruczenie.' },
  { id: 'snack-salmon', name: 'Łosoś', cost: 25, moodGain: 35, description: 'Ulubiony kawałek ryby szarego kotka.' },
  { id: 'snack-feast', name: 'Uczta', cost: 40, moodGain: 60, description: 'Świąteczna miska pełna smakołyków!' },
];
