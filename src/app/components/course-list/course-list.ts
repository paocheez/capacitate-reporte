import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { ViewState } from '../../models/view-state.model';
import { ReportService } from '../../services/report.service';

@Component({
  selector: 'app-course-list',
  imports: [],
  templateUrl: './course-list.html',
  styleUrl: './course-list.scss',
})
export class CourseList implements OnInit {
  private readonly reportService = inject(ReportService);
  private readonly destroyRef = inject(DestroyRef);

  /** Current screen state. It starts as "loading" until the data arrives. */
  readonly state = signal<ViewState>({ type: 'loading' });

  /** Angular calls this once, when the component is ready. */
  ngOnInit(): void {
    this.load();
  }

  /** Requests the report and moves the state to "ready" or "error". */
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
