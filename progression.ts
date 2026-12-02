import type { Exercise, ExerciseLog } from "../types";

export type Recommendation = {
  label: string;
  detail: string;
  nextWeight: number | null;
  tone: "up" | "hold" | "down" | "new";
};

export function estimateOneRepMax(weight: number, reps: number) {
  if (weight <= 0 || reps <= 0) return 0;
  return Math.round(weight * (1 + reps / 30) * 10) / 10;
}

export function sessionVolume(sets: { weight: number; reps: number }[]) {
  return sets.reduce((sum, set) => sum + set.weight * set.reps, 0);
}

export function bestSet(logs: ExerciseLog[]) {
  return logs.flatMap(log => log.sets).sort((a, b) =>
    estimateOneRepMax(b.weight, b.reps) - estimateOneRepMax(a.weight, a.reps)
  )[0];
}

/**
 * Conservative double-progression rule:
 * - Add the configured increment only after every recorded set reaches targetMax.
 * - Hold when the target range is being built.
 * - Suggest reducing load only when the last session was below targetMin on every set.
 * This is a training aid, not medical or coaching advice.
 */
export function recommendProgression(exercise: Exercise, logs: ExerciseLog[]): Recommendation {
  const history = logs
    .filter(log => log.exercise === exercise.name)
    .sort((a, b) => b.date.localeCompare(a.date));
  const last = history[0];
  if (!last || !last.sets.length) {
    return { label: "Commencer le suivi", detail: "Enregistre une première séance pour obtenir une recommandation.", nextWeight: null, tone: "new" };
  }

  const allAtTop = last.sets.every(set => set.reps >= exercise.targetMax);
  const allBelow = last.sets.every(set => set.reps < exercise.targetMin);
  const averageWeight = last.sets.reduce((sum, set) => sum + set.weight, 0) / last.sets.length;
  const rounded = (n: number) => Math.round(n * 100) / 100;

  if (allAtTop) {
    const next = rounded(averageWeight + exercise.increment);
    return { label: "Augmentation suggérée", detail: `Toutes les séries ont atteint ${exercise.targetMax} répétitions. Essaie ${next} kg si la technique reste maîtrisée.`, nextWeight: next, tone: "up" };
  }
  if (allBelow) {
    return { label: "Alléger ou consolider", detail: `Les séries sont sous ${exercise.targetMin} répétitions. Garde la charge ou réduis-la légèrement selon ta récupération et ta technique.`, nextWeight: rounded(Math.max(0, averageWeight - exercise.increment)), tone: "down" };
  }
  return { label: "Consolider", detail: `Garde environ ${rounded(averageWeight)} kg et essaie de gagner des répétitions dans la plage ${exercise.targetMin}–${exercise.targetMax}.`, nextWeight: rounded(averageWeight), tone: "hold" };
}
