import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { Inscription } from '../../models/test-report.model';
import { validateInscription } from '../../validators/inscription.validator';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { ViewState } from '../../models/view-state.model';
import { ReportService } from '../../services/report.service';

// An inscription plus the labels returned by the validator.
export interface CourseItem extends Inscription {
  labels: string[];
}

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
    })),
  );
  readonly personName = computed(() => {
    const person = this.report()?.people?.[0];
    return person ? `${person.name} ${person.lastName}` : '';
  });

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
