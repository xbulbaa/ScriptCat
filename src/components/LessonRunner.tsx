import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Fish,
  Flame,
  Heart,
  Lightbulb,
  RotateCcw,
  Target,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import { ActiveLessonSession, Exercise, MatchPair } from '../types';
import {
  playCompleteSound,
  playCorrectSound,
  playTapSound,
  playWrongSound,
} from '../utils/sound';
import { highlightLine, normalizeCodeAnswer } from '../utils/syntax';
import { CatLogo } from './CatLogo';
import { SyntaxBlock } from './SyntaxBlock';

interface LessonRunnerProps {
  session: ActiveLessonSession;
  hearts: number;
  maxHearts: number;
  soundEnabled: boolean;
  animationsEnabled: boolean;
  isXpBoostActive: boolean;
  fish: number;
  onLoseHeart: () => void;
  onRecordMistake: (exercise: Exercise) => void;
  onResolveMistake: (exerciseId: string) => void;
  onComplete: (stats: {
    earnedXp: number;
    correctFirstTry: number;
    totalExercises: number;
    maxCombo: number;
    perfect: boolean;
    blitzScore?: number;
  }) => void;
  onExit: () => void;
  onRefillHearts: () => boolean;
  onGoToShop: () => void;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function LessonRunner({
  session,
  hearts,
  maxHearts,
  soundEnabled,
  animationsEnabled,
  isXpBoostActive,
  fish,
  onLoseHeart,
  onRecordMistake,
  onResolveMistake,
  onComplete,
  onExit,
  onRefillHearts,
  onGoToShop,
}: LessonRunnerProps) {
  const [queue, setQueue] = useState<Exercise[]>(() => session.exercises);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const initialTotal = session.exercises.length;
  const isBlitz = session.mode === 'blitz';
  const isLegendary = session.mode === 'legendary';
  const isHeartRecovery = session.mode === 'heart_recovery';

  // Answer state
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [selectedTokens, setSelectedTokens] = useState<number[]>([]);
  const [blankValue, setBlankValue] = useState('');
  const [typeValue, setTypeValue] = useState('');
  const [bugLineIdx, setBugLineIdx] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);

  // Match pairs state
  const [matchedIds, setMatchedIds] = useState<Set<string>>(new Set());
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [selectedRightId, setSelectedRightId] = useState<string | null>(null);
  const [wrongPairFlash, setWrongPairFlash] = useState<[string, string] | null>(null);

  // Feedback & session tracking
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [feedbackSolution, setFeedbackSolution] = useState<string | null>(null);
  const [mistakeIds, setMistakeIds] = useState<Set<string>>(new Set());
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctFirstTry, setCorrectFirstTry] = useState(0);
  const [blitzScore, setBlitzScore] = useState(0);
  const [blitzTimeLeft, setBlitzTimeLeft] = useState(60);
  const [exitConfirm, setExitConfirm] = useState(false);
  const [heartShake, setHeartShake] = useState(false);
  const [outOfHearts, setOutOfHearts] = useState(false);
  const [finished, setFinished] = useState(false);
  const [legendaryFailed, setLegendaryFailed] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  const hasSavedCompletion = useRef(false);
  const currentExercise = queue[currentIdx] ?? null;

  // Shuffled choices for code_blocks and match_pairs per current step
  const shuffledTokenIndices = useMemo(() => {
    if (!currentExercise || currentExercise.type !== 'code_blocks') return [];
    return shuffleArray(currentExercise.tokens.map((_, i) => i));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIdx, currentExercise?.id]);

  const matchColumns = useMemo((): { left: MatchPair[]; right: MatchPair[] } => {
    if (!currentExercise || currentExercise.type !== 'match_pairs') {
      return { left: [], right: [] };
    }
    return {
      left: shuffleArray(currentExercise.pairs),
      right: shuffleArray(currentExercise.pairs),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIdx, currentExercise?.id]);

  // Blitz timer
  useEffect(() => {
    if (!isBlitz || finished) return;
    if (blitzTimeLeft <= 0) {
      finishLesson(blitzScore);
      return;
    }
    const id = window.setInterval(() => {
      setBlitzTimeLeft((t) => Math.max(0, t - 1));
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isBlitz, blitzTimeLeft, finished, blitzScore]);

  const resetInputs = () => {
    setSelectedOption(null);
    setSelectedTokens([]);
    setBlankValue('');
    setTypeValue('');
    setBugLineIdx(null);
    setShowHint(false);
    setMatchedIds(new Set());
    setSelectedLeftId(null);
    setSelectedRightId(null);
    setWrongPairFlash(null);
    setFeedback('idle');
    setFeedbackSolution(null);
  };

  const finishLesson = (overrideBlitzScore?: number) => {
    if (hasSavedCompletion.current) return;
    hasSavedCompletion.current = true;
    const secs = Math.max(1, Math.round((Date.now() - session.startedAt) / 1000));
    setElapsedSec(secs);
    setFinished(true);
    playCompleteSound(soundEnabled);

    const perfect = mistakeIds.size === 0;
    const comboBonus = maxCombo >= 3 ? 5 : 0;
    const earnedXp = isBlitz
      ? Math.max(10, (overrideBlitzScore ?? blitzScore) * 4)
      : session.xpReward + comboBonus + (perfect ? 5 : 0);

    onComplete({
      earnedXp,
      correctFirstTry,
      totalExercises: initialTotal,
      maxCombo,
      perfect,
      blitzScore: isBlitz ? (overrideBlitzScore ?? blitzScore) : undefined,
    });
  };

  const canCheck = (() => {
    if (!currentExercise || feedback !== 'idle') return false;
    switch (currentExercise.type) {
      case 'multiple_choice':
        return selectedOption !== null;
      case 'code_blocks':
        return selectedTokens.length > 0;
      case 'fill_blank':
        return blankValue.trim().length > 0;
      case 'type_code':
        return typeValue.trim().length > 0;
      case 'find_bug':
        return bugLineIdx !== null;
      case 'match_pairs':
        return matchedIds.size === currentExercise.pairs.length;
    }
  })();

  const handleCorrect = () => {
    const nextCombo = combo + 1;
    setCombo(nextCombo);
    setMaxCombo((m) => Math.max(m, nextCombo));
    playCorrectSound(soundEnabled, nextCombo);

    if (currentExercise && !mistakeIds.has(currentExercise.id)) {
      setCorrectFirstTry((c) => c + 1);
      if (session.mode === 'mistakes') {
        onResolveMistake(currentExercise.id);
      }
    }
    if (isBlitz) {
      setBlitzScore((s) => s + 1);
    }
    setFeedback('correct');
    setFeedbackSolution(null);
  };

  const handleWrong = (solutionText: string) => {
    playWrongSound(soundEnabled);
    setCombo(0);
    setFeedback('wrong');
    setFeedbackSolution(solutionText);

    if (currentExercise) {
      setMistakeIds((prev) => new Set(prev).add(currentExercise.id));
      onRecordMistake(currentExercise);
      // Re-queue wrong answer at the end (classic Duolingo loop!) unless blitz/legendary
      if (!isBlitz && !isLegendary) {
        setQueue((prev) => [...prev, currentExercise]);
      }
    }

    if (isLegendary) {
      setLegendaryFailed(true);
      return;
    }

    if (!isHeartRecovery && !isBlitz) {
      onLoseHeart();
      setHeartShake(true);
      window.setTimeout(() => setHeartShake(false), 400);
      if (hearts <= 1) {
        // Trigger out-of-hearts prompt after seeing feedback
      }
    }
  };

  const checkAnswer = () => {
    if (!currentExercise || !canCheck) return;

    if (currentExercise.type === 'multiple_choice') {
      if (selectedOption === currentExercise.correctIndex) handleCorrect();
      else handleWrong(currentExercise.options[currentExercise.correctIndex]);
    } else if (currentExercise.type === 'code_blocks') {
      const built = selectedTokens.map((i) => currentExercise.tokens[i]);
      const builtNorm = normalizeCodeAnswer(built.join(' '));
      const expectedNorm = normalizeCodeAnswer(currentExercise.correctOrder.join(' '));
      const accepted = (currentExercise.acceptedOutputs ?? []).map(normalizeCodeAnswer);
      if (builtNorm === expectedNorm || accepted.includes(builtNorm)) {
        handleCorrect();
      } else {
        handleWrong(currentExercise.correctOrder.join(' '));
      }
    } else if (currentExercise.type === 'fill_blank') {
      const userNorm = normalizeCodeAnswer(blankValue);
      const valid = [currentExercise.answer, ...(currentExercise.acceptedAnswers ?? [])].map(normalizeCodeAnswer);
      if (valid.includes(userNorm)) handleCorrect();
      else handleWrong(currentExercise.answer);
    } else if (currentExercise.type === 'type_code') {
      const userNorm = normalizeCodeAnswer(typeValue);
      const valid = [currentExercise.answer, ...(currentExercise.acceptedAnswers ?? [])].map(normalizeCodeAnswer);
      if (valid.includes(userNorm)) handleCorrect();
      else handleWrong(currentExercise.answer);
    } else if (currentExercise.type === 'find_bug') {
      if (bugLineIdx === currentExercise.bugLineIndex) handleCorrect();
      else handleWrong(`Linia ${currentExercise.bugLineIndex + 1}: ${currentExercise.fixedLine}`);
    } else if (currentExercise.type === 'match_pairs') {
      handleCorrect();
    }
  };

  const handleContinue = () => {
    if (legendaryFailed) {
      onExit();
      return;
    }
    if (!isHeartRecovery && !isBlitz && hearts <= 0 && feedback === 'wrong') {
      setOutOfHearts(true);
      return;
    }
    const wasCorrect = feedback === 'correct';
    if (wasCorrect) {
      setCompletedCount((c) => c + 1);
    }
    const nextIdx = currentIdx + 1;
    if (isBlitz && nextIdx >= queue.length) {
      setQueue((prev) => [...prev, ...shuffleArray(session.exercises)]);
      setCurrentIdx(nextIdx);
      resetInputs();
      return;
    }
    if (nextIdx >= queue.length) {
      finishLesson();
      return;
    }
    setCurrentIdx(nextIdx);
    resetInputs();
  };

  const handleSkip = () => {
    if (!currentExercise || feedback !== 'idle') return;
    if (isBlitz) {
      const nextIdx = currentIdx + 1;
      if (nextIdx >= queue.length) {
        setQueue((prev) => [...prev, ...shuffleArray(session.exercises)]);
      }
      setCurrentIdx(nextIdx);
      resetInputs();
      return;
    }
    setQueue((prev) => [...prev, currentExercise]);
    setCurrentIdx((i) => i + 1);
    resetInputs();
  };

  // Match pair click logic
  const tryMatchPair = (leftId: string | null, rightId: string | null) => {
    if (!leftId || !rightId || !currentExercise || currentExercise.type !== 'match_pairs') return;
    if (leftId === rightId) {
      playTapSound(soundEnabled);
      const nextMatched = new Set(matchedIds).add(leftId);
      setMatchedIds(nextMatched);
      setSelectedLeftId(null);
      setSelectedRightId(null);
      if (nextMatched.size === currentExercise.pairs.length) {
        handleCorrect();
      }
    } else {
      playWrongSound(soundEnabled);
      setWrongPairFlash([leftId, rightId]);
      window.setTimeout(() => {
        setWrongPairFlash(null);
        setSelectedLeftId(null);
        setSelectedRightId(null);
      }, 360);
    }
  };

  // Keyboard shortcuts (Enter to check/continue, 1-4 to pick multiple choice on desktop)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (finished || exitConfirm || outOfHearts) return;
      const target = e.target as HTMLElement | null;
      const isTyping = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');

      if (!isTyping && feedback === 'idle' && currentExercise?.type === 'multiple_choice') {
        const num = Number(e.key);
        if (num >= 1 && num <= currentExercise.options.length) {
          e.preventDefault();
          playTapSound(soundEnabled);
          setSelectedOption(num - 1);
          return;
        }
      }

      if (e.key !== 'Enter') return;
      if (feedback === 'idle' && canCheck) {
        e.preventDefault();
        checkAnswer();
      } else if (feedback !== 'idle') {
        e.preventDefault();
        handleContinue();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // Celebration / Complete screen
  if (finished) {
    const accuracy = initialTotal > 0 ? Math.round((correctFirstTry / initialTotal) * 100) : 100;
    const baseEarned = isBlitz
      ? Math.max(10, blitzScore * 4)
      : session.xpReward + (maxCombo >= 3 ? 5 : 0) + (mistakeIds.size === 0 ? 5 : 0);
    const totalShownXp = isXpBoostActive ? baseEarned * 2 : baseEarned;
    const fishEarned = mistakeIds.size === 0 ? 15 : 8;

    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#eef0f4] dark:bg-[#0e1015] p-6 overflow-hidden">
        {/* Subtle grey/silver/amber confetti */}
        {animationsEnabled && (
          <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
            {Array.from({ length: 24 }).map((_, i) => (
              <span
                key={i}
                className="animate-confetti absolute top-0 w-2.5 h-2.5 rounded-sm"
                style={{
                  left: `${(i * 4.3) % 100}%`,
                  backgroundColor: i % 4 === 0 ? '#fbbf24' : i % 3 === 0 ? '#cbd5e1' : i % 2 === 0 ? '#64748b' : '#4ade80',
                  animationDuration: `${2.2 + (i % 5) * 0.4}s`,
                  animationDelay: `${(i % 6) * 0.1}s`,
                }}
              />
            ))}
          </div>
        )}

        <div className="relative z-10 w-full max-w-md flex flex-col items-center text-center animate-pop-in">
          <CatLogo size={112} mood="happy" className="shadow-2xl mb-6" />
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#181b22] dark:text-[#f3f5f8]">
            {isBlitz ? 'Czas minął! Świetny wynik!' : isHeartRecovery ? 'Serce odzyskane!' : 'Lekcja ukończona!'}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#5e6574] dark:text-[#9ba2b2]">
            {mistakeIds.size === 0
              ? 'Bez ani jednej pomyłki. Kot jest zachwycony!'
              : 'Świetna robota — każdy błąd przybliża Cię do mistrzostwa.'}
          </p>

          <div className="mt-8 w-full grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-[#d0d5df] dark:border-[#2a2f3d] bg-white dark:bg-[#171a22] p-4">
              <div className="flex items-center justify-center gap-1 text-xs font-bold text-[#666d7c] dark:text-[#9299a8]">
                <Zap className="w-3.5 h-3.5 text-[#f59e0b]" />
                XP
              </div>
              <div className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-[#181b22] dark:text-[#f2f4f8]">
                +{totalShownXp}
              </div>
            </div>

            <div className="rounded-2xl border border-[#d0d5df] dark:border-[#2a2f3d] bg-white dark:bg-[#171a22] p-4">
              <div className="flex items-center justify-center gap-1 text-xs font-bold text-[#666d7c] dark:text-[#9299a8]">
                <Target className="w-3.5 h-3.5 text-[#4ade80]" />
                {isBlitz ? 'Wynik' : 'Celność'}
              </div>
              <div className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-[#181b22] dark:text-[#f2f4f8]">
                {isBlitz ? blitzScore : `${accuracy}%`}
              </div>
            </div>

            <div className="rounded-2xl border border-[#d0d5df] dark:border-[#2a2f3d] bg-white dark:bg-[#171a22] p-4">
              <div className="flex items-center justify-center gap-1 text-xs font-bold text-[#666d7c] dark:text-[#9299a8]">
                <Fish className="w-3.5 h-3.5 text-[#9fb3c8]" />
                Rybki
              </div>
              <div className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-[#181b22] dark:text-[#f2f4f8]">
                +{fishEarned}
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 text-xs font-mono tabular-nums text-[#676e7d] dark:text-[#8f96a6]">
            <Clock className="w-3.5 h-3.5" />
            <span>Czas: {Math.floor(elapsedSec / 60)}:{String(elapsedSec % 60).padStart(2, '0')}</span>
            {maxCombo >= 2 && (
              <>
                <span aria-hidden="true">·</span>
                <span>Najlepsza seria: {maxCombo}</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onExit}
            className="btn-3d mt-8 w-full py-3.5 rounded-xl bg-[#272b36] text-white border-b-[4px] border-[#111318] dark:bg-[#d7dbe4] dark:text-[#111318] dark:border-[#8e94a4] text-base font-extrabold cursor-pointer"
          >
            Kontynuuj
          </button>
        </div>
      </div>
    );
  }

  const progressPct = isBlitz
    ? Math.max(0, Math.min(100, (blitzTimeLeft / 60) * 100))
    : Math.min(100, Math.round((completedCount / Math.max(1, initialTotal)) * 100));

  const mascotMood =
    feedback === 'correct' ? 'happy' : feedback === 'wrong' ? 'sad' : 'idle';
  const mascotLine =
    feedback === 'correct'
      ? combo >= 3
        ? `Seria ${combo} z rzędu! Niesamowite!`
        : 'Świetna robota!'
      : feedback === 'wrong'
      ? 'Nic nie szkodzi — przećwiczysz to jeszcze raz.'
      : isLegendary
      ? 'Tryb legendarny: jeden błąd kończy podejście.'
      : 'Przeanalizuj uważnie i wybierz odpowiedź.';

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#f2f4f7] dark:bg-[#0e1015]">
      {/* Top Progress Header */}
      <header className="w-full max-w-4xl mx-auto px-4 sm:px-6 pt-[env(safe-area-inset-top)] min-h-16 sm:min-h-20 flex items-center gap-4 shrink-0">
        <button
          type="button"
          onClick={() => setExitConfirm(true)}
          className="p-2 rounded-xl text-[#666d7c] hover:bg-[#e2e5ec] dark:text-[#969dac] dark:hover:bg-[#1e222b] cursor-pointer"
          aria-label="Wyjdź z lekcji"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="flex-1 h-3.5 rounded-full bg-[#dce0e8] dark:bg-[#232732] overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isBlitz ? 'bg-[#f59e0b]' : 'bg-[#4b5160] dark:bg-[#cfd4df]'
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {isBlitz ? (
          <div className="flex items-center gap-1.5 font-mono text-sm font-extrabold tabular-nums text-[#d97706] dark:text-[#fbbf24] shrink-0">
            <Clock className="w-5 h-5" />
            {blitzTimeLeft}s
          </div>
        ) : (
          <div className={`flex items-center gap-1.5 shrink-0 ${heartShake ? 'animate-shake-soft' : ''}`}>
            <Heart className="w-5 h-5 text-[#e11d48] fill-[#e11d48] dark:text-[#fb7185] dark:fill-[#fb7185]" />
            <span className="font-mono text-sm font-extrabold tabular-nums text-[#181b22] dark:text-[#f2f4f8]">
              {isHeartRecovery ? '∞' : hearts}
            </span>
          </div>
        )}
      </header>

      {/* Main Exercise Area */}
      <main className="flex-1 overflow-y-auto px-4 sm:px-6 pb-8">
        {currentExercise && (
          <div key={`${currentIdx}-${currentExercise.id}`} className="w-full max-w-2xl mx-auto pt-4 sm:pt-8 animate-pop-in">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-semibold text-[#666d7c] dark:text-[#8f96a6]">
                {session.title}
                {combo >= 2 && (
                  <span className="ml-2 inline-flex items-center gap-1 text-[#d97706] dark:text-[#fbbf24]">
                    <Flame className="w-3.5 h-3.5 fill-current" />
                    {combo} z rzędu
                  </span>
                )}
              </span>
              {currentExercise.hint && (
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#525969] hover:text-[#181b22] dark:text-[#a2a8b8] dark:hover:text-white cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  Podpowiedź
                </button>
              )}
            </div>

            <h1 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#181b22] dark:text-[#f3f5f8] leading-tight">
              {currentExercise.prompt}
            </h1>

            {/* Cat Mascot Row */}
            <div className="mt-5 mb-6 flex items-center gap-3.5">
              <CatLogo size={54} mood={mascotMood} />
              <div className="rounded-2xl border border-[#d0d5df] dark:border-[#2c3140] bg-white dark:bg-[#161922] px-4 py-2.5 text-sm text-[#39404f] dark:text-[#cfd4df]">
                {mascotLine}
              </div>
            </div>

            {showHint && currentExercise.hint && (
              <div className="mb-5 rounded-xl border border-[#cbd0da] dark:border-[#343a49] bg-[#e9ecf2] dark:bg-[#1c202a] px-4 py-3 text-sm text-[#3c4352] dark:text-[#c7ccd8]">
                {currentExercise.hint}
              </div>
            )}

            {/* MULTIPLE CHOICE */}
            {currentExercise.type === 'multiple_choice' && (
              <div className="space-y-4">
                {currentExercise.code && (
                  <SyntaxBlock code={currentExercise.code} languageId={session.languageId} />
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentExercise.options.map((opt, idx) => {
                    const isSelected = selectedOption === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={feedback !== 'idle'}
                        onClick={() => {
                          playTapSound(soundEnabled);
                          setSelectedOption(idx);
                        }}
                        className={`btn-3d flex items-center gap-3 p-4 rounded-xl border-2 text-left text-sm sm:text-[15px] font-semibold cursor-pointer ${
                          isSelected
                            ? 'border-[#3c4252] bg-[#e3e7ef] text-[#111318] dark:border-[#cfd4df] dark:bg-[#272c3a] dark:text-white'
                            : 'border-[#d0d5df] bg-white text-[#242934] hover:bg-[#f0f2f6] dark:border-[#282d3b] dark:bg-[#171a22] dark:text-[#d5d9e2] dark:hover:bg-[#1f232e]'
                        }`}
                      >
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg border border-current/25 font-mono text-xs shrink-0">
                          {idx + 1}
                        </span>
                        <span className="break-words">{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* CODE BLOCKS (WORD BANK) */}
            {currentExercise.type === 'code_blocks' && (
              <div className="space-y-6">
                {currentExercise.contextCode && (
                  <SyntaxBlock code={currentExercise.contextCode} languageId={session.languageId} />
                )}

                {/* Built line area */}
                <div className="min-h-[78px] rounded-2xl border-2 border-dashed border-[#c2c8d4] dark:border-[#343a49] bg-white dark:bg-[#14171f] p-4 flex flex-wrap items-center gap-2.5">
                  {selectedTokens.length === 0 ? (
                    <span className="text-sm text-[#8a91a1] dark:text-[#636a7a]">
                      Klikaj klocki poniżej, aby ułożyć poprawną linię kodu...
                    </span>
                  ) : (
                    selectedTokens.map((tokIdx) => (
                      <button
                        key={tokIdx}
                        type="button"
                        disabled={feedback !== 'idle'}
                        onClick={() => {
                          playTapSound(soundEnabled);
                          setSelectedTokens((prev) => prev.filter((i) => i !== tokIdx));
                        }}
                        className="btn-3d px-3.5 py-2 rounded-xl border border-[#b4bcc9] border-b-[3px] bg-[#e9ecf2] font-mono text-sm font-semibold text-[#181b22] dark:border-[#4b5163] dark:bg-[#272c3a] dark:text-[#f2f4f8] cursor-pointer"
                      >
                        {currentExercise.tokens[tokIdx]}
                      </button>
                    ))
                  )}
                </div>

                {/* Token pool */}
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  {shuffledTokenIndices.map((tokIdx) => {
                    const used = selectedTokens.includes(tokIdx);
                    return (
                      <button
                        key={tokIdx}
                        type="button"
                        disabled={used || feedback !== 'idle'}
                        onClick={() => {
                          playTapSound(soundEnabled);
                          setSelectedTokens((prev) => [...prev, tokIdx]);
                        }}
                        className={`px-3.5 py-2 rounded-xl border border-b-[3px] font-mono text-sm font-semibold transition-all ${
                          used
                            ? 'bg-[#dde1e8] border-[#cfd4de] text-transparent dark:bg-[#181b23] dark:border-[#222631] cursor-default'
                            : 'btn-3d bg-white border-[#c3c9d4] text-[#1f242f] hover:bg-[#f0f2f6] dark:bg-[#1d212b] dark:border-[#363c4d] dark:text-[#e7eaf0] cursor-pointer'
                        }`}
                      >
                        {currentExercise.tokens[tokIdx]}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* FILL BLANK */}
            {currentExercise.type === 'fill_blank' && (
              <div className="space-y-5">
                <div className="rounded-xl border border-[#2a2e38] bg-[#13151b] p-5 font-mono text-sm sm:text-base leading-loose text-[#e5e7eb] overflow-x-auto">
                  {currentExercise.codeTemplate.split('\n').map((line, lineIdx) => {
                    const parts = line.split('___');
                    return (
                      <div key={lineIdx} className="whitespace-pre flex items-center flex-wrap">
                        {parts.map((part, pIdx) => (
                          <span key={pIdx} className="inline-flex items-center">
                            <span>{highlightLine(part, session.languageId)}</span>
                            {pIdx < parts.length - 1 && (
                              <span className="inline-flex items-center justify-center min-w-[74px] px-2.5 py-0.5 mx-1 rounded-md border-2 border-[#7b8294] bg-[#232732] text-[#f3f5f8] font-bold">
                                {blankValue || '?'}
                              </span>
                            )}
                          </span>
                        ))}
                      </div>
                    );
                  })}
                </div>

                {currentExercise.options ? (
                  <div className="grid grid-cols-2 gap-3">
                    {currentExercise.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        disabled={feedback !== 'idle'}
                        onClick={() => {
                          playTapSound(soundEnabled);
                          setBlankValue(opt);
                        }}
                        className={`btn-3d py-3 px-4 rounded-xl border-2 font-mono text-sm font-bold cursor-pointer ${
                          blankValue === opt
                            ? 'border-[#3c4252] bg-[#e3e7ef] text-[#111318] dark:border-[#cfd4df] dark:bg-[#272c3a] dark:text-white'
                            : 'border-[#d0d5df] bg-white text-[#232732] dark:border-[#2a2f3e] dark:bg-[#171a22] dark:text-[#d5d9e2]'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                ) : (
                  <input
                    type="text"
                    value={blankValue}
                    onChange={(e) => setBlankValue(e.target.value)}
                    disabled={feedback !== 'idle'}
                    placeholder="Wpisz brakujący fragment..."
                    className="w-full rounded-xl border-2 border-[#c6ccd6] dark:border-[#323848] bg-white dark:bg-[#151821] px-4 py-3 font-mono text-sm text-[#181b22] dark:text-[#f2f4f8] focus:outline-none focus:border-[#6f7687]"
                  />
                )}
              </div>
            )}

            {/* MATCH PAIRS */}
            {currentExercise.type === 'match_pairs' && (
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="flex flex-col gap-3">
                  {matchColumns.left.map((pair) => {
                    const matched = matchedIds.has(pair.id);
                    const selected = selectedLeftId === pair.id;
                    const flashing = wrongPairFlash?.[0] === pair.id;
                    return (
                      <button
                        key={pair.id}
                        type="button"
                        disabled={matched || feedback !== 'idle'}
                        onClick={() => {
                          playTapSound(soundEnabled);
                          setSelectedLeftId(pair.id);
                          tryMatchPair(pair.id, selectedRightId);
                        }}
                        className={`btn-3d p-3.5 rounded-xl border-2 font-mono text-sm font-bold text-center transition-all ${
                          matched
                            ? 'border-[#22c55e]/30 bg-[#22c55e]/10 text-[#666d7c] dark:text-[#666d7c] opacity-55 cursor-default'
                            : flashing
                            ? 'border-[#ef4444] bg-[#ef4444]/15 text-[#ef4444] animate-shake-soft'
                            : selected
                            ? 'border-[#3c4252] bg-[#e3e7ef] text-[#111318] dark:border-[#cfd4df] dark:bg-[#2a3040] dark:text-white cursor-pointer'
                            : 'border-[#d0d5df] bg-white text-[#1f242e] dark:border-[#2a2f3e] dark:bg-[#171a22] dark:text-[#e5e8ef] cursor-pointer'
                        }`}
                      >
                        {pair.left}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-col gap-3">
                  {matchColumns.right.map((pair) => {
                    const matched = matchedIds.has(pair.id);
                    const selected = selectedRightId === pair.id;
                    const flashing = wrongPairFlash?.[1] === pair.id;
                    return (
                      <button
                        key={pair.id}
                        type="button"
                        disabled={matched || feedback !== 'idle'}
                        onClick={() => {
                          playTapSound(soundEnabled);
                          setSelectedRightId(pair.id);
                          tryMatchPair(selectedLeftId, pair.id);
                        }}
                        className={`btn-3d p-3.5 rounded-xl border-2 text-sm font-semibold text-center transition-all ${
                          matched
                            ? 'border-[#22c55e]/30 bg-[#22c55e]/10 text-[#666d7c] opacity-55 cursor-default'
                            : flashing
                            ? 'border-[#ef4444] bg-[#ef4444]/15 text-[#ef4444] animate-shake-soft'
                            : selected
                            ? 'border-[#3c4252] bg-[#e3e7ef] text-[#111318] dark:border-[#cfd4df] dark:bg-[#2a3040] dark:text-white cursor-pointer'
                            : 'border-[#d0d5df] bg-white text-[#1f242e] dark:border-[#2a2f3e] dark:bg-[#171a22] dark:text-[#e5e8ef] cursor-pointer'
                        }`}
                      >
                        {pair.right}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* FIND BUG */}
            {currentExercise.type === 'find_bug' && (
              <div className="rounded-2xl border border-[#2a2e38] bg-[#13151b] overflow-hidden">
                <div className="px-4 py-2 border-b border-[#222630] bg-[#181b23] text-xs font-medium text-[#8b91a0]">
                  Kliknij linijkę zawierającą błąd
                </div>
                <div className="p-2 flex flex-col gap-1">
                  {currentExercise.lines.map((line, idx) => {
                    const selected = bugLineIdx === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={feedback !== 'idle'}
                        onClick={() => {
                          playTapSound(soundEnabled);
                          setBugLineIdx(idx);
                        }}
                        className={`w-full flex items-center text-left px-3 py-2.5 rounded-lg font-mono text-sm transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#363d4f] text-white ring-2 ring-[#cfd4df]/60'
                            : 'hover:bg-[#1f232e]'
                        }`}
                      >
                        <span className="w-6 shrink-0 text-[#5c6374] select-none">{idx + 1}</span>
                        <span className="whitespace-pre">{highlightLine(line, session.languageId)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TYPE CODE */}
            {currentExercise.type === 'type_code' && (
              <div className="space-y-4">
                {currentExercise.contextCode && (
                  <SyntaxBlock code={currentExercise.contextCode} languageId={session.languageId} />
                )}
                <div className="rounded-2xl border-2 border-[#c6ccd6] dark:border-[#303645] bg-[#13151b] p-4 focus-within:border-[#8e95a6]">
                  <div className="text-[11px] font-mono text-[#7c8393] mb-2">
                    Edytor · {session.languageId.toUpperCase()}
                  </div>
                  <input
                    type="text"
                    value={typeValue}
                    onChange={(e) => setTypeValue(e.target.value)}
                    disabled={feedback !== 'idle'}
                    autoFocus
                    placeholder={currentExercise.placeholder ?? 'Wpisz kod...'}
                    className="w-full bg-transparent font-mono text-base text-[#f2f4f8] placeholder:text-[#565d6e] focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Bottom Feedback / Action Footer */}
      <footer
        className={`shrink-0 border-t-2 px-4 sm:px-6 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:py-6 transition-colors ${
          feedback === 'correct'
            ? 'bg-[#e6f7ed] border-[#86efac] dark:bg-[#11241b] dark:border-[#24593d]'
            : feedback === 'wrong'
            ? 'bg-[#fdecec] border-[#fca5a5] dark:bg-[#281519] dark:border-[#622b36]'
            : 'bg-[#f7f8fa] border-[#d4d8df] dark:bg-[#12141a] dark:border-[#222631]'
        }`}
      >
        <div className="w-full max-w-4xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {feedback === 'idle' ? (
            <>
              <button
                type="button"
                onClick={handleSkip}
                className="btn-3d px-6 py-3 rounded-xl border-2 border-[#c8ced9] text-[#555c6b] hover:bg-[#ebedf2] dark:border-[#2d3240] dark:text-[#969dac] dark:hover:bg-[#1b1e26] text-sm font-extrabold cursor-pointer"
              >
                Pomiń
              </button>
              <button
                type="button"
                disabled={!canCheck}
                onClick={checkAnswer}
                className={`btn-3d px-8 py-3 rounded-xl text-sm font-extrabold border-b-[4px] ${
                  canCheck
                    ? 'bg-[#272b36] text-white border-[#111318] dark:bg-[#d7dbe4] dark:text-[#111318] dark:border-[#8e94a4] cursor-pointer'
                    : 'bg-[#cfd4de] text-[#8c93a3] border-[#b7becb] dark:bg-[#222631] dark:text-[#586071] dark:border-[#181b23] cursor-not-allowed'
                }`}
              >
                Sprawdź
              </button>
            </>
          ) : feedback === 'correct' ? (
            <>
              <div className="flex items-start gap-3 animate-slide-up-drawer">
                <CheckCircle2 className="w-8 h-8 text-[#16a34a] dark:text-[#4ade80] shrink-0 mt-0.5" />
                <div>
                  <div className="font-display text-lg font-extrabold text-[#15803d] dark:text-[#4ade80]">
                    {combo >= 3 ? `Świetnie! ${combo} z rzędu!` : 'Poprawna odpowiedź!'}
                  </div>
                  <p className="text-sm text-[#1e4d33] dark:text-[#b9e6c9] mt-0.5">
                    {currentExercise?.explanation}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleContinue}
                className="btn-3d px-8 py-3 rounded-xl bg-[#16a34a] border-b-[4px] border-[#15803d] text-white text-sm font-extrabold cursor-pointer shrink-0"
              >
                Dalej
              </button>
            </>
          ) : (
            <>
              <div className="flex items-start gap-3 animate-slide-up-drawer">
                <XCircle className="w-8 h-8 text-[#dc2626] dark:text-[#f87171] shrink-0 mt-0.5" />
                <div>
                  <div className="font-display text-lg font-extrabold text-[#b91c1c] dark:text-[#fca5a5]">
                    {legendaryFailed ? 'Błąd w trybie legendarnym!' : 'Poprawna odpowiedź:'}
                  </div>
                  {feedbackSolution && (
                    <div className="font-mono text-sm font-bold text-[#7f1d1d] dark:text-[#fee2e2] mt-0.5">
                      {feedbackSolution}
                    </div>
                  )}
                  <p className="text-xs sm:text-sm text-[#7f1d1d]/90 dark:text-[#f3c6c6] mt-1">
                    {currentExercise?.explanation}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleContinue}
                className="btn-3d px-8 py-3 rounded-xl bg-[#dc2626] border-b-[4px] border-[#991b1b] text-white text-sm font-extrabold cursor-pointer shrink-0"
              >
                {legendaryFailed ? 'Zakończ podejście' : 'Rozumiem'}
              </button>
            </>
          )}
        </div>
      </footer>

      {/* Exit Confirmation Modal */}
      {exitConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl border border-[#c6ccd6] dark:border-[#323848] bg-white dark:bg-[#171a22] p-6 text-center shadow-2xl animate-pop-in">
            <div className="flex justify-center mb-4">
              <CatLogo size={64} mood="sad" />
            </div>
            <h2 className="font-display text-xl font-extrabold text-[#181b22] dark:text-[#f2f4f8]">
              Na pewno chcesz wyjść?
            </h2>
            <p className="mt-2 text-sm text-[#5d6472] dark:text-[#989fae]">
              Postępy z tej sesji nie zostaną zapisane.
            </p>
            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setExitConfirm(false)}
                className="btn-3d w-full py-3 rounded-xl bg-[#272b36] text-white border-b-[3px] border-[#111318] dark:bg-[#d7dbe4] dark:text-[#111318] dark:border-[#8e94a4] text-sm font-extrabold cursor-pointer"
              >
                Zostań w lekcji
              </button>
              <button
                type="button"
                onClick={onExit}
                className="w-full py-2.5 rounded-xl text-sm font-bold text-[#dc2626] dark:text-[#f87171] hover:bg-[#fee2e2]/40 dark:hover:bg-[#3f1d23]/40 cursor-pointer"
              >
                Wyjdź
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Out of Hearts Modal */}
      {outOfHearts && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl border border-[#c6ccd6] dark:border-[#323848] bg-white dark:bg-[#171a22] p-6 text-center shadow-2xl animate-pop-in">
            <div className="flex justify-center mb-4">
              <Heart className="w-14 h-14 text-[#e11d48] fill-[#e11d48]/20" />
            </div>
            <h2 className="font-display text-xl font-extrabold text-[#181b22] dark:text-[#f2f4f8]">
              Skończyły się serca!
            </h2>
            <p className="mt-2 text-sm text-[#5d6472] dark:text-[#989fae]">
              Uzupełnij {maxHearts} serc za rybki albo wróć na ścieżkę i poćwicz, aby odzyskać serce za darmo.
            </p>
            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                disabled={fish < 100}
                onClick={() => {
                  const ok = onRefillHearts();
                  if (ok) {
                    setOutOfHearts(false);
                    setCurrentIdx((i) => i + 1);
                    resetInputs();
                  }
                }}
                className={`btn-3d w-full py-3 rounded-xl text-sm font-extrabold flex items-center justify-center gap-2 ${
                  fish >= 100
                    ? 'bg-[#272b36] text-white border-b-[3px] border-[#111318] dark:bg-[#d7dbe4] dark:text-[#111318] dark:border-[#8e94a4] cursor-pointer'
                    : 'bg-[#cfd4de] text-[#858c9b] dark:bg-[#232732] dark:text-[#5c6374] cursor-not-allowed'
                }`}
              >
                <Fish className="w-4 h-4" />
                Uzupełnij (100 rybek)
              </button>
              <button
                type="button"
                onClick={onGoToShop}
                className="w-full py-2.5 rounded-xl border border-[#c6ccd6] dark:border-[#323848] text-sm font-bold text-[#181b22] dark:text-[#eef0f4] cursor-pointer"
              >
                Przejdź do sklepu
              </button>
              <button
                type="button"
                onClick={onExit}
                className="w-full py-2 text-sm font-bold text-[#646b79] dark:text-[#969dac] cursor-pointer flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                Wróć na ścieżkę
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
