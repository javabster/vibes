import AsyncStorage from '@react-native-async-storage/async-storage';
import { Workout } from './types';

const WORKOUTS_KEY = 'vibes_workouts_v1';

export async function getWorkouts(): Promise<Workout[]> {
  try {
    const json = await AsyncStorage.getItem(WORKOUTS_KEY);
    if (!json) return [];
    return JSON.parse(json) as Workout[];
  } catch (e) {
    console.error('Failed to load workouts', e);
    return [];
  }
}

export async function saveWorkouts(workouts: Workout[]): Promise<void> {
  try {
    await AsyncStorage.setItem(WORKOUTS_KEY, JSON.stringify(workouts));
  } catch (e) {
    console.error('Failed to save workouts', e);
    throw e;
  }
}

export async function getWorkout(id: string): Promise<Workout | null> {
  const workouts = await getWorkouts();
  return workouts.find(w => w.id === id) ?? null;
}

export async function upsertWorkout(workout: Workout): Promise<void> {
  const workouts = await getWorkouts();
  const idx = workouts.findIndex(w => w.id === workout.id);
  if (idx >= 0) {
    workouts[idx] = workout;
  } else {
    workouts.push(workout);
  }
  await saveWorkouts(workouts);
}

export async function deleteWorkout(id: string): Promise<void> {
  const workouts = await getWorkouts();
  await saveWorkouts(workouts.filter(w => w.id !== id));
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
}
