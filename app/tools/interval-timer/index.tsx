import React, { useEffect, useState, useRef } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView, useColorScheme, Alert } from 'react-native';
import { Link, useFocusEffect } from 'expo-router';
import { Workout, TimerState } from '../../../lib/types';
import { getWorkouts, upsertWorkout } from '../../../lib/storage';
import { createSampleWorkouts } from '../../../lib/exerciseLibrary';
import { initAudio, playBeep, cleanupAudio } from '../../../lib/audio';

export default function IntervalTimerHome() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const styles = makeStyles(isDark);

  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [timer, setTimer] = useState<TimerState>({
    phase: 'idle',
    currentRound: 1,
    currentExerciseIndex: 0,
    secondsRemaining: 0,
    isRunning: false,
  });

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const selectedWorkout = workouts.find(w => w.id === selectedId) || null;

  useFocusEffect(
    React.useCallback(() => {
      load();
      initAudio();
      return () => cleanupAudio();
    }, [])
  );

  async function load() {
    let ws = await getWorkouts();
    if (ws.length === 0) {
      ws = createSampleWorkouts();
      for (const w of ws) await upsertWorkout(w);
    }
    setWorkouts(ws);
    if (!selectedId && ws.length > 0) setSelectedId(ws[0].id);
  }

  function startWorkout() {
    if (!selectedWorkout) return;
    const firstEx = selectedWorkout.exercises[0];
    if (!firstEx) { Alert.alert('No exercises'); return; }
    setTimer({
      phase: 'exercise',
      currentRound: 1,
      currentExerciseIndex: 0,
      secondsRemaining: firstEx.durationSeconds || 40,
      isRunning: true,
    });
  }

  function pauseResume() {
    setTimer(t => ({ ...t, isRunning: !t.isRunning }));
  }

  function stopWorkout() {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = null;
    setTimer({ phase: 'idle', currentRound: 1, currentExerciseIndex: 0, secondsRemaining: 0, isRunning: false });
  }

  useEffect(() => {
    if (timer.isRunning && timer.phase !== 'idle' && timer.phase !== 'complete') {
      intervalRef.current = setInterval(() => {
        setTimer(prev => {
          if (prev.secondsRemaining > 0) {
            return { ...prev, secondsRemaining: prev.secondsRemaining - 1 };
          }
          // At 0 the transition effect below fires advancePhase (beep + next phase).
          return prev;
        });
      }, 1000);
    } else {
      if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [timer.isRunning, timer.phase]);

  // When the countdown hits 0, beep and advance to the next phase.
  useEffect(() => {
    if (!timer.isRunning) return;
    if (timer.secondsRemaining === 0 && timer.phase !== 'idle' && timer.phase !== 'complete') {
      advancePhase();
    }
  }, [timer.secondsRemaining, timer.isRunning]);

  async function advancePhase() {
    if (!selectedWorkout) return;
    await playBeep();
    setTimer(prev => {
      const w = selectedWorkout;
      if (prev.phase === 'exercise') {
        const isLastExercise = prev.currentExerciseIndex >= w.exercises.length - 1;
        const isLastRound = prev.currentRound >= w.rounds;
        if (isLastExercise && isLastRound) {
          return { ...prev, phase: 'complete', isRunning: false, secondsRemaining: 0 };
        }
        // go to rest
        return { ...prev, phase: 'rest', secondsRemaining: w.restDuration };
      } else if (prev.phase === 'rest') {
        let nextIdx = prev.currentExerciseIndex + 1;
        let nextRound = prev.currentRound;
        if (nextIdx >= w.exercises.length) {
          nextIdx = 0;
          nextRound += 1;
        }
        const nextEx = w.exercises[nextIdx];
        return {
          ...prev,
          phase: 'exercise',
          currentExerciseIndex: nextIdx,
          currentRound: nextRound,
          secondsRemaining: nextEx.durationSeconds || 40,
        };
      }
      return prev;
    });
  }

  const currentExercise = selectedWorkout && timer.phase !== 'idle' && timer.phase !== 'complete'
    ? selectedWorkout.exercises[timer.currentExerciseIndex]
    : null;

  let nextLabel: string | null = null;
  if (selectedWorkout && (timer.phase === 'exercise' || timer.phase === 'rest')) {
    const w = selectedWorkout;
    if (timer.phase === 'exercise') {
      const isLastExercise = timer.currentExerciseIndex >= w.exercises.length - 1;
      const isLastRound = timer.currentRound >= w.rounds;
      if (isLastExercise && isLastRound) {
        nextLabel = 'Finish';
      } else {
        nextLabel = 'Rest';
      }
    } else {
      let nextIdx = timer.currentExerciseIndex + 1;
      if (nextIdx >= w.exercises.length) nextIdx = 0;
      nextLabel = w.exercises[nextIdx]?.name ?? null;
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>Workouts</Text>
        <Link href="/tools/interval-timer/editor" asChild>
          <Pressable style={styles.smallBtn}><Text style={styles.smallBtnText}>+ New</Text></Pressable>
        </Link>
      </View>

      {workouts.map(w => (
        <Pressable
          key={w.id}
          onPress={() => setSelectedId(w.id)}
          style={[styles.workoutCard, selectedId === w.id && styles.selectedCard]}
        >
          <Text style={styles.workoutName}>{w.name}</Text>
          <Text style={styles.workoutMeta}>{w.rounds} rounds • {w.exercises.length} exercises • {w.restDuration}s rest</Text>
        </Pressable>
      ))}

      <Link href="/tools/interval-timer/library" asChild>
        <Pressable style={styles.linkBtn}><Text style={styles.linkText}>Browse Exercise Library →</Text></Pressable>
      </Link>

      <View style={styles.timerBox}>
        {timer.phase === 'idle' && (
          <>
            <Text style={styles.timerLabel}>Ready</Text>
            <Text style={styles.timerSub}>{selectedWorkout?.name || 'Select a workout'}</Text>
            <Pressable style={styles.startBtn} onPress={startWorkout} disabled={!selectedWorkout}>
              <Text style={styles.startText}>START</Text>
            </Pressable>
          </>
        )}
        {timer.phase === 'complete' && (
          <>
            <Text style={styles.timerLabel}>Complete! 🎉</Text>
            <Pressable style={styles.startBtn} onPress={stopWorkout}><Text style={styles.startText}>RESET</Text></Pressable>
          </>
        )}
        {(timer.phase === 'exercise' || timer.phase === 'rest') && currentExercise && (
          <>
            <Text style={styles.phaseLabel}>{timer.phase === 'exercise' ? 'EXERCISE' : 'REST'}</Text>
            <Text style={styles.exerciseName}>{timer.phase === 'exercise' ? currentExercise.name : 'Rest'}</Text>
            <Text style={styles.timerBig}>{timer.secondsRemaining}</Text>
            <Text style={styles.timerSub}>Round {timer.currentRound} / {selectedWorkout?.rounds} • Exercise {timer.currentExerciseIndex + 1} / {selectedWorkout?.exercises.length}</Text>
            {nextLabel && <Text style={styles.nextUp}>Next: {nextLabel}</Text>}
            <View style={{ flexDirection: 'row', gap: 12, marginTop: 16 }}>
              <Pressable style={styles.secondaryBtn} onPress={pauseResume}>
                <Text style={styles.secondaryText}>{timer.isRunning ? 'PAUSE' : 'RESUME'}</Text>
              </Pressable>
              <Pressable style={styles.stopBtn} onPress={stopWorkout}>
                <Text style={styles.stopText}>STOP</Text>
              </Pressable>
            </View>
          </>
        )}
      </View>

      {selectedWorkout && (
        <View style={{ marginTop: 16 }}>
          <View style={styles.headerRow}>
            <Text style={styles.sectionTitle}>Current Workout</Text>
            <Link href={{ pathname: '/tools/interval-timer/editor', params: { id: selectedWorkout.id } }} asChild>
              <Pressable style={styles.smallBtn}><Text style={styles.smallBtnText}>Edit</Text></Pressable>
            </Link>
          </View>
          {selectedWorkout.exercises.map((ex, i) => (
            <View key={ex.id} style={styles.exRow}>
              <Text style={styles.exEmoji}>{ex.image || '•'}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.exName}>{ex.name}</Text>
                <Text style={styles.exDesc}>{ex.description || `${ex.durationSeconds}s`}</Text>
              </View>
              <Text style={styles.exDur}>{ex.durationSeconds}s</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

function makeStyles(isDark: boolean) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: isDark ? '#000' : '#f5f5f5' },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    sectionTitle: { fontSize: 20, fontWeight: '700', color: isDark ? '#fff' : '#111' },
    smallBtn: { backgroundColor: '#0a84ff', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
    smallBtnText: { color: '#fff', fontWeight: '600' },
    workoutCard: { backgroundColor: isDark ? '#1c1c1e' : '#fff', padding: 14, borderRadius: 12, marginBottom: 8, borderWidth: 2, borderColor: 'transparent' },
    selectedCard: { borderColor: '#0a84ff' },
    workoutName: { fontSize: 17, fontWeight: '600', color: isDark ? '#fff' : '#111' },
    workoutMeta: { color: isDark ? '#aaa' : '#666', marginTop: 2 },
    linkBtn: { paddingVertical: 8 },
    linkText: { color: '#0a84ff', fontWeight: '500' },
    timerBox: { backgroundColor: isDark ? '#1c1c1e' : '#fff', borderRadius: 16, padding: 24, alignItems: 'center', marginTop: 12 },
    timerLabel: { fontSize: 22, fontWeight: '600', color: isDark ? '#fff' : '#111' },
    phaseLabel: { fontSize: 14, fontWeight: '700', color: '#0a84ff', letterSpacing: 2 },
    exerciseName: { fontSize: 26, fontWeight: '800', color: isDark ? '#fff' : '#111', marginTop: 4, textAlign: 'center' },
    timerBig: { fontSize: 84, fontWeight: '200', color: isDark ? '#fff' : '#111', marginVertical: 8 },
    timerSub: { color: isDark ? '#aaa' : '#666', textAlign: 'center' },
    nextUp: { color: isDark ? '#8e8e93' : '#888', textAlign: 'center', fontSize: 13, marginTop: 6, fontStyle: 'italic' },
    startBtn: { backgroundColor: '#30d158', paddingHorizontal: 48, paddingVertical: 16, borderRadius: 30, marginTop: 16 },
    startText: { color: '#fff', fontSize: 20, fontWeight: '800', letterSpacing: 1 },
    secondaryBtn: { backgroundColor: isDark ? '#333' : '#e5e5e5', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 20 },
    secondaryText: { fontWeight: '700', color: isDark ? '#fff' : '#111' },
    stopBtn: { backgroundColor: '#ff3b30', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 20 },
    stopText: { color: '#fff', fontWeight: '700' },
    exRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: isDark ? '#1c1c1e' : '#fff', padding: 12, borderRadius: 10, marginBottom: 6 },
    exEmoji: { fontSize: 24, marginRight: 12, width: 32, textAlign: 'center' },
    exName: { fontWeight: '600', color: isDark ? '#fff' : '#111' },
    exDesc: { color: isDark ? '#aaa' : '#666', fontSize: 12, marginTop: 2 },
    exDur: { fontWeight: '600', color: isDark ? '#aaa' : '#555', marginLeft: 8 },
  });
}
