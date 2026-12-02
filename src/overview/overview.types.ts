import type { Application } from '../application/index.js';
import type { Appointment } from '../appointment/index.js';
import type { CorrespondenceEntry } from '../correspondence/index.js';
import type { Task } from '../task/index.js';

export type Overview = {
  alerts: string[];
  upcomingAppointments: Appointment[];
  openDeadlines: CorrespondenceEntry[];
  applicationCount: number;
};

export type OverviewInput = {
  applications: Application[];
  appointments: Appointment[];
  tasks: Task[];
  correspondence: CorrespondenceEntry[];
};

export type ProofOfApplicationsFormat = 'markdown' | 'csv';
