/*
 Typed models for the TestReport endpoint response.
*/

/** Sector (category) a course belongs to. */
export interface Sector {
  id: number;
  name: string;
  colorTheme: string;
}

/** Course data attached to an inscription. */
export interface Course {
  name: string;
  imageUrl?: string;
  sector?: Sector;
}

/** One enrollment of the person in a course. */
export interface Inscription {
  courseId: number;
  reactionId?: number;
  inscripcionDate: string;
  certificationDate: string;
  advance: number;
  scoreCourse: number;
  folioCertificate: string;
  anyTest: boolean;
  course: Course;
}

/** A person's name inside the report. */
export interface Person {
  name: string;
  lastName: string;
}

/** Full endpoint response. */
export interface TestReport {
  email: string;
  people: Person[];
  inscriptions: Inscription[];
}