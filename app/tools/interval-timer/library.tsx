import { View, Text, ScrollView, StyleSheet, useColorScheme } from 'react-native';
import { exerciseDirectory } from '../../../lib/exerciseLibrary';

export default function Library() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const styles = makeStyles(isDark);

  const categories = ['strength', 'cardio', 'core', 'mobility'] as const;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.intro}>Common exercises with form cues. Add these to your custom workouts in the editor. Images are emoji placeholders for now — replace assets/images/exercises/ with real photos later.</Text>
      {categories.map(cat => (
        <View key={cat} style={{ marginBottom: 20 }}>
          <Text style={styles.cat}>{cat.toUpperCase()}</Text>
          {exerciseDirectory.filter(e => e.category === cat).map(e => (
            <View key={e.name} style={styles.card}>
              <Text style={styles.emoji}>{e.image}</Text>
              <View style={{ flex: 1 }}>
                <View style={styles.nameRow}>
                  <Text style={styles.name}>{e.name}</Text>
                  {e.equipment && <Text style={styles.equipmentTag}>{e.equipment}</Text>}
                </View>
                <Text style={styles.desc}>{e.description}</Text>
              </View>
            </View>
          ))}
        </View>
      ))}
    </ScrollView>
  );
}

function makeStyles(isDark: boolean) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: isDark ? '#000' : '#f5f5f5' },
    intro: { color: isDark ? '#aaa' : '#555', marginBottom: 16, lineHeight: 20 },
    cat: { fontSize: 12, fontWeight: '700', letterSpacing: 1.5, color: '#0a84ff', marginBottom: 8 },
    card: { flexDirection: 'row', backgroundColor: isDark ? '#1c1c1e' : '#fff', padding: 14, borderRadius: 12, marginBottom: 8, alignItems: 'center' },
    emoji: { fontSize: 28, marginRight: 12, width: 40, textAlign: 'center' },
    nameRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
    name: { fontSize: 16, fontWeight: '600', color: isDark ? '#fff' : '#111' },
    equipmentTag: { fontSize: 11, fontWeight: '600', color: '#0a84ff', backgroundColor: isDark ? '#0a3a66' : '#dbeeff', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, marginLeft: 8, textTransform: 'capitalize' },
    desc: { color: isDark ? '#aaa' : '#666', marginTop: 2, fontSize: 13 },
  });
}
