import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { REPORT_URL } from '../config/api.config';
import { TestReport } from '../models/test-report.model';
import { ReportService } from './report.service';

describe('ReportService', () => {
  let service: ReportService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ReportService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    // Fails the test if any request was left unanswered.
    http.verify();
  });

  it('requests the report with a GET to the configured URL', () => {
    service.getReport().subscribe();

    const request = http.expectOne(REPORT_URL);
    expect(request.request.method).toBe('GET');

    request.flush({ email: '', people: [], inscriptions: [] });
  });

  it('returns the report sent by the API', () => {
    const report: TestReport = {
      email: 'test@example.com',
      people: [{ name: 'Ana', lastName: 'Pérez' }],
      inscriptions: [],
    };
    let result: TestReport | undefined;

    service.getReport().subscribe((data) => (result = data));
    http.expectOne(REPORT_URL).flush(report);

    expect(result).toEqual(report);
  });

  it('propagates HTTP errors to the subscriber', () => {
    let status: number | undefined;

    service.getReport().subscribe({ error: (error) => (status = error.status) });
    http
      .expectOne(REPORT_URL)
      .flush('Server error', { status: 500, statusText: 'Server Error' });

    expect(status).toBe(500);
  });
});