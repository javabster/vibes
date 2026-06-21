import { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView, useColorScheme, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Workout, Exercise } from '../../../lib/types';
import { getWorkout, upsertWorkout, generateId, deleteWorkout, getWorkouts } from '../../../lib/storage';
import { exerciseDirectory } from '../../../lib/exerciseLibrary';

export default function Editor() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const styles = makeStyles(isDark);

  const [name, setName] = useState('My Workout');
  const [rounds, setRounds] = useState('3');
  const [restDuration, setRestDuration] = useState('20');
  const [exercises, setExercises] = useState<Exercise[]>([]);

  useEffect(() => { load(); }, [id]);

  async function load() {
    if (id) {
      const w = await getWorkout(id as string);
      if (w) {
        setName(w.name);
        setRounds(String(w.rounds));
        setRestDuration(String(w.restDuration));
        setExercises(w.exercises);
      }
    } else {
      // default with 3 exercises
      setExercises([
        { id: generateId(), name: 'Push-ups', durationSeconds: 40 },
        { id: generateId(), name: 'Squats', durationSeconds: 40 },
        { id: generateId(), name: 'Plank', durationSeconds: 40 },
      ]);
    }
  }

  function addExercise() {
    setExercises([...exercises, { id: generateId(), name: 'New Exercise', durationSeconds: 40 }]);
  }

  function updateExercise(idx: number, patch: Partial<Exercise>) {
    const copy = [...exercises];
    copy[idx] = { ...copy[idx], ...patch };
    setExercises(copy);
  }

  function removeExercise(idx: number) {
    setExercises(exercises.filter((_, i) => i !== idx));
  }

  function addFromDirectory(dirName: string) {
    const info = exerciseDirectory.find(e => e.name === dirName);
    if (!info) return;
    setExercises([...exercises, { id: generateId(), name: info.name, durationSeconds: 40, description: info.description, image: info.image }]);
  }

  async function save() {
    if (!name.trim()) { Alert.alert('Name required'); return; }
    if (exercises.length === 0) { Alert.alert('Add at least one exercise'); return; }
    const now = new Date().toISOString();
    const existing = id ? await getWorkout(id as string) : null;
    const workout: Workout = {
      id: (id as string) || generateId(),
      name: name.trim(),
      rounds: parseInt(rounds) || 1,
      restDuration: parseInt(restDuration) || 20,
      exercises: exercises.map(e => ({ ...e, durationSeconds: e.durationSeconds || 40 })),
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
    await upsertWorkout(workout);
    router.back();
  }

  async function handleDelete() {
    if (!id) return;
    Alert.alert('Delete workout?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await deleteWorkout(id as string); router.back(); } },
    ]);
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.label}>Workout Name</Text>
      <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="e.g. Morning HIIT" placeholderTextColor="#888" />

      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>Rounds</Text>
          <TextInput style={styles.input} value={rounds} onChangeText={setRounds} keyboardType="number-pad" />
        </View>
        <View style={{ width: 12 }} />
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>Rest sec</Text>
          <TextInput style={styles.input} value={restDuration} onChangeText={setRestDuration} keyboardType="number-pad" />
        </View>
      </View>

      <Text style={[styles.label, { marginTop: 16 }]}>Exercises</Text>
      {exercises.length > 0 && (
        <View style={styles.exColHeader}>
          <Text style={[styles.colHeaderText, { flex: 1 }]}>Name</Text>
          <Text style={[styles.colHeaderText, { width: 70, marginLeft: 8, textAlign: 'center' }]}>Sec</Text>
          <View style={{ width: 40, marginLeft: 8 }} />
        </View>
      )}
      {exercises.map((ex, idx) => (
        <View key={ex.id} style={styles.exCard}>
          <TextInput style={[styles.input, { flex: 1, marginBottom: 0 }]} value={ex.name} onChangeText={t => updateExercise(idx, { name: t })} />
          <TextInput style={[styles.input, { width: 70, marginLeft: 8, marginBottom: 0, textAlign: 'center' }]} value={String(ex.durationSeconds)} onChangeText={t => updateExercise(idx, { durationSeconds: parseInt(t) || 0 })} keyboardType="number-pad" />
          <Pressable onPress={() => removeExercise(idx)} style={styles.delBtn}><Text style={{ color: '#fff' }}>✕</Text></Pressable>
        </View>
      ))}

      <Pressable style={styles.addBtn} onPress={addExercise}><Text style={styles.addText}>+ Add blank exercise</Text></Pressable>

      <Text style={[styles.label, { marginTop: 12 }]}>Quick add from directory</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
        {exerciseDirectory.map(e => (
          <Pressable key={e.name} style={styles.chip} onPress={() => addFromDirectory(e.name)}>
            <Text style={styles.chipText}>{e.image} {e.name}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <Pressable style={styles.saveBtn} onPress={save}><Text style={styles.saveText}>Save Workout</Text></Pressable>
      {id && <Pressable style={styles.deleteBtn} onPress={handleDelete}><Text style={styles.deleteText}>Delete Workout</Text></Pressable>}
    </ScrollView>
  );
}

function makeStyles(isDark: boolean) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: isDark ? '#000' : '#f5f5f5' },
    label: { color: isDark ? '#aaa' : '#555', fontSize: 13, fontWeight: '600', marginBottom: 6 },
    input: { backgroundColor: isDark ? '#1c1c1e' : '#fff', color: isDark ? '#fff' : '#000', padding: 12, borderRadius: 10, marginBottom: 12, fontSize: 16 },
    row: { flexDirection: 'row' },
    exColHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
    colHeaderText: { color: isDark ? '#888' : '#777', fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
    exCard: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
    delBtn: { backgroundColor: '#ff3b30', width: 40, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
    addBtn: { backgroundColor: isDark ? '#222' : '#e9e9e9', padding: 12, borderRadius: 10, alignItems: 'center', marginBottom: 8 },
    addText: { fontWeight: '600', color: isDark ? '#0a84ff' : '#0a84ff' },
    chip: { backgroundColor: isDark ? '#1c1c1e' : '#fff', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, marginRight: 8 },
    chipText: { color: isDark ? '#fff' : '#111' },
    saveBtn: { backgroundColor: '#0a84ff', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 8 },
    saveText: { color: '#fff', fontWeight: '700', fontSize: 17 },
    deleteBtn: { padding: 16, alignItems: 'center', marginTop: 4 },
    deleteText: { color: '#ff3b30', fontWeight: '600' },
  });
}
