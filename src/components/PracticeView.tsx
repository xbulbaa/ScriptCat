import { useMemo, useState } from 'react';
import { BookOpen, Clock, Heart, RotateCcw, Search } from 'lucide-react';
import { COURSES } from '../data/curriculum';
import { LanguageId, MistakeRecord } from '../types';
import { SyntaxBlock } from './SyntaxBlock';

interface PracticeViewProps {
  languageId: LanguageId;
  hearts: number;
  maxHearts: number;
  mistakes: MistakeRecord[];
  bestBlitzScore: number;
  onStartMistakesReview: () => void;
  onStartHeartRecovery: () => void;
  onStartBlitz: () => void;
}

export function PracticeView({
  languageId,
  hearts,
  maxHearts,
  mistakes,
  bestBlitzScore,
  onStartMistakesReview,
  onStartHeartRecovery,
  onStartBlitz,
}: PracticeViewProps) {
  const course = COURSES[languageId];
  const [searchQuery, setSearchQuery] = useState('');

  const allGuideEntries = useMemo(() => {
    const list = course.units.flatMap((u) =>
      u.guidebook.map((entry) => ({
        ...entry,
        unitNumber: u.unitNumber,
        unitTitle: u.title,
      }))
    );
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.code.toLowerCase().includes(q)
    );
  }, [course, searchQuery]);

  return (
    <div className="max-w-[780px] mx-auto px-4 sm:px-6 pt-6 pb-28 md:pb-16 space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#181b22] dark:text-[#f2f4f8]">
          Praktyka i trening
        </h1>
        <p className="text-sm text-[#616876] dark:text-[#969dac] mt-1">
          Utrwalaj składnię dla kursu {course.name}, poprawiaj błędy i bij rekordy czasu.
        </p>
      </div>

      {/* Practice Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[#d4d8df] dark:border-[#252a36] bg-[#f7f8fa] dark:bg-[#151820] p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="w-11 h-11 rounded-xl bg-[#e4e7ee] dark:bg-[#222632] flex items-center justify-center mb-3">
              <RotateCcw className="w-5 h-5 text-[#373d4b] dark:text-[#cfd4df]" />
            </div>
            <h2 className="font-display text-lg font-bold text-[#181b22] dark:text-[#f2f4f8]">
              Powtórka błędów
            </h2>
            <p className="text-sm text-[#616876] dark:text-[#969dac] mt-1">
              {mistakes.length > 0
                ? `Masz ${mistakes.length} ${mistakes.length === 1 ? 'zadanie' : 'zadań'} do poprawienia.`
                : 'Świetna robota — obecnie nie masz żadnych zaległych błędów.'}
            </p>
          </div>
          <button
            type="button"
            disabled={mistakes.length === 0}
            onClick={onStartMistakesReview}
            className={`btn-3d w-full py-2.5 px-4 rounded-xl text-sm font-extrabold border-b-[3px] ${
              mistakes.length > 0
                ? 'bg-[#272b36] text-white border-[#111318] dark:bg-[#d7dbe4] dark:text-[#111318] dark:border-[#8e94a4] cursor-pointer'
                : 'bg-[#dde1e8] text-[#8d94a3] border-[#cfd4de] dark:bg-[#20242f] dark:text-[#5c6374] dark:border-[#181b23] cursor-not-allowed'
            }`}
          >
            {mistakes.length > 0 ? 'Popraw błędy (+15 XP)' : 'Brak błędów'}
          </button>
        </div>

        <div className="rounded-2xl border border-[#d4d8df] dark:border-[#252a36] bg-[#f7f8fa] dark:bg-[#151820] p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="w-11 h-11 rounded-xl bg-[#e4e7ee] dark:bg-[#222632] flex items-center justify-center mb-3">
              <Heart className="w-5 h-5 text-[#e11d48] dark:text-[#fb7185]" />
            </div>
            <h2 className="font-display text-lg font-bold text-[#181b22] dark:text-[#f2f4f8]">
              Odzyskaj serce
            </h2>
            <p className="text-sm text-[#616876] dark:text-[#969dac] mt-1">
              {hearts < maxHearts
                ? `Stan: ${hearts}/${maxHearts}. Ukończ krótką sesję, aby zyskać +1 serce.`
                : 'Masz już komplet serc, ale wciąż możesz zrobić rozgrzewkę.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onStartHeartRecovery}
            className="btn-3d w-full py-2.5 px-4 rounded-xl border border-[#c2c8d4] border-b-[3px] bg-white text-[#181b22] hover:bg-[#eef0f4] dark:border-[#394050] dark:bg-[#20242f] dark:text-[#eef0f4] dark:hover:bg-[#272c3a] text-sm font-extrabold cursor-pointer"
          >
            {hearts < maxHearts ? 'Start (+1 serce)' : 'Trening rozgrzewkowy'}
          </button>
        </div>

        <div className="sm:col-span-2 rounded-2xl border border-[#3d4352] bg-[#242834] text-[#f2f4f8] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#343a49] flex items-center justify-center shrink-0">
              <Clock className="w-6 h-6 text-[#fbbf24]" />
            </div>
            <div>
              <h2 className="font-display text-xl font-extrabold">
                Wyzwanie na czas (60 sekund)
              </h2>
              <p className="text-sm text-[#c3c8d4] mt-1">
                Rozwiąż jak najwięcej zadań z kursu {course.name} w minutę. Rekord: <span className="font-mono font-bold tabular-nums">{bestBlitzScore}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onStartBlitz}
            className="btn-3d px-6 py-3 rounded-xl bg-[#e5e8ef] text-[#111318] border-b-[3px] border-[#969dac] text-sm font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
          >
            Zagraj teraz
          </button>
        </div>
      </div>

      {/* Searchable Syntax Reference */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-display text-xl font-extrabold text-[#181b22] dark:text-[#f2f4f8] flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#616876] dark:text-[#969dac]" />
            Ściągawka: {course.name}
          </h2>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#7c8393] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Szukaj w składni..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#cfd4de] dark:border-[#2c3140] bg-white dark:bg-[#151820] text-sm text-[#181b22] dark:text-[#eef0f4] placeholder:text-[#888fa0] focus:outline-none focus:border-[#6e7586]"
            />
          </div>
        </div>

        <div className="space-y-4">
          {allGuideEntries.length === 0 ? (
            <div className="rounded-2xl border border-[#d4d8df] dark:border-[#252a36] bg-[#f7f8fa] dark:bg-[#151820] p-8 text-center text-sm text-[#666d7c] dark:text-[#8f96a6]">
              Nie znaleziono wpisów pasujących do „{searchQuery}”.
            </div>
          ) : (
            allGuideEntries.map((entry, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[#d4d8df] dark:border-[#252a36] bg-[#f7f8fa] dark:bg-[#151820] p-5 space-y-2.5"
              >
                <div className="text-xs font-medium text-[#687080] dark:text-[#8b92a2]">
                  Rozdział {entry.unitNumber} · {entry.unitTitle}
                </div>
                <h3 className="font-display text-base font-bold text-[#181b22] dark:text-[#eef0f4]">
                  {entry.title}
                </h3>
                <p className="text-sm text-[#565d6c] dark:text-[#a6adbc]">{entry.description}</p>
                <SyntaxBlock code={entry.code} languageId={languageId} showCopy />
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
