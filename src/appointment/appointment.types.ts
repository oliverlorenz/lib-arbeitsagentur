export type AppointmentKind =
  'Meldetermin' | 'Beratung' | 'aerztlicher-dienst' | 'Massnahme' | 'Vorstellungsgespraech';

export type AppointmentStatus = 'planned' | 'attended' | 'cancelled' | 'rescheduled' | 'missed';

export type Appointment = {
  id: string;
  kind: AppointmentKind;
  startsAt: string;
  bring?: string;
  notes?: string;
  purpose?: string;
  location?: string;
  withWhom?: string;
  invitationDate?: string;
  status: AppointmentStatus;
};

export type NewAppointment = Omit<Appointment, 'id' | 'status'> & {
  status?: AppointmentStatus;
};

export type AppointmentFilterOptions = {
  upcomingOnly?: boolean;
};
