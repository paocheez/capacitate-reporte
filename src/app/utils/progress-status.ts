import { ProgressStatus } from '../models/course-item.model';

export const PROGRESS_STATUS_LABELS: Record<ProgressStatus, string> = {
  'not-started': 'Sin iniciar',
  'in-progress': 'En progreso',
  completed: 'Finalizado',
};

/**
 * Classifies a progress percentage into a status:
 *  - 0 (or an invalid value) -> not-started
 *  - above 0 and below 100   -> in-progress
 *  - 100 or more             -> completed
 */
export function getProgressStatus(advance: number): ProgressStatus {
  if (!Number.isFinite(advance) || advance <= 0) {
    return 'not-started';
  }
  return advance >= 100 ? 'completed' : 'in-progress';
}