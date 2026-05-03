import dayjs from 'dayjs';
import { useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type ListKey = 'today' | 'remember';

type Task = {
  id: string;
  title: string;
  due: string;
};

type Note = {
  id: string;
  text: string;
};

const LISTS: { key: ListKey; label: string }[] = [
  { key: 'today', label: 'Today' },
  { key: 'remember', label: 'Remember' },
];

const DUMMY_TASKS: Task[] = [
  { id: '1', title: 'Morning standup with team', due: '2026-05-03 09:00' },
  { id: '2', title: 'Review pull requests', due: '2026-05-03 11:30' },
  { id: '3', title: 'Lunch with Priya', due: '2026-05-03 13:15' },
  { id: '4', title: 'Dentist appointment', due: '2026-05-03 16:45' },
  { id: '5', title: 'Send invoice to client', due: '2026-05-04 10:00' },
];

const INITIAL_NOTES: Note[] = [
  { id: 'n1', text: 'Idea: weekly review template inspired by GTD' },
  { id: 'n2', text: 'Try the new ramen place on MG Road' },
  { id: 'n3', text: 'Book recommendation from Aman: "Shape Up"' },
];

function formatDate(due: string) {
  const d = dayjs(due);
  const today = dayjs().startOf('day');
  const diff = d.startOf('day').diff(today, 'day');
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  return d.format('ddd, MMM D');
}

function formatTime(due: string) {
  return dayjs(due).format('h:mm A');
}

export default function TasksScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const palette = Colors[colorScheme];
  const cardBackground = colorScheme === 'dark' ? '#1f2123' : '#ffffff';
  const cardBorder = colorScheme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(17,24,28,0.08)';
  const checkBorder = colorScheme === 'dark' ? 'rgba(255,255,255,0.25)' : 'rgba(17,24,28,0.25)';
  const tabDivider = colorScheme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(17,24,28,0.08)';
  const inputBackground =
    colorScheme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(17,24,28,0.03)';

  const [activeList, setActiveList] = useState<ListKey>('today');
  const [notes, setNotes] = useState<Note[]>(INITIAL_NOTES);
  const [composing, setComposing] = useState(false);
  const [draft, setDraft] = useState('');
  const inputRef = useRef<TextInput>(null);

  const counts = useMemo(
    () => ({ today: DUMMY_TASKS.length, remember: notes.length }),
    [notes.length],
  );

  const startComposing = () => {
    setComposing(true);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const cancelComposing = () => {
    setComposing(false);
    setDraft('');
  };

  const saveNote = () => {
    const text = draft.trim();
    if (!text) {
      cancelComposing();
      return;
    }
    setNotes((prev) => [{ id: `n-${Date.now()}`, text }, ...prev]);
    setDraft('');
    setComposing(false);
  };

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText type="title">Tasks</ThemedText>
      </View>

      <View style={[styles.tabsRow, { borderBottomColor: tabDivider }]}>
        {LISTS.map((l) => {
          const active = l.key === activeList;
          return (
            <Pressable
              key={l.key}
              onPress={() => setActiveList(l.key)}
              style={styles.tabButton}>
              <View style={styles.tabLabelRow}>
                <ThemedText
                  style={{
                    fontSize: 15,
                    fontWeight: '600',
                    color: active ? palette.tint : palette.icon,
                  }}>
                  {l.label}
                </ThemedText>
                <ThemedText
                  style={{
                    fontSize: 12,
                    fontWeight: '600',
                    color: active ? palette.tint : palette.icon,
                    opacity: 0.7,
                  }}>
                  {counts[l.key]}
                </ThemedText>
              </View>
              <View
                style={[
                  styles.tabIndicator,
                  { backgroundColor: active ? palette.tint : 'transparent' },
                ]}
              />
            </Pressable>
          );
        })}
      </View>

      {activeList === 'today' ? (
        <FlatList
          data={DUMMY_TASKS}
          keyExtractor={(t) => t.id}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          renderItem={({ item }) => (
            <Pressable
              style={({ pressed }) => [
                styles.card,
                {
                  backgroundColor: cardBackground,
                  borderColor: cardBorder,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}>
              <View style={[styles.checkbox, { borderColor: checkBorder }]} />
              <View style={styles.cardBody}>
                <ThemedText style={styles.cardTitle}>{item.title}</ThemedText>
                <View style={styles.metaRow}>
                  <ThemedText style={[styles.meta, { color: palette.tint }]}>
                    {formatDate(item.due)}
                  </ThemedText>
                  <View style={[styles.dot, { backgroundColor: palette.icon }]} />
                  <ThemedText style={[styles.meta, { color: palette.icon }]}>
                    {formatTime(item.due)}
                  </ThemedText>
                </View>
              </View>
            </Pressable>
          )}
        />
      ) : (
        <FlatList
          data={notes}
          keyExtractor={(n) => n.id}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListHeaderComponent={
            <View style={styles.composerWrapper}>
              {composing ? (
                <View
                  style={[
                    styles.composer,
                    {
                      backgroundColor: cardBackground,
                      borderColor: cardBorder,
                    },
                  ]}>
                  <TextInput
                    ref={inputRef}
                    value={draft}
                    onChangeText={setDraft}
                    placeholder="Jot down a note…"
                    placeholderTextColor={palette.icon}
                    multiline
                    style={[
                      styles.composerInput,
                      { color: palette.text, backgroundColor: inputBackground },
                    ]}
                  />
                  <View style={styles.composerActions}>
                    <Pressable onPress={cancelComposing} style={styles.composerButton}>
                      <ThemedText style={{ color: palette.icon, fontWeight: '600' }}>
                        Cancel
                      </ThemedText>
                    </Pressable>
                    <Pressable
                      onPress={saveNote}
                      style={[styles.composerButton, { backgroundColor: palette.tint }]}>
                      <ThemedText
                        style={{ color: palette.background, fontWeight: '700' }}>
                        Save
                      </ThemedText>
                    </Pressable>
                  </View>
                </View>
              ) : (
                <Pressable
                  onPress={startComposing}
                  style={({ pressed }) => [
                    styles.newNoteButton,
                    {
                      backgroundColor: palette.tint,
                      opacity: pressed ? 0.85 : 1,
                    },
                  ]}>
                  <ThemedText
                    style={{
                      color: palette.background,
                      fontWeight: '700',
                      fontSize: 15,
                    }}>
                    + New note
                  </ThemedText>
                </Pressable>
              )}
            </View>
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <ThemedText style={{ color: palette.icon }}>
                No notes yet. Tap "New note" to dump one.
              </ThemedText>
            </View>
          }
          renderItem={({ item }) => (
            <View
              style={[
                styles.noteCard,
                { backgroundColor: cardBackground, borderColor: cardBorder },
              ]}>
              <ThemedText style={styles.noteText}>{item.text}</ThemedText>
            </View>
          )}
        />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 56,
    paddingHorizontal: 16,
  },
  header: {
    paddingHorizontal: 4,
    marginBottom: 12,
    gap: 4,
  },
  tabsRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    marginBottom: 16,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 8,
  },
  tabLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingBottom: 10,
  },
  tabIndicator: {
    height: 2,
    width: '60%',
    borderRadius: 2,
  },
  listContent: {
    paddingBottom: 32,
  },
  separator: {
    height: 10,
  },
  empty: {
    paddingTop: 48,
    alignItems: 'center',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
  },
  cardBody: {
    flex: 1,
    gap: 4,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  meta: {
    fontSize: 13,
    fontWeight: '500',
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    opacity: 0.6,
  },
  composerWrapper: {
    marginBottom: 12,
  },
  newNoteButton: {
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  composer: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    gap: 10,
  },
  composerInput: {
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  composerActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  composerButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  noteCard: {
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  noteText: {
    fontSize: 15,
    lineHeight: 22,
  },
});
