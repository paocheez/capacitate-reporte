import { Course, Inscription } from '../models/test-report.model';
import { validateInscription } from './inscription.validator';

/** A fully valid inscription used as the base for every test. */
const validInscription: Inscription = {
  courseId: 1,
  inscripcionDate: '2024-01-01T10:00:00',
  certificationDate: '2024-02-01T10:00:00',
  advance: 50,
  scoreCourse: 8,
  folioCertificate: 'abc-123',
  anyTest: true,
  course: {
    name: 'Test course',
    sector: { id: 7, name: 'Tecnología', colorTheme: '#19AAA3' },
  },
};

/** Builds an inscription by overriding only the fields a test cares about. */
function buildInscription(overrides: Partial<Inscription> = {}): Inscription {
  return { ...validInscription, ...overrides };
}

describe('validateInscription', () => {
  it('returns no labels for a valid inscription', () => {
    expect(validateInscription(buildInscription())).toEqual([]);
  });

  it('flags a course with a blank name', () => {
    const inscription = buildInscription({
      course: { ...validInscription.course, name: '   ' },
    });

    expect(validateInscription(inscription)).toEqual(['Sin nombre']);
  });

  it('flags a course without a name at all as incomplete too', () => {
    // A missing name breaks two rules: "name required" and "complete data".
    const inscription = buildInscription({
      course: { ...validInscription.course, name: undefined as unknown as string },
    });

    expect(validateInscription(inscription)).toEqual([
      'Sin nombre',
      'Datos incompletos',
    ]);
  });

  it('flags a course that has not started (progress 0)', () => {
    const inscription = buildInscription({ advance: 0 });

    expect(validateInscription(inscription)).toEqual(['No empezado']);
  });

  it('flags a missing progress as incomplete data, not as not started', () => {
    const inscription = buildInscription({
      advance: undefined as unknown as number,
    });

    expect(validateInscription(inscription)).toEqual(['Datos incompletos']);
  });

  it('flags a progress value that is not a number as incomplete data', () => {
    const inscription = buildInscription({
      advance: '50' as unknown as number,
    });

    expect(validateInscription(inscription)).toEqual(['Datos incompletos']);
  });

  it('flags a course without a sector (also incomplete data)', () => {
    const inscription = buildInscription({
      course: { name: 'Test course' } as unknown as Course,
    });

    expect(validateInscription(inscription)).toEqual([
      'Sin sector asignado',
      'Datos incompletos',
    ]);
  });

  it('does not require the certificate folio', () => {
    const inscription = buildInscription({ folioCertificate: '' });

    expect(validateInscription(inscription)).toEqual([]);
  });

  it('reports every rule that fails at the same time', () => {
    const inscription = buildInscription({
      advance: 0,
      course: { name: 'Test course' } as unknown as Course,
    });

    expect(validateInscription(inscription)).toEqual([
      'No empezado',
      'Sin sector asignado',
      'Datos incompletos',
    ]);
  });
});