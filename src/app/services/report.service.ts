import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { REPORT_URL } from '../config/api.config';
import { TestReport } from '../models/test-report.model';

/**
 * Data access layer for the report.
 */
@Injectable({ providedIn: 'root' })
export class ReportService {
  private readonly http = inject(HttpClient);

  /** Fetches the report from the API. */
  getReport(): Observable<TestReport> {
    return this.http.get<TestReport>(REPORT_URL);
  }
}