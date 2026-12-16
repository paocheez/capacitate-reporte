import { getProgressStatus } from './progress-status';

describe('getProgressStatus', () => {
  it('returns "not-started" when progress is 0', () => {
    expect(getProgressStatus(0)).toBe('not-started');
  });

  it('returns "in-progress" for values between 0 and 100', () => {
    expect(getProgressStatus(1)).toBe('in-progress');
    expect(getProgressStatus(50)).toBe('in-progress');
    expect(getProgressStatus(99.9)).toBe('in-progress');
  });

  it('returns "completed" when progress is 100', () => {
    expect(getProgressStatus(100)).toBe('completed');
  });

  it('returns "completed" when progress is above 100', () => {
    expect(getProgressStatus(101)).toBe('completed');
  });

  it('returns "not-started" for negative values', () => {
    expect(getProgressStatus(-5)).toBe('not-started');
  });

  it('returns "not-started" for invalid values', () => {
    expect(getProgressStatus(NaN)).toBe('not-started');
    expect(getProgressStatus(null as unknown as number)).toBe('not-started');
    expect(getProgressStatus('50' as unknown as number)).toBe('not-started');
  });
});