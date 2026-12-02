import type { NewTask, Task, TaskFilterOptions } from './task.types.js';

export class TaskService {
  public static create(input: NewTask): Task {
    return {
      ...input,
      id: crypto.randomUUID(),
      done: false,
    };
  }

  public static filter(tasks: Task[], opts: TaskFilterOptions = {}): Task[] {
    const filtered = opts.includeDone === true ? tasks : tasks.filter((task) => !task.done);

    return [...filtered].sort((a, b) => {
      if (a.due === undefined && b.due === undefined) return 0;
      if (a.due === undefined) return 1;
      if (b.due === undefined) return -1;
      return a.due.localeCompare(b.due);
    });
  }

  public static complete(task: Task, doneOn?: string, notes?: string): Task {
    return {
      ...task,
      done: true,
      doneOn: doneOn ?? new Date().toISOString().slice(0, 10),
      notes: notes ?? task.notes,
    };
  }
}
