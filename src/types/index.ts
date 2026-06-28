export type Phenotype = 'SEB' | 'XER' | 'VAS' | 'AGE' | 'OIL' | 'MIX' | 'NOR' | 'CIC' | 'REM';
export type Degree = 'G0' | 'G1' | 'G2' | 'G3';

export interface MSCCode {
  primary: { phenotype: Phenotype; degree: Degree };
  secondary?: { phenotype: Phenotype; degree: Degree };
  code: string;
}

export interface QuestionnaireAnswers {
  q1: string;
  q2: string;
  q3: string;
  q4: string;
  q5: string;
  q6: string;
  q7: string;
  q8: string;
  severity1: string;
  severity2: string;
  patientName?: string;
  patientAge?: string;
}
