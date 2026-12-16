import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { validateInscription } from '../../validators/inscription.validator';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { ViewState } from '../../models/view-state.model';
import { ReportService } from '../../services/report.service';
import { getProgressStatus } from '../../utils/progress-status';
import { CourseItem, StatusFilter } from '../../models/course-item.model';
import { ProgressFilter } from '../progress-filter/progress-filter';
import { CourseCard } from '../course-card/course-card';
import { normalizeText } from '../../utils/text';

@Component({
  selector: 'app-course-list',
  imports: [ProgressFilter, CourseCard],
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
  readonly personInitial = computed(() => this.personName().charAt(0).toUpperCase());
    // Status filter: the visible list and the counters are derived from it.
  readonly selectedFilter = signal<StatusFilter>('all');

  readonly searchTerm = signal('');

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
    const term = normalizeText(this.searchTerm());

    return this.courses().filter((course) => {
      const matchesStatus = selected === 'all' || course.status === selected;
      const searchable = `${course.course.name ?? ''} ${course.course.sector?.name ?? ''}`;
      const matchesSearch = !term || normalizeText(searchable).includes(term);
      return matchesStatus && matchesSearch;
    });
  });

  /** Text announced to screen readers whenever the visible list changes. */
  readonly resultsMessage = computed(() => {
    const total = this.visibleCourses().length;
    if (total === 0) return 'No hay cursos que coincidan';
    return total === 1 ? 'Mostrando 1 curso' : `Mostrando ${total} cursos`;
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
