import { View, Text, Pressable, StyleSheet, ScrollView, useColorScheme } from 'react-native';
import { Link } from 'expo-router';
import { toolsRegistry } from '../lib/toolsRegistry';

export default function Home() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const styles = makeStyles(isDark);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.title}>Vibes</Text>
      <Text style={styles.subtitle}>Your personal toolkit. Tap a tool to start.</Text>

      {toolsRegistry.map(tool => (
        <Link key={tool.id} href={tool.route as any} asChild>
          <Pressable style={styles.card}>
            <Text style={styles.icon}>{tool.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>{tool.name}</Text>
              <Text style={styles.cardDesc}>{tool.description}</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        </Link>
      ))}

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Add new tools by creating a folder in app/tools/ and registering in lib/toolsRegistry.ts
        </Text>
      </View>
    </ScrollView>
  );
}

function makeStyles(isDark: boolean) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: isDark ? '#000' : '#f6f6f6' },
    title: { fontSize: 34, fontWeight: '800', color: isDark ? '#fff' : '#111', marginTop: 12 },
    subtitle: { fontSize: 16, color: isDark ? '#aaa' : '#555', marginBottom: 24 },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: isDark ? '#1c1c1e' : '#fff',
      padding: 16,
      borderRadius: 14,
      marginBottom: 12,
      shadowColor: '#000',
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 1,
    },
    icon: { fontSize: 32, marginRight: 14 },
    cardTitle: { fontSize: 18, fontWeight: '600', color: isDark ? '#fff' : '#111' },
    cardDesc: { fontSize: 14, color: isDark ? '#aaa' : '#666', marginTop: 2 },
    chevron: { fontSize: 28, color: isDark ? '#555' : '#ccc', marginLeft: 8 },
    footer: { marginTop: 32, padding: 12 },
    footerText: { color: isDark ? '#666' : '#999', fontSize: 13, textAlign: 'center' },
  });
}
