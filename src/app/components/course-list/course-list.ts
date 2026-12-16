import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { Inscription } from '../../models/test-report.model';
import { validateInscription } from '../../validators/inscription.validator';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { ViewState } from '../../models/view-state.model';
import { ReportService } from '../../services/report.service';
import {
  PROGRESS_STATUS_LABELS,
  ProgressStatus,
  getProgressStatus,
} from '../../utils/progress-status';

export interface CourseItem extends Inscription {
  labels: string[];
  status: ProgressStatus;
}

export type StatusFilter = ProgressStatus | 'all';

@Component({
  selector: 'app-course-list',
  imports: [],
  templateUrl: './course-list.html',
  styleUrl: './course-list.scss',
})
export class CourseList implements OnInit {
  private readonly reportService = inject(ReportService);
  private readonly destroyRef = inject(DestroyRef);

  // Current screen state. It starts as "loading" until the data arrives. 
  readonly state = signal<ViewState>({ type: 'loading' });
  // Derived values: recalculated automatically whenever `state` changes.
  readonly report = computed(() => {
    const state = this.state();
    return state.type === 'ready' ? state.data : null;
  });
  readonly errorMessage = computed(() => {
    const state = this.state();
    return state.type === 'error' ? state.message : null;
  });
  readonly courses = computed<CourseItem[]>(() =>
    (this.report()?.inscriptions ?? []).map((inscription) => ({
      ...inscription,
      labels: validateInscription(inscription),
      status: getProgressStatus(inscription.advance),
    })),
  );
  readonly personName = computed(() => {
    const person = this.report()?.people?.[0];
    return person ? `${person.name} ${person.lastName}` : '';
  });

    // Status filter: the visible list and the counters are derived from it.
  readonly selectedFilter = signal<StatusFilter>('all');

  readonly statusFilters: { value: StatusFilter; label: string }[] = [
    { value: 'all', label: 'Todos' },
    { value: 'not-started', label: PROGRESS_STATUS_LABELS['not-started'] },
    { value: 'in-progress', label: PROGRESS_STATUS_LABELS['in-progress'] },
    { value: 'completed', label: PROGRESS_STATUS_LABELS['completed'] },
  ];

  // Counters are computed on the full list, so they do not change with the filter. 
  readonly statusCounts = computed(() => {
    const counts: Record<StatusFilter, number> = {
      all: 0,
      'not-started': 0,
      'in-progress': 0,
      completed: 0,
    };
    for (const course of this.courses()) {
      counts.all++;
      counts[course.status]++;
    }
    return counts;
  });

  readonly visibleCourses = computed(() => {
    const selected = this.selectedFilter();
    return selected === 'all'
      ? this.courses()
      : this.courses().filter((course) => course.status === selected);
  });

  selectFilter(filter: StatusFilter): void {
    this.selectedFilter.set(filter);
  }

  ngOnInit(): void {
    this.load();
  }

  // Requests the report and moves the state to "ready" or "error". 
  load(): void {
    this.state.set({ type: 'loading' });

    this.reportService
      .getReport()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => this.state.set({ type: 'ready', data }),
        error: () =>
          this.state.set({
            type: 'error',
            message: 'No se pudo cargar el reporte. Intenta de nuevo.',
          }),
      });
  }
}
