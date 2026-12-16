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

  it('flags a course without a name', () => {
    const inscription = buildInscription({
      course: { ...validInscription.course, name: '   ' },
    });

    expect(validateInscription(inscription)).toEqual(['Sin nombre']);
  });

  it('flags a course that has not started (progress 0)', () => {
    const inscription = buildInscription({ advance: 0 });

    expect(validateInscription(inscription)).toEqual(['No empezado']);
  });

  it('flags a progress value that is not a number', () => {
    // The API could send a string even if the interface says number.
    const inscription = buildInscription({
      advance: '50' as unknown as number,
    });

    expect(validateInscription(inscription)).toEqual(['No empezado']);
  });

  it('flags a course without a sector', () => {
    const inscription = buildInscription({
      course: { name: 'Test course' } as unknown as Course,
    });

    expect(validateInscription(inscription)).toEqual(['Sin sector asignado']);
  });

  it('flags an inscription with missing required fields', () => {
    const inscription = buildInscription({ folioCertificate: '' });

    expect(validateInscription(inscription)).toEqual(['Datos incompletos']);
  });

  it('reports every rule that fails at the same time', () => {
    const inscription = buildInscription({
      advance: 0,
      folioCertificate: '',
    });

    expect(validateInscription(inscription)).toEqual([
      'No empezado',
      'Datos incompletos',
    ]);
  });
});