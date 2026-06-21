import { Workout, Exercise } from './types';
import { generateId } from './storage';

export type Equipment = 'dumbbells' | 'kettlebell' | 'band';

export type ExerciseInfo = {
  name: string;
  description: string;
  image: string; // emoji placeholder for now, could be local asset path
  category: 'strength' | 'cardio' | 'core' | 'mobility';
  equipment?: Equipment; // omitted = bodyweight, no equipment needed
};

export const exerciseDirectory: ExerciseInfo[] = [
  { name: 'Push-ups', description: 'Hands shoulder-width, lower chest to floor, push back up. Keep core tight.', image: '💪', category: 'strength' },
  { name: 'Squats', description: 'Feet shoulder-width, hips back and down, chest up, stand tall.', image: '🦵', category: 'strength' },
  { name: 'Plank', description: 'Forearms on floor, body straight line from head to heels, hold.', image: '🧘', category: 'core' },
  { name: 'Mountain Climbers', description: 'Plank position, alternate driving knees to chest quickly.', image: '🏔️', category: 'cardio' },
  { name: 'Jumping Jacks', description: 'Jump feet out while arms overhead, return to start. Repeat.', image: '🤸', category: 'cardio' },
  { name: 'Burpees', description: 'Squat, plank, push-up optional, jump feet in, explosive jump up.', image: '🔥', category: 'cardio' },
  { name: 'Lunges', description: 'Step forward, both knees 90 degrees, push back to stand. Alternate.', image: '🚶', category: 'strength' },
  { name: 'High Knees', description: 'Run in place driving knees up to hip height, pump arms.', image: '🏃', category: 'cardio' },
  { name: 'Russian Twists', description: 'Sit, lean back, feet lifted, rotate torso side to side.', image: '🌀', category: 'core' },
  { name: 'Glute Bridge', description: 'Lying on back knees bent, lift hips squeeze glutes, lower.', image: '🌉', category: 'strength' },
  { name: 'Bicycle Crunches', description: 'Lying, alternate elbow to opposite knee in cycling motion.', image: '🚲', category: 'core' },
  { name: 'Wall Sit', description: 'Back against wall, slide down to 90 degree knee bend, hold.', image: '🧱', category: 'strength' },
  // Upper body
  { name: 'Arnold Press', description: 'Start with palms facing you at shoulders, rotate out as you press overhead, reverse on the way down.', image: '🏋️', category: 'strength', equipment: 'dumbbells' },
  { name: 'Overhead Press', description: 'Press weights from shoulder height straight overhead, lock out, lower with control.', image: '🙆', category: 'strength', equipment: 'dumbbells' },
  { name: 'Bicep Curls', description: 'Elbows pinned to sides, curl weights up to shoulders, lower slowly.', image: '🦾', category: 'strength', equipment: 'dumbbells' },
  { name: 'Tricep Dips', description: 'Hands on an edge behind you, bend elbows to lower hips, press back up.', image: '🪑', category: 'strength' },
  { name: 'Pike Push-ups', description: 'Hips high in an inverted V, lower the crown of your head toward the floor, press up.', image: '⛰️', category: 'strength' },
  { name: 'Diamond Push-ups', description: 'Hands together under chest forming a diamond, lower and push up. Targets triceps.', image: '💠', category: 'strength' },
  { name: 'Bent-over Rows', description: 'Hinge at hips with a flat back, pull weights to your ribs squeezing shoulder blades, lower.', image: '🚣', category: 'strength', equipment: 'dumbbells' },
  { name: 'Lateral Raises', description: 'Arms slightly bent, raise weights out to the sides to shoulder height, lower with control.', image: '🦅', category: 'strength', equipment: 'dumbbells' },
  { name: 'Front Raises', description: 'Raise weights straight out in front to shoulder height, lower slowly.', image: '🙌', category: 'strength', equipment: 'dumbbells' },
  // Core
  { name: 'Boat Hold', description: 'Balance on your tailbone, legs and chest lifted into a V shape, hold tight.', image: '⛵', category: 'core' },
  { name: 'Dead Bug', description: 'On your back, arms up and knees at 90. Lower opposite arm and leg, return, alternate.', image: '🐛', category: 'core' },
  { name: 'Wood Chop', description: 'Hold a weight, swing diagonally from low by one hip up across to overhead, rotating through the core.', image: '🪓', category: 'core', equipment: 'dumbbells' },
  { name: 'Shoulder Taps', description: 'High plank, tap opposite hand to shoulder without letting hips rock.', image: '👏', category: 'core' },
  { name: 'Flutter Kicks', description: 'On your back, legs straight and lifted, alternate small rapid up-and-down kicks.', image: '🌊', category: 'core' },
  { name: 'Leg Raises', description: 'On your back legs straight, raise them to vertical, lower slowly without touching the floor.', image: '📐', category: 'core' },
  { name: 'Hollow Hold', description: 'Press low back into the floor, lift shoulders and legs into a banana shape, hold.', image: '🍌', category: 'core' },
  { name: 'V-ups', description: 'On your back, lift legs and torso at once to reach for your toes, lower together.', image: '✌️', category: 'core' },
  { name: 'Side Plank', description: 'On one forearm, body in a straight line, hips lifted, hold. Switch sides.', image: '📏', category: 'core' },
  { name: 'Bird Dog', description: 'On all fours, extend opposite arm and leg level, hold, return, alternate.', image: '🐦', category: 'core' },
  { name: 'Reverse Crunch', description: 'On your back knees tucked, curl hips off the floor pulling knees toward chest, lower.', image: '🔄', category: 'core' },
];

export function createSampleWorkouts(): Workout[] {
  const now = new Date().toISOString();
  const makeExercise = (name: string, duration: number): Exercise => ({
    id: generateId(),
    name,
    durationSeconds: duration,
    description: exerciseDirectory.find(e => e.name === name)?.description,
    image: exerciseDirectory.find(e => e.name === name)?.image,
  });

  return [
    {
      id: 'evening-core-upper-body',
      name: 'Evening Core and Upper Body Workout',
      rounds: 4,
      restDuration: 20,
      exercises: [
        makeExercise('Russian Twists', 45),
        makeExercise('Boat Hold', 45),
        makeExercise('Overhead Press', 45),
        makeExercise('Arnold Press', 45),
        makeExercise('Dead Bug', 45),
        makeExercise('Hollow Hold', 45),
        makeExercise('Bent-over Rows', 45),
        makeExercise('Lateral Raises', 45),
        makeExercise('Wood Chop', 45),
      ],
      createdAt: now,
      updatedAt: now,
    }
  ];
}
