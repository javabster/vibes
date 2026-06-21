export type Exercise = {
  id: string;
  name: string;
  durationSeconds: number;
  image?: string; // local asset name or remote URL
  description?: string;
};

export type Workout = {
  id: string;
  name: string;
  rounds: number;
  restDuration: number; // seconds between exercises
  exercises: Exercise[];
  createdAt: string;
  updatedAt: string;
};

export type TimerPhase = 'exercise' | 'rest' | 'complete' | 'idle';

export type TimerState = {
  phase: TimerPhase;
  currentRound: number;
  currentExerciseIndex: number;
  secondsRemaining: number;
  isRunning: boolean;
};

export type ToolDefinition = {
  id: string;
  name: string;
  description: string;
  icon: string; // emoji or icon name for simplicity
  route: string;
};
