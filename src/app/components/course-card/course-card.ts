import { Component, computed, input } from '@angular/core';

import { CourseItem } from '../../models/course-item.model';
import { PROGRESS_STATUS_LABELS } from '../../utils/progress-status';

@Component({
  selector: 'app-course-card',
  imports: [],
  templateUrl: './course-card.html',
  styleUrl: './course-card.scss',
})
export class CourseCard {
  /** Course to display, with its validator labels and progress status. */
  readonly course = input.required<CourseItem>();

  readonly statusLabel = computed(() => PROGRESS_STATUS_LABELS[this.course().status]);
}
