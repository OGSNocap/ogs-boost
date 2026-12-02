export type SetEntry = { weight: number; reps: number; rpe?: number };
export type ExerciseLog = {
  id: string;
  exercise: string;
  date: string;
  sets: SetEntry[];
  notes?: string;
};
export type Exercise = {
  name: string;
  category: string;
  increment: number;
  targetMin: number;
  targetMax: number;
};
