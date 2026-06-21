import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  useColorScheme,
  Platform,
  Alert,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { PodcastModel, PodcastSettings } from '../../../lib/types';
import {
  getSettings,
  saveSettings,
  getApiKey,
  setApiKey,
  clearApiKey,
} from '../../../lib/podcastStorage';

const MODELS: { id: PodcastModel; label: string; sub: string }[] = [
  { id: 'claude-opus-4-8', label: 'Opus 4.8', sub: 'Best quality' },
  { id: 'claude-haiku-4-5', label: 'Haiku 4.5', sub: 'Cheapest' },
];

export default function PodcastSettingsScreen() {
  const isDark = useColorScheme() === 'dark';
  const styles = makeStyles(isDark);

  const [key, setKey] = useState('');
  const [hadKey, setHadKey] = useState(false);
  const [settings, setSettings] = useState<PodcastSettings>({ model: 'claude-opus-4-8', rate: 0.9 });

  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  async function load() {
    setSettings(await getSettings());
    const existing = await getApiKey();
    setHadKey(!!existing);
    setKey(existing ?? '');
  }

  async function saveKey() {
    const trimmed = key.trim();
    if (!trimmed) {
      await clearApiKey();
      setHadKey(false);
      Alert.alert('API key cleared');
      return;
    }
    await setApiKey(trimmed);
    setHadKey(true);
    Alert.alert('API key saved');
  }

  async function update(patch: Partial<PodcastSettings>) {
    const next = { ...settings, ...patch };
    setSettings(next);
    await saveSettings(next);
  }

  if (Platform.OS === 'web') {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.notice}>
          Settings are iPhone-only — the API key is stored in the device Keychain.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.label}>Anthropic API key</Text>
      <TextInput
        style={styles.input}
        value={key}
        onChangeText={setKey}
        placeholder={hadKey ? '••••••••' : 'sk-ant-…'}
        placeholderTextColor="#888"
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Pressable style={styles.saveBtn} onPress={saveKey}>
        <Text style={styles.saveText}>Save key</Text>
      </Pressable>
      <Text style={styles.help}>
        Stored only in this device&apos;s Keychain — never uploaded, never in the app. Get a key at
        console.anthropic.com. Generating an episode costs roughly $0.05–$0.30 depending on the
        model.
      </Text>

      <Text style={[styles.label, { marginTop: 24 }]}>Model</Text>
      <View style={styles.row}>
        {MODELS.map((m) => {
          const active = settings.model === m.id;
          return (
            <Pressable
              key={m.id}
              style={[styles.modelBtn, active && styles.modelBtnActive]}
              onPress={() => update({ model: m.id })}
            >
              <Text style={[styles.modelLabel, active && { color: '#fff' }]}>{m.label}</Text>
              <Text style={[styles.modelSub, active && { color: '#e5f0ff' }]}>{m.sub}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={[styles.label, { marginTop: 24 }]}>Speaking rate</Text>
      <View style={styles.rateRow}>
        <Pressable
          style={styles.stepBtn}
          onPress={() => update({ rate: Math.max(0.5, Math.round((settings.rate - 0.1) * 10) / 10) })}
        >
          <Text style={styles.stepText}>–</Text>
        </Pressable>
        <Text style={styles.rateValue}>{settings.rate.toFixed(1)}×</Text>
        <Pressable
          style={styles.stepBtn}
          onPress={() => update({ rate: Math.min(1.2, Math.round((settings.rate + 0.1) * 10) / 10) })}
        >
          <Text style={styles.stepText}>+</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

function makeStyles(isDark: boolean) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: isDark ? '#000' : '#f5f5f5' },
    center: { alignItems: 'center', justifyContent: 'center', padding: 32 },
    notice: { color: isDark ? '#aaa' : '#555', textAlign: 'center', lineHeight: 22, fontSize: 15 },
    label: { color: isDark ? '#aaa' : '#555', fontSize: 13, fontWeight: '600', marginBottom: 6 },
    input: {
      backgroundColor: isDark ? '#1c1c1e' : '#fff',
      color: isDark ? '#fff' : '#000',
      padding: 12,
      borderRadius: 10,
      marginBottom: 12,
      fontSize: 16,
    },
    saveBtn: { backgroundColor: '#0a84ff', padding: 14, borderRadius: 10, alignItems: 'center' },
    saveText: { color: '#fff', fontWeight: '700' },
    help: { color: isDark ? '#888' : '#777', fontSize: 13, lineHeight: 19, marginTop: 12 },
    row: { flexDirection: 'row', gap: 12 },
    modelBtn: {
      flex: 1,
      backgroundColor: isDark ? '#1c1c1e' : '#fff',
      padding: 14,
      borderRadius: 12,
      borderWidth: 2,
      borderColor: 'transparent',
    },
    modelBtnActive: { backgroundColor: '#0a84ff', borderColor: '#0a84ff' },
    modelLabel: { fontSize: 16, fontWeight: '700', color: isDark ? '#fff' : '#111' },
    modelSub: { fontSize: 12, color: isDark ? '#aaa' : '#666', marginTop: 2 },
    rateRow: { flexDirection: 'row', alignItems: 'center', gap: 20 },
    stepBtn: {
      backgroundColor: isDark ? '#333' : '#e5e5e5',
      width: 48,
      height: 48,
      borderRadius: 24,
      alignItems: 'center',
      justifyContent: 'center',
    },
    stepText: { fontSize: 24, fontWeight: '700', color: isDark ? '#fff' : '#111' },
    rateValue: { fontSize: 20, fontWeight: '700', color: isDark ? '#fff' : '#111', minWidth: 56, textAlign: 'center' },
  });
}
