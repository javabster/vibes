import AsyncStorage from '@react-native-async-storage/async-storage';
import { Snippet, CodeLanguage } from './types';
import { generateId } from './storage';

const SNIPPETS_KEY = 'vibes_code_snippets_v1';

export const LANGUAGES: { id: CodeLanguage; label: string; extensions: string[] }[] = [
  { id: 'python',     label: 'Python',     extensions: ['py'] },
  { id: 'toml',       label: 'TOML',       extensions: ['toml'] },
  { id: 'json',       label: 'JSON',       extensions: ['json'] },
  { id: 'yaml',       label: 'YAML',       extensions: ['yaml', 'yml'] },
  { id: 'javascript', label: 'JavaScript', extensions: ['js', 'jsx', 'mjs', 'cjs'] },
  { id: 'typescript', label: 'TypeScript', extensions: ['ts', 'tsx'] },
  { id: 'markdown',   label: 'Markdown',   extensions: ['md', 'markdown'] },
];

export function languageFromFilename(name: string): CodeLanguage {
  const ext = name.split('.').pop()?.toLowerCase() ?? '';
  for (const lang of LANGUAGES) {
    if (lang.extensions.includes(ext)) return lang.id;
  }
  return 'python';
}

export function languageLabel(id: CodeLanguage): string {
  return LANGUAGES.find(l => l.id === id)?.label ?? id;
}

export async function getSnippets(): Promise<Snippet[]> {
  try {
    const json = await AsyncStorage.getItem(SNIPPETS_KEY);
    if (!json) return [];
    const list = JSON.parse(json) as Snippet[];
    return list.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } catch (e) {
    console.error('Failed to load snippets', e);
    return [];
  }
}

async function saveAll(snippets: Snippet[]): Promise<void> {
  await AsyncStorage.setItem(SNIPPETS_KEY, JSON.stringify(snippets));
}

export async function getSnippet(id: string): Promise<Snippet | null> {
  const all = await getSnippets();
  return all.find(s => s.id === id) ?? null;
}

export async function upsertSnippet(snippet: Snippet): Promise<void> {
  const all = await getSnippets();
  const idx = all.findIndex(s => s.id === snippet.id);
  if (idx >= 0) all[idx] = snippet;
  else all.push(snippet);
  await saveAll(all);
}

export async function deleteSnippet(id: string): Promise<void> {
  const all = await getSnippets();
  await saveAll(all.filter(s => s.id !== id));
}

export function newSnippet(name: string, language?: CodeLanguage): Snippet {
  const now = new Date().toISOString();
  return {
    id: generateId(),
    name,
    language: language ?? languageFromFilename(name),
    content: '',
    createdAt: now,
    updatedAt: now,
  };
}
