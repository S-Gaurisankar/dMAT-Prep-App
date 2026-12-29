import { describe, expect, it } from 'vitest';
import { BUILTIN_ACADEMIC_PASSAGES, TOTAL_BUILTIN_QUESTIONS, validateAcademicPack } from '../academicPassages';
import { sanitizeSvg } from '../../utils/svgSanitizer';

describe('General Academic passages & pack validator', () => {
  it('contains 8 original passages and ~52 valid MCQs', () => {
    expect(BUILTIN_ACADEMIC_PASSAGES).toHaveLength(8);
    expect(TOTAL_BUILTIN_QUESTIONS).toBe(52);

    const validation = validateAcademicPack(BUILTIN_ACADEMIC_PASSAGES);
    expect(validation.valid).toBe(true);
    expect(validation.errors).toEqual([]);
  });

  it('includes clean inline SVGs without scripts or event handlers', () => {
    const withSvg = BUILTIN_ACADEMIC_PASSAGES.filter((p) => Boolean(p.visualSvg));
    expect(withSvg.length).toBeGreaterThanOrEqual(6);
    for (const p of withSvg) {
      expect(p.visualSvg).toContain('<svg');
      expect(p.visualSvg).not.toMatch(/<script/i);
      expect(p.visualSvg).not.toMatch(/\son[a-z]+=/i);
    }
  });

  it('rejects malformed imported packs with actionable errors', () => {
    const bad = validateAcademicPack([
      {
        id: 'bad-1',
        domain: 'Test',
        title: 'Bad',
        estimatedMinutes: 5,
        bodyMarkdown: 'Hello',
        questions: [
          {
            id: 'q1',
            prompt: 'Oops',
            options: ['Only one', 'Two'],
            correctIndex: 5,
            difficulty: 'extreme',
            explanation: 'Missing',
            skillTag: 'invalid',
          },
        ],
      },
    ]);
    expect(bad.valid).toBe(false);
    expect(bad.errors.length).toBeGreaterThanOrEqual(4);
  });

  it('sanitizes unsafe SVG payloads', () => {
    const dirty =
      '<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><script>alert(2)</script><rect width="10" height="10" onclick="evil()"/><foreignObject><div>hi</div></foreignObject></svg>';
    const clean = sanitizeSvg(dirty);
    expect(clean).toContain('<svg');
    expect(clean).toContain('<rect');
    expect(clean).not.toMatch(/<script/i);
    expect(clean).not.toMatch(/foreignObject/i);
    expect(clean).not.toMatch(/onload/i);
    expect(clean).not.toMatch(/onclick/i);
  });
});
