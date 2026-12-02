export type Task = {
  id: string;
  title: string;
  due?: string;
  notes?: string;
  source?: string;
  done: boolean;
  doneOn?: string;
};

export type NewTask = Omit<Task, 'id' | 'done' | 'doneOn'>;

export type TaskFilterOptions = {
  includeDone?: boolean;
};
