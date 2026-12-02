import type { Appointment, AppointmentFilterOptions, NewAppointment } from './appointment.types.js';

export class AppointmentService {
  public static create(input: NewAppointment): Appointment {
    return {
      ...input,
      id: crypto.randomUUID(),
      status: input.status ?? 'planned',
    };
  }

  public static filter(
    appointments: Appointment[],
    opts: AppointmentFilterOptions = {},
  ): Appointment[] {
    const now = new Date().toISOString();
    const filtered =
      opts.upcomingOnly === true ? appointments.filter((a) => a.startsAt >= now) : appointments;

    return [...filtered].sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  }

  public static applyUpdate(appointment: Appointment, patch: Partial<Appointment>): Appointment {
    return { ...appointment, ...patch };
  }
}
