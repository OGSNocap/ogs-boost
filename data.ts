import type { Exercise, ExerciseLog } from "./types";

export const exercises: Exercise[] = [
  { name: "Développé couché", category: "Pectoraux", increment: 2.5, targetMin: 6, targetMax: 10 },
  { name: "Développé incliné haltères", category: "Pectoraux", increment: 2, targetMin: 8, targetMax: 12 },
  { name: "Rowing T-Bar", category: "Dos", increment: 2.5, targetMin: 8, targetMax: 12 },
  { name: "Tractions", category: "Dos", increment: 2.5, targetMin: 6, targetMax: 10 },
  { name: "Presse à cuisses", category: "Jambes", increment: 5, targetMin: 10, targetMax: 15 },
  { name: "Développé militaire", category: "Épaules", increment: 2, targetMin: 6, targetMax: 10 },
  { name: "Curl incliné", category: "Bras", increment: 1, targetMin: 10, targetMax: 15 }
];

const today = new Date();
const daysAgo = (days: number) => {
  const d = new Date(today);
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
};

export const demoLogs: ExerciseLog[] = [
  { id: "demo-1", exercise: "Développé couché", date: daysAgo(21), sets: [{weight: 60,reps:8},{weight:60,reps:8},{weight:60,reps:7}] },
  { id: "demo-2", exercise: "Développé couché", date: daysAgo(14), sets: [{weight: 60,reps:9},{weight:60,reps:8},{weight:60,reps:8}] },
  { id: "demo-3", exercise: "Développé couché", date: daysAgo(7), sets: [{weight: 60,reps:10},{weight:60,reps:9},{weight:60,reps:9}] },
  { id: "demo-4", exercise: "Rowing T-Bar", date: daysAgo(7), sets: [{weight: 40,reps:12},{weight:40,reps:11},{weight:40,reps:10}] },
  { id: "demo-5", exercise: "Presse à cuisses", date: daysAgo(4), sets: [{weight: 140,reps:12},{weight:140,reps:12},{weight:140,reps:11}] }
];
