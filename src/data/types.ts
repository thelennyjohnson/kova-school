export type Subject = 'Mathematics' | 'Physics' | 'English' | 'General Knowledge';
export type Level = 1 | 2 | 3 | 4 | 5;
/** Where a bank question is used. Pools never share a question. */
export type Pool = 'placement' | 'module' | 'game';

export interface Question {
  id: string;
  subject: Subject;
  /** For Mathematics/Physics/English this is a module title, so a missed question maps to a module. */
  topic: string;
  level: Level;
  q: string;
  /** Always present for bank questions; optional because AI/open questions may omit it. */
  options?: string[];
  answer: string;
  why: string;
  /** True when working is expected (calculation). Set for Mathematics/Physics questions containing a number. */
  work?: boolean;
  source: 'bank' | 'ai';
  /** AI only: where the SDK reported the generation ran (`result.response.inferenceSource`). */
  inference?: 'on_device' | 'in_cloud';
  /** Concept id this question tests (concept-map questions only; `level` is then the difficulty 1-3). */
  concept?: string;
  /** Bank only. */
  pool?: Pool;
  /** Bank module-quiz questions only: the Module.id they belong to. */
  module?: string;
}
