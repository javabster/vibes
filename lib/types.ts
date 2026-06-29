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

// --- Newsletter Podcast tool ---

export type Feed = {
  id: string;
  title: string;
  url: string;
  lastFetchedAt: string | null;
};

export type FeedItem = {
  id: string; // entry guid/link — used for dedupe
  feedId: string;
  feedTitle: string;
  title: string;
  content: string; // plain text, HTML stripped
  link: string;
  publishedAt: string | null;
};

export type Episode = {
  id: string;
  title: string;
  script: string; // spoken aloud by expo-speech; no audio file
  sourceTitles: string[]; // newsletter/item titles included
  createdAt: string;
};

export type PodcastModel = 'claude-opus-4-8' | 'claude-haiku-4-5';

export type PodcastSettings = {
  model: PodcastModel;
  rate: number; // TTS speaking rate (expo-speech), ~0.5–1.0
};

export type ToolDefinition = {
  id: string;
  name: string;
  description: string;
  icon: string; // emoji or icon name for simplicity
  route: string;
};

// --- Code Editor tool ---

export type CodeLanguage =
  | 'python'
  | 'toml'
  | 'json'
  | 'yaml'
  | 'javascript'
  | 'typescript'
  | 'markdown';

export type Snippet = {
  id: string;
  name: string;
  language: CodeLanguage;
  content: string;
  createdAt: string;
  updatedAt: string;
};
