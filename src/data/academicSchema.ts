export interface AcademicQuestion {
  id: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  difficulty: 'low' | 'medium' | 'high';
  explanation: string;
  skillTag: 'rule-extraction' | 'quantitative-model' | 'graph-table' | 'causal-logic';
}

export interface AcademicPassage {
  id: string;
  domain: string;
  title: string;
  estimatedMinutes: number;
  bodyMarkdown: string; // Supports tables & formulas
  visualSvg?: string; // Clean inline SVG diagram/chart
  questions: AcademicQuestion[];
}

const VALID_DIFFICULTIES = new Set(['low', 'medium', 'high']);
const VALID_SKILLS = new Set(['rule-extraction', 'quantitative-model', 'graph-table', 'causal-logic']);

export interface PackValidationResult {
  valid: boolean;
  passages: AcademicPassage[];
  errors: string[];
}

export function validateAcademicPack(raw: unknown): PackValidationResult {
  const errors: string[] = [];
  const items = Array.isArray(raw) ? raw : raw && typeof raw === 'object' ? [raw] : null;

  if (!items || items.length === 0) {
    return {
      valid: false,
      passages: [],
      errors: ['Input must be an AcademicPassage JSON object or a non-empty array of AcademicPassage objects.'],
    };
  }

  const seenPassageIds = new Set<string>();
  const seenQuestionIds = new Set<string>();
  const passages: AcademicPassage[] = [];

  items.forEach((entry, pIdx) => {
    const prefix = `Passage[${pIdx}]`;
    if (!entry || typeof entry !== 'object') {
      errors.push(`${prefix}: must be an object.`);
      return;
    }
    const obj = entry as Record<string, unknown>;

    if (typeof obj.id !== 'string' || obj.id.trim().length === 0) {
      errors.push(`${prefix}.id: must be a non-empty string.`);
    } else if (seenPassageIds.has(obj.id)) {
      errors.push(`${prefix}.id: duplicate passage id "${obj.id}".`);
    } else {
      seenPassageIds.add(obj.id);
    }

    if (typeof obj.domain !== 'string' || obj.domain.trim().length === 0) {
      errors.push(`${prefix}.domain: must be a non-empty string.`);
    }
    if (typeof obj.title !== 'string' || obj.title.trim().length === 0) {
      errors.push(`${prefix}.title: must be a non-empty string.`);
    }
    if (typeof obj.estimatedMinutes !== 'number' || !Number.isFinite(obj.estimatedMinutes) || obj.estimatedMinutes <= 0) {
      errors.push(`${prefix}.estimatedMinutes: must be a positive number.`);
    }
    if (typeof obj.bodyMarkdown !== 'string' || obj.bodyMarkdown.trim().length === 0) {
      errors.push(`${prefix}.bodyMarkdown: must be a non-empty string.`);
    }
    if (obj.visualSvg !== undefined && typeof obj.visualSvg !== 'string') {
      errors.push(`${prefix}.visualSvg: must be a string if provided.`);
    }

    if (!Array.isArray(obj.questions) || obj.questions.length === 0) {
      errors.push(`${prefix}.questions: must be a non-empty array.`);
      return;
    }

    obj.questions.forEach((qRaw, qIdx) => {
      const qp = `${prefix}.questions[${qIdx}]`;
      if (!qRaw || typeof qRaw !== 'object') {
        errors.push(`${qp}: must be an object.`);
        return;
      }
      const q = qRaw as Record<string, unknown>;

      if (typeof q.id !== 'string' || q.id.trim().length === 0) {
        errors.push(`${qp}.id: must be a non-empty string.`);
      } else if (seenQuestionIds.has(q.id)) {
        errors.push(`${qp}.id: duplicate question id "${q.id}".`);
      } else {
        seenQuestionIds.add(q.id);
      }

      if (typeof q.prompt !== 'string' || q.prompt.trim().length === 0) {
        errors.push(`${qp}.prompt: must be a non-empty string.`);
      }
      if (!Array.isArray(q.options) || q.options.length !== 4 || q.options.some((o) => typeof o !== 'string' || !o.trim())) {
        errors.push(`${qp}.options: must be an array of 4 non-empty strings.`);
      }
      if (q.correctIndex !== 0 && q.correctIndex !== 1 && q.correctIndex !== 2 && q.correctIndex !== 3) {
        errors.push(`${qp}.correctIndex: must be 0, 1, 2, or 3.`);
      }
      if (typeof q.difficulty !== 'string' || !VALID_DIFFICULTIES.has(q.difficulty)) {
        errors.push(`${qp}.difficulty: must be "low", "medium", or "high".`);
      }
      if (typeof q.explanation !== 'string' || q.explanation.trim().length === 0) {
        errors.push(`${qp}.explanation: must be a non-empty string.`);
      }
      if (typeof q.skillTag !== 'string' || !VALID_SKILLS.has(q.skillTag)) {
        errors.push(`${qp}.skillTag: must be "rule-extraction", "quantitative-model", "graph-table", or "causal-logic".`);
      }
    });

    if (errors.length === 0) {
      passages.push(obj as unknown as AcademicPassage);
    }
  });

  if (errors.length > 0) {
    return { valid: false, passages: [], errors };
  }
  return { valid: true, passages, errors: [] };
}
