import { TestReport } from './test-report.model';
/*
    Screen state
*/

export type ViewState =
  | { type: 'loading' }
  | { type: 'error'; message: string }
  | { type: 'ready'; data: TestReport };