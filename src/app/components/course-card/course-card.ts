import { Component, computed, signal, input } from '@angular/core';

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

    /** Progress 0-100, used by the progress bar. */
  readonly progress = computed(() => {
    const value = this.course().advance;
    return Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0;
  });

  /** Sector color from the API, or a neutral gray when it is missing. */
  readonly sectorColor = computed(
    () => this.course().course.sector?.colorTheme || '#9aa5a9',
  );

  readonly imageFailed = signal(false);

  readonly showImage = computed(
    () => !!this.course().course.imageUrl && !this.imageFailed(),
  );

  /** First letter of the course name, used by the fallback icon. */
  readonly initial = computed(() =>
    (this.course().course.name || '?').charAt(0).toUpperCase(),
  );
}
