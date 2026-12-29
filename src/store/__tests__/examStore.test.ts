// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { EXAM_STAGE_ORDER, useExamStore } from '../useExamStore';

describe('Strict Exam Simulator Store', () => {
  beforeEach(() => {
    useExamStore.getState().abandonExam();
  });

  it('uses confirmed 4 low -> 10 medium -> 6 high ordered mix in Full Exam preset', () => {
    useExamStore.getState().prepareExam('full', [], 'exam-test-seed');
    const session = useExamStore.getState().session!;
    expect(session.status).toBe('briefing');

    const diffs = session.coreItems['figure-sequences'].map((i) => i.difficulty);
    expect(diffs).toHaveLength(20);
    expect(diffs.slice(0, 4).every((d) => d === 'low')).toBe(true);
    expect(diffs.slice(4, 14).every((d) => d === 'medium')).toBe(true);
    expect(diffs.slice(14, 20).every((d) => d === 'high')).toBe(true);
    expect(session.academicItems).toHaveLength(52);
  });

  it('enforces zero time rollover and permanently locks submitted subtests', () => {
    useExamStore.getState().prepareExam('quick', [], 'rollover-test');
    const t0 = 1_000_000;
    useExamStore.getState().startExamFromBriefing(t0);

    let s = useExamStore.getState().session!;
    const figDur = s.stages['figure-sequences'].durationMs;
    const mathDur = s.stages['math-equations'].durationMs;
    const firstItem = s.coreItems['figure-sequences'][0].id;

    useExamStore.getState().setAnswer('figure-sequences', firstItem, { kind: 'figure', m5: 1, m6: 2 });

    // Submit very early (only 10s elapsed) — remaining time MUST be discarded!
    const t1 = t0 + 10_000;
    useExamStore.getState().submitCurrentStage(t1);

    s = useExamStore.getState().session!;
    expect(s.stages['figure-sequences'].status).toBe('locked');
    expect(s.stages['math-equations'].status).toBe('active');
    expect(s.stages['math-equations'].deadlineMs).toBe(t1 + mathDur);
    expect(s.stages['math-equations'].deadlineMs).not.toBe(t1 + mathDur + (figDur - 10_000));

    // Attempting to mutate an answer inside the locked subtest is strictly ignored
    useExamStore.getState().setAnswer('figure-sequences', firstItem, { kind: 'figure', m5: 0, m6: 0 });
    const afterAttempt = useExamStore.getState().session!.stages['figure-sequences'].answers[firstItem];
    expect(afterAttempt).toEqual({ kind: 'figure', m5: 1, m6: 2 });
  });

  it('auto-submits and locks when wall-clock deadline expires (refresh resilience)', () => {
    useExamStore.getState().prepareExam('quick', [], 'expire-test');
    const t0 = 5_000_000;
    useExamStore.getState().startExamFromBriefing(t0);

    const deadline = useExamStore.getState().session!.stages['figure-sequences'].deadlineMs!;
    useExamStore.getState().reconcileClock(deadline + 1_500);

    const s = useExamStore.getState().session!;
    expect(s.stages['figure-sequences'].status).toBe('locked');
    expect(EXAM_STAGE_ORDER[s.currentStageIndex]).toBe('math-equations');
    expect(s.stages['math-equations'].status).toBe('active');
  });
});
