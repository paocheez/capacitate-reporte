import { Inscription } from './test-report.model';

/** Progress status of a course, derived from its progress percentage. */
export type ProgressStatus = 'not-started' | 'in-progress' | 'completed';

export type StatusFilter = ProgressStatus | 'all';

export interface CourseItem extends Inscription {
  labels: string[];
  status: ProgressStatus;
}