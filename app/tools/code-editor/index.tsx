import React, { useState, useMemo } from 'react';
import {
  View, Text, Pressable, StyleSheet, ScrollView, useColorScheme,
  Alert, TextInput, Modal,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Snippet, CodeLanguage } from '../../../lib/types';
import {
  getSnippets, deleteSnippet, upsertSnippet, newSnippet,
  LANGUAGES, languageFromFilename, languageLabel,
} from '../../../lib/codeStorage';

export default function CodeEditorHome() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const styles = makeStyles(isDark);

  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [showNew, setShowNew] = useState(false);
  const [newName, setNewName] = useState('');
  const [pickedLang, setPickedLang] = useState<CodeLanguage | null>(null);

  // If user hasn't manually picked a language, mirror the filename extension.
  const effectiveLang: CodeLanguage = useMemo(
    () => pickedLang ?? languageFromFilename(newName || 'untitled'),
    [pickedLang, newName]
  );

  useFocusEffect(
    React.useCallback(() => {
      load();
    }, [])
  );

  async function load() {
    setSnippets(await getSnippets());
  }

  function resetModal() {
    setNewName('');
    setPickedLang(null);
    setShowNew(false);
  }

  async function createSnippet() {
    const name = newName.trim() || 'untitled';
    const snippet = newSnippet(name, effectiveLang);
    await upsertSnippet(snippet);
    resetModal();
    router.push({ pathname: '/tools/code-editor/editor', params: { id: snippet.id } });
  }

  function confirmDelete(s: Snippet) {
    Alert.alert(
      'Delete snippet?',
      `"${s.name}" will be permanently removed.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => { await deleteSnippet(s.id); await load(); },
        },
      ]
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>Snippets</Text>
        <Pressable style={styles.smallBtn} onPress={() => setShowNew(true)}>
          <Text style={styles.smallBtnText}>+ New</Text>
        </Pressable>
      </View>

      {snippets.length === 0 && (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No snippets yet.</Text>
          <Text style={styles.emptyHint}>Tap “+ New” to create your first one.</Text>
        </View>
      )}

      {snippets.map(s => (
        <Pressable
          key={s.id}
          onPress={() => router.push({ pathname: '/tools/code-editor/editor', params: { id: s.id } })}
          onLongPress={() => confirmDelete(s)}
          style={styles.card}
        >
          <View style={{ flex: 1 }}>
            <Text style={styles.cardName}>{s.name}</Text>
            <Text style={styles.cardMeta}>
              {languageLabel(s.language)} • {s.content.split('\n').length} lines • {formatDate(s.updatedAt)}
            </Text>
          </View>
          <Text style={styles.chev}>›</Text>
        </Pressable>
      ))}

      {snippets.length > 0 && (
        <Text style={styles.hint}>Long-press a snippet to delete.</Text>
      )}

      <Modal visible={showNew} animationType="fade" transparent onRequestClose={resetModal}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>New snippet</Text>
            <TextInput
              style={styles.input}
              placeholder="filename.py"
              placeholderTextColor={isDark ? '#666' : '#aaa'}
              value={newName}
              onChangeText={(t) => { setNewName(t); }}
              autoFocus
              autoCapitalize="none"
              autoCorrect={false}
              onSubmitEditing={createSnippet}
              returnKeyType="done"
            />

            <Text style={styles.modalSubLabel}>Language</Text>
            <View style={styles.chipsWrap}>
              {LANGUAGES.map(l => {
                const selected = effectiveLang === l.id;
                const auto = pickedLang === null && selected;
                return (
                  <Pressable
                    key={l.id}
                    onPress={() => setPickedLang(l.id)}
                    style={[styles.chip, selected && styles.chipSelected]}
                  >
                    <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                      {l.label}{auto ? ' ·auto' : ''}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
              <Pressable style={[styles.modalBtn, styles.modalCancel]} onPress={resetModal}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable style={[styles.modalBtn, styles.modalCreate]} onPress={createSnippet}>
                <Text style={styles.modalCreateText}>Create</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  if (isToday) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return d.toLocaleDateString();
}

function makeStyles(isDark: boolean) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: isDark ? '#000' : '#f5f5f5' },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    sectionTitle: { fontSize: 20, fontWeight: '700', color: isDark ? '#fff' : '#111' },
    smallBtn: { backgroundColor: '#0a84ff', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
    smallBtnText: { color: '#fff', fontWeight: '600' },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: isDark ? '#1c1c1e' : '#fff',
      padding: 14,
      borderRadius: 12,
      marginBottom: 8,
    },
    cardName: { fontSize: 16, fontWeight: '600', color: isDark ? '#fff' : '#111' },
    cardMeta: { fontSize: 12, color: isDark ? '#8e8e93' : '#666', marginTop: 2 },
    chev: { fontSize: 24, color: isDark ? '#555' : '#ccc', marginLeft: 8 },
    empty: { paddingVertical: 40, alignItems: 'center' },
    emptyText: { fontSize: 16, color: isDark ? '#888' : '#666' },
    emptyHint: { fontSize: 13, color: isDark ? '#555' : '#999', marginTop: 4 },
    hint: { fontSize: 12, color: isDark ? '#555' : '#999', textAlign: 'center', marginTop: 12 },
    modalBackdrop: {
      flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center', alignItems: 'center', padding: 24,
    },
    modalCard: {
      width: '100%', maxWidth: 360,
      backgroundColor: isDark ? '#1c1c1e' : '#fff',
      borderRadius: 14, padding: 20,
    },
    modalTitle: { fontSize: 18, fontWeight: '700', color: isDark ? '#fff' : '#111', marginBottom: 12 },
    modalSubLabel: { fontSize: 12, fontWeight: '600', color: isDark ? '#8e8e93' : '#666', marginTop: 14, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
    input: {
      borderWidth: 1, borderColor: isDark ? '#333' : '#ddd',
      borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10,
      color: isDark ? '#fff' : '#111', fontSize: 16,
      backgroundColor: isDark ? '#000' : '#fafafa',
    },
    chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
    chip: {
      paddingHorizontal: 12, paddingVertical: 6,
      borderRadius: 14,
      backgroundColor: isDark ? '#2c2c2e' : '#eee',
    },
    chipSelected: { backgroundColor: '#0a84ff' },
    chipText: { fontSize: 13, fontWeight: '600', color: isDark ? '#fff' : '#111' },
    chipTextSelected: { color: '#fff' },
    modalBtn: { flex: 1, paddingVertical: 12, borderRadius: 8, alignItems: 'center' },
    modalCancel: { backgroundColor: isDark ? '#2c2c2e' : '#e5e5e5' },
    modalCancelText: { color: isDark ? '#fff' : '#111', fontWeight: '600' },
    modalCreate: { backgroundColor: '#0a84ff' },
    modalCreateText: { color: '#fff', fontWeight: '700' },
  });
}
