export type LanguageId = 'python' | 'javascript' | 'typescript' | 'web' | 'sql' | 'cpp' | 'java' | 'csharp';

export type NavTab = 'learn' | 'practice' | 'leaderboard' | 'quests' | 'shop' | 'profile';

export type ExerciseType =
  | 'multiple_choice'
  | 'code_blocks'
  | 'fill_blank'
  | 'match_pairs'
  | 'find_bug'
  | 'type_code';

export interface BaseExercise {
  id: string;
  type: ExerciseType;
  prompt: string;
  explanation: string;
  hint?: string;
}

export interface MultipleChoiceExercise extends BaseExercise {
  type: 'multiple_choice';
  code?: string;
  options: string[];
  correctIndex: number;
}

export interface CodeBlocksExercise extends BaseExercise {
  type: 'code_blocks';
  contextCode?: string;
  tokens: string[];
  correctOrder: string[];
  /** Alternative valid token sequences joined by single space */
  acceptedOutputs?: string[];
}

export interface FillBlankExercise extends BaseExercise {
  type: 'fill_blank';
  /** Use ___ as placeholder for the blank */
  codeTemplate: string;
  options?: string[];
  answer: string;
  acceptedAnswers?: string[];
}

export interface MatchPair {
  id: string;
  left: string;
  right: string;
}

export interface MatchPairsExercise extends BaseExercise {
  type: 'match_pairs';
  pairs: MatchPair[];
}

export interface FindBugExercise extends BaseExercise {
  type: 'find_bug';
  lines: string[];
  bugLineIndex: number;
  fixedLine: string;
}

export interface TypeCodeExercise extends BaseExercise {
  type: 'type_code';
  contextCode?: string;
  placeholder?: string;
  answer: string;
  acceptedAnswers?: string[];
}

export type Exercise =
  | MultipleChoiceExercise
  | CodeBlocksExercise
  | FillBlankExercise
  | MatchPairsExercise
  | FindBugExercise
  | TypeCodeExercise;

export type LessonNodeKind = 'lesson' | 'practice' | 'boss' | 'chest';

export interface LessonNode {
  id: string;
  kind: LessonNodeKind;
  title: string;
  subtitle: string;
  xpReward: number;
  fishReward?: number;
  exercises: Exercise[];
}

export interface GuidebookEntry {
  title: string;
  description: string;
  code: string;
  note?: string;
}

export interface Unit {
  id: string;
  sectionTitle: string;
  unitNumber: number;
  title: string;
  description: string;
  guidebook: GuidebookEntry[];
  nodes: LessonNode[];
}

export interface LanguageCourse {
  id: LanguageId;
  shortCode: string;
  name: string;
  tagline: string;
  difficulty: 'Podstawowy' | 'Średni' | 'Uniwersalny';
  accentTone: string;
  units: Unit[];
}

export interface MistakeRecord {
  id: string;
  languageId: LanguageId;
  lessonId: string;
  exercise: Exercise;
  addedAt: number;
}

export interface DailyQuestState {
  dateKey: string;
  xpEarnedToday: number;
  lessonsCompletedToday: number;
  bestComboToday: number;
  perfectLessonsToday: number;
  claimedIds: string[];
}

export interface UserTitleItem {
  id: string;
  label: string;
  cost: number;
  description: string;
}

export type CatAccessoryCategory = 'hat' | 'socks' | 'coat';

export interface CatAccessoryItem {
  id: string;
  category: CatAccessoryCategory;
  name: string;
  description: string;
  cost: number;
  primaryColor: string;
  secondaryColor: string;
}

export interface EquippedCatOutfit {
  hat: string | null;
  socks: string | null;
  coat: string | null;
}

export interface AppSettings {
  theme: 'dark' | 'light';
  soundEnabled: boolean;
  animationsEnabled: boolean;
  dailyGoalXp: 10 | 20 | 30 | 50;
}

export interface LeagueCoder {
  id: string;
  name: string;
  title: string;
  xp: number;
  favoriteLang: LanguageId;
  isUser?: boolean;
  coatTone: 'silver' | 'slate' | 'charcoal' | 'ash' | 'graphite';
}

export interface ActiveLessonSession {
  mode: 'lesson' | 'legendary' | 'mistakes' | 'heart_recovery' | 'jump_unit' | 'blitz';
  languageId: LanguageId;
  lessonId?: string;
  unitId?: string;
  title: string;
  xpReward: number;
  exercises: Exercise[];
  startedAt: number;
}

export interface UserProgressState {
  profileName: string;
  activeTitleId: string;
  ownedTitleIds: string[];
  ownedAccessories: string[];
  equippedOutfit: EquippedCatOutfit;
  catMood: number; // 0..100
  lastFedAt: number | null;
  claimedStreakMilestones: number[];
  activeLanguage: LanguageId;
  totalXp: number;
  weeklyXp: number;
  languageXp: Record<LanguageId, number>;
  fish: number; // currency (gems/coins)
  hearts: number;
  maxHearts: number;
  nextHeartAt: number | null;
  streak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  streakFreezes: number;
  xpBoostUntil: number | null;
  completedLessons: Record<string, number>; // lessonId -> times completed
  legendaryLessons: Record<string, boolean>;
  claimedChests: Record<string, boolean>;
  mistakes: MistakeRecord[];
  dailyHistory: Record<string, number>; // YYYY-MM-DD -> xp earned
  quests: DailyQuestState;
  bestBlitzScore: number;
  perfectLessonsTotal: number;
  totalCorrectAnswers: number;
  leagueIndex: number; // 0..4
  settings: AppSettings;
}
