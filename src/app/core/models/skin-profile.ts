export const SKIN_TYPE_VALUES = [
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
] as const;

export type SkinType =
  (typeof SKIN_TYPE_VALUES)[number];

export type SkinAnalysisQuestionId =
  | 'unprotected-sun-reaction'
  | 'tanning-ease'
  | 'natural-skin-tone'
  | 'natural-freckles'
  | 'repeated-exposure-reaction';

export interface SkinAnalysisOption {
  readonly id: string;
  readonly label: string;
}

export interface SkinAnalysisQuestion {
  readonly id: SkinAnalysisQuestionId;
  readonly prompt: string;
  readonly helpText?: string;
  readonly options: ReadonlyArray<SkinAnalysisOption>;
}

export type SkinAnalysisAnswers = Partial<
  Record<SkinAnalysisQuestionId, string>
>;

export interface SkinAnalysisResult {
  readonly skinType: SkinType;
  readonly description: string;
}
