import { Component, input, output } from '@angular/core';

import { StatusFilter } from '../../models/course-item.model';
import { PROGRESS_STATUS_LABELS } from '../../utils/progress-status';

@Component({
  selector: 'app-progress-filter',
  imports: [],
  templateUrl: './progress-filter.html',
  styleUrl: './progress-filter.scss',
})
export class ProgressFilter {
  /** Number of courses per option (computed by the parent on the full list). */
  readonly counts = input.required<Record<StatusFilter, number>>();

  /** Option currently selected. */
  readonly selected = input.required<StatusFilter>();

  /** Emits the option the user clicked. */
  readonly filterSelected = output<StatusFilter>();

  /** Buttons to show. */
  readonly options: { value: StatusFilter; label: string }[] = [
    { value: 'all', label: 'Todos' },
    { value: 'not-started', label: PROGRESS_STATUS_LABELS['not-started'] },
    { value: 'in-progress', label: PROGRESS_STATUS_LABELS['in-progress'] },
    { value: 'completed', label: PROGRESS_STATUS_LABELS['completed'] },
  ];
}
