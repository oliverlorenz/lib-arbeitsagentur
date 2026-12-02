export type Application = {
  id: string;
  notes?: string;
  source?: string;
  status?: string;
  channel?: string;
  createdAt: string;
};

export type NewApplication = Omit<Application, 'id' | 'createdAt'> & {
  createdAt?: string;
};

export type ApplicationFilter = {
  limit?: number;
  since?: string;
  until?: string;
  source?: string;
  status?: string;
};
