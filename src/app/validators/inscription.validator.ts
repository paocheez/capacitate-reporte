import { Inscription } from '../models/test-report.model';

/** A single validation rule: an id, a label and a check. */
export interface ValidationRule {
  id: string;
  /** Short label shown to the user when the rule is not met. */
  label: string;
  /** Returns true when the inscription satisfies the rule. */
  isValid: (inscription: Inscription) => boolean;
}

/**
 * Validation rules, mapped from the test requirements.
 * The endpoint returns courses, not products, so:
 *  - product name  -> course name
 *  - category      -> course sector
 *  - price > 0     -> progress ("advance") > 0, because the API has no
 *                     price field. This is an assumption: if a real price
 *                     field is confirmed, only this rule needs to change.
 *  - complete data -> the three data points named by the test (name, price,
 *                     category) are present. Price maps to "advance", where
 *                     0 counts as present: only a missing value is incomplete.
 *
 * Records that do not meet a rule are flagged, not hidden.
 */
export const INSCRIPTION_RULES: ValidationRule[] = [
  {
    id: 'name-required',
    label: 'Sin nombre',
    isValid: (i) => !!i.course?.name?.trim(),
  },
  {
    id: 'progress-greater-than-zero',
    label: 'No empezado',
    isValid: (i) => typeof i.advance !== 'number' || i.advance > 0,
  },
  {
    id: 'sector-exists',
    label: 'Sin sector asignado',
    isValid: (i) =>
      !!i.course?.sector &&
      typeof i.course.sector.id === 'number' &&
      !!i.course.sector.name?.trim(),
  },
  {
    id: 'complete-data',
    label: 'Datos incompletos',
    isValid: (i) =>
      !!i.course?.name &&
      typeof i.advance === 'number' &&
      !!i.course?.sector,
  },
];

/**
 * Validates one inscription against all the rules.
 * @returns the labels of the rules that are not met; an empty list means it is complete/valid.
 */
export function validateInscription(inscription: Inscription): string[] {
  return INSCRIPTION_RULES.filter((rule) => !rule.isValid(inscription)).map(
    (rule) => rule.label,
  );
}