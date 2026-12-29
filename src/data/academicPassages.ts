export * from './academicSchema';
import { ACADEMIC_PASSAGES_PART_1 } from './academicPassagesPart1';
import { ACADEMIC_PASSAGES_PART_2 } from './academicPassagesPart2';
import type { AcademicPassage } from './academicSchema';

export const BUILTIN_ACADEMIC_PASSAGES: AcademicPassage[] = [
  ...ACADEMIC_PASSAGES_PART_1,
  ...ACADEMIC_PASSAGES_PART_2,
];

export const TOTAL_BUILTIN_QUESTIONS = BUILTIN_ACADEMIC_PASSAGES.reduce(
  (sum, p) => sum + p.questions.length,
  0
);
