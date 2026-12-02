export type Bundesland =
  | 'BW'
  | 'BY'
  | 'BE'
  | 'BB'
  | 'HB'
  | 'HH'
  | 'HE'
  | 'MV'
  | 'NI'
  | 'NW'
  | 'RP'
  | 'SL'
  | 'SN'
  | 'ST'
  | 'SH'
  | 'TH';

export type Holiday = {
  date: string;
  name: string;
};

export type DeadlineInput = {
  start: string;
  days?: number;
  weeks?: number;
  months?: number;
  state?: Bundesland;
};

export type DeadlineResult = {
  deadline: string;
  rolledForward: boolean;
};

export type DeliveryMethod = 'post' | 'electronic' | 'personal';

export type ObjectionDeadlineInput = {
  letterDate?: string;
  receivedOn?: string;
  delivery?: DeliveryMethod;
  state?: Bundesland;
};

export type ObjectionDeadlineResult = {
  deemedReceivedOn: string;
  deadline: string;
  reasoning: string[];
};

export type RegistrationDeadlineInput = {
  learnedOn: string;
  employmentEnd?: string;
};

export type RegistrationDeadlines = {
  jobSeekerRegistrationDeadline: string;
  jobSeekerRegistrationReason: string;
  unemploymentRegistrationDeadline?: string;
  unemploymentRegistrationReason: string;
};

export type BenefitDurationInput = {
  age: number;
  monthsInsuredLast5Years: number;
  monthsInsuredLast30Months?: number;
};

export type BenefitDurationResult = {
  durationMonths: number;
  ageBonusApplied: boolean;
  note?: string;
};

export type RulesSummary = {
  topic: string;
  summary: string;
  legalReferences: string[];
};
