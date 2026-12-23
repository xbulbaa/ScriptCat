import { Exercise, LanguageCourse, LanguageId, LessonNode, Unit } from '../types';
import { pythonCourse } from './courses/python';
import { pythonExtraUnits } from './courses/pythonExtra';
import { javascriptCourse } from './courses/javascript';
import { javascriptExtraUnits } from './courses/javascriptExtra';
import { typescriptCourse } from './courses/typescript';
import { typescriptExtraUnits } from './courses/typescriptExtra';
import { webCourse } from './courses/web';
import { webExtraUnits } from './courses/webExtra';
import { sqlCourse } from './courses/sql';
import { sqlExtraUnits } from './courses/sqlExtra';
import { cppCourse } from './courses/cpp';
import { javaCourse } from './courses/java';
import { csharpCourse } from './courses/csharp';

const fullPython: LanguageCourse = {
  ...pythonCourse,
  units: [...pythonCourse.units, ...pythonExtraUnits],
};
const fullJavascript: LanguageCourse = {
  ...javascriptCourse,
  units: [...javascriptCourse.units, ...javascriptExtraUnits],
};
const fullTypescript: LanguageCourse = {
  ...typescriptCourse,
  units: [...typescriptCourse.units, ...typescriptExtraUnits],
};
const fullWeb: LanguageCourse = {
  ...webCourse,
  units: [...webCourse.units, ...webExtraUnits],
};
const fullSql: LanguageCourse = {
  ...sqlCourse,
  units: [...sqlCourse.units, ...sqlExtraUnits],
};

export const COURSES: Record<LanguageId, LanguageCourse> = {
  python: fullPython,
  javascript: fullJavascript,
  typescript: fullTypescript,
  web: fullWeb,
  sql: fullSql,
  cpp: cppCourse,
  java: javaCourse,
  csharp: csharpCourse,
};

export const COURSE_LIST: LanguageCourse[] = [
  fullPython,
  fullJavascript,
  fullTypescript,
  fullWeb,
  fullSql,
  cppCourse,
  javaCourse,
  csharpCourse,
];

export function getCourseLessonNodes(languageId: LanguageId): LessonNode[] {
  return COURSES[languageId].units.flatMap((u) => u.nodes);
}

export function getPlayableLessonNodes(languageId: LanguageId): LessonNode[] {
  return getCourseLessonNodes(languageId).filter((n) => n.kind !== 'chest');
}

export function getAllExercisesForLanguage(languageId: LanguageId): Exercise[] {
  return COURSES[languageId].units
    .flatMap((u) => u.nodes)
    .flatMap((n) => n.exercises);
}

export function findLessonById(languageId: LanguageId, lessonId: string): { unit: Unit; node: LessonNode } | null {
  for (const unit of COURSES[languageId].units) {
    const node = unit.nodes.find((n) => n.id === lessonId);
    if (node) return { unit, node };
  }
  return null;
}

export function getLanguageCompletionStats(languageId: LanguageId, completedLessons: Record<string, number>) {
  const playable = getPlayableLessonNodes(languageId);
  const done = playable.filter((n) => (completedLessons[n.id] ?? 0) > 0).length;
  const percent = playable.length > 0 ? Math.round((done / playable.length) * 100) : 0;
  return { done, total: playable.length, percent };
}
