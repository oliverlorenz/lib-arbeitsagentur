import type { Task } from './task.types.js';

export const mockOpenTask: Task = {
  id: '11111111-1111-1111-1111-111111111111',
  title: 'Lebenslauf aktualisieren',
  due: '2026-02-01',
  source: 'Beratungsgespräch',
  done: false,
};

export const mockOpenTaskWithoutDue: Task = {
  id: '22222222-2222-2222-2222-222222222222',
  title: 'Anschreiben überarbeiten',
  done: false,
};

export const mockDoneTask: Task = {
  id: '33333333-3333-3333-3333-333333333333',
  title: 'Zeugnisse hochladen',
  due: '2026-01-10',
  done: true,
  doneOn: '2026-01-05',
};
