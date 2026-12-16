/**
 * Endpoint path used to fetch the report.
 * It is relative on purpose: in development, the Angular dev server proxies
 * it to the real API (see proxy.conf.json) to avoid CORS errors; in
 * production, a rewrite rule on the hosting platform does the same.
 */
export const REPORT_URL = '/old/api/inscriptions/TestReport';