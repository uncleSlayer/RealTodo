import dayjs from 'dayjs';
import { useCallback, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { Calendar, ICalendarEventBase, Mode } from 'react-native-big-calendar';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type ViewKey = 'day' | 'week' | 'month' | 'year';

const VIEWS: { key: ViewKey; label: string }[] = [
  { key: 'day', label: 'Day' },
  { key: 'week', label: 'Week' },
  { key: 'month', label: 'Month' },
  { key: 'year', label: 'Year' },
];

const MODE_BY_VIEW: Record<Exclude<ViewKey, 'year'>, Mode> = {
  day: 'day',
  week: 'week',
  month: 'month',
};

const EMPTY_EVENTS: ICalendarEventBase[] = [];

const MONTH_LABELS = Array.from({ length: 12 }, (_, m) => dayjs().month(m).format('MMM'));

type Palette = (typeof Colors)['light'];

export default function CalendarScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const palette = Colors[colorScheme];
  const { height } = useWindowDimensions();
  const [view, setView] = useState<ViewKey>('month');
  const [anchor, setAnchor] = useState(dayjs());

  const dateProp = useMemo(() => anchor.toDate(), [anchor]);

  const handleChangeDate = useCallback((range: [Date, Date]) => {
    const next = dayjs(range[0]);
    setAnchor((prev) => (next.isSame(prev, 'day') ? prev : next));
  }, []);

  const gridLine = colorScheme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(17,24,28,0.08)';
  const softBorder = colorScheme === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(17,24,28,0.10)';
  const fieldBg = colorScheme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(17,24,28,0.03)';

  const calendarTheme = useMemo(
    () => ({
      palette: {
        primary: { main: palette.tint, contrastText: palette.background },
        gray: {
          100: gridLine,
          200: gridLine,
          300: palette.icon,
          500: palette.icon,
          800: palette.text,
        },
      },
    }),
    [palette, gridLine],
  );

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText type="title">Calendar</ThemedText>
        {view === 'month' || view === 'year' ? (
          <DatePickerField
            value={anchor}
            onChange={setAnchor}
            mode={view === 'year' ? 'year' : 'month'}
            palette={palette}
            softBorder={softBorder}
            fieldBg={fieldBg}
          />
        ) : (
          <ThemedText style={{ color: palette.icon }}>{anchor.format('MMMM YYYY')}</ThemedText>
        )}
      </View>

      <View style={styles.toggleRow}>
        {VIEWS.map((v) => {
          const active = v.key === view;
          return (
            <Pressable
              key={v.key}
              onPress={() => setView(v.key)}
              style={[
                styles.toggleButton,
                {
                  backgroundColor: active ? palette.tint : 'transparent',
                  borderColor: palette.tint,
                },
              ]}>
              <ThemedText
                style={{
                  color: active ? palette.background : palette.tint,
                  fontWeight: '600',
                }}>
                {v.label}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.calendarWrapper}>
        {view === 'year' ? (
          <YearView
            year={anchor.year()}
            onSelectMonth={(monthIndex) => {
              setAnchor(anchor.month(monthIndex).date(1));
              setView('month');
            }}
            palette={palette}
            softBorder={softBorder}
          />
        ) : (
          <View
            style={[
              styles.calendarFrame,
              { borderColor: softBorder, backgroundColor: palette.background },
            ]}>
            <Calendar
              events={EMPTY_EVENTS}
              height={height - 240}
              mode={MODE_BY_VIEW[view as Exclude<ViewKey, 'year'>]}
              date={dateProp}
              onChangeDate={handleChangeDate}
              swipeEnabled={view !== 'month'}
              theme={calendarTheme}
            />
          </View>
        )}
      </View>
    </ThemedView>
  );
}

function DatePickerField({
  value,
  onChange,
  mode,
  palette,
  softBorder,
  fieldBg,
}: {
  value: dayjs.Dayjs;
  onChange: (next: dayjs.Dayjs) => void;
  mode: 'month' | 'year';
  palette: Palette;
  softBorder: string;
  fieldBg: string;
}) {
  const [open, setOpen] = useState(false);
  const [draftYear, setDraftYear] = useState(value.year());

  const handleOpen = () => {
    setDraftYear(value.year());
    setOpen(true);
  };

  const handlePickMonth = (m: number) => {
    onChange(value.year(draftYear).month(m).date(1));
    setOpen(false);
  };

  const handlePickYear = (y: number) => {
    onChange(value.year(y));
    setOpen(false);
  };

  const label = mode === 'year' ? value.format('YYYY') : value.format('MMMM YYYY');
  const yearPageStart = draftYear - ((draftYear % 12) + 12) % 12;

  return (
    <>
      <Pressable
        onPress={handleOpen}
        style={[
          styles.pickerField,
          { borderColor: softBorder, backgroundColor: fieldBg },
        ]}>
        <ThemedText style={{ color: palette.text, fontWeight: '600', fontSize: 16 }}>
          {label}
        </ThemedText>
        <ThemedText style={{ color: palette.icon, fontSize: 16 }}>▾</ThemedText>
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setOpen(false)}>
          <Pressable
            style={[
              styles.modalCard,
              { backgroundColor: palette.background, borderColor: softBorder },
            ]}
            onPress={() => {}}>
            <View style={styles.stepperRow}>
              <Pressable
                hitSlop={12}
                onPress={() =>
                  setDraftYear((y) => (mode === 'year' ? y - 12 : y - 1))
                }>
                <ThemedText style={[styles.stepperBtn, { color: palette.tint }]}>‹</ThemedText>
              </Pressable>
              <ThemedText style={[styles.modalTitle, { color: palette.text }]}>
                {mode === 'year' ? `${yearPageStart} – ${yearPageStart + 11}` : draftYear}
              </ThemedText>
              <Pressable
                hitSlop={12}
                onPress={() =>
                  setDraftYear((y) => (mode === 'year' ? y + 12 : y + 1))
                }>
                <ThemedText style={[styles.stepperBtn, { color: palette.tint }]}>›</ThemedText>
              </Pressable>
            </View>

            <View style={styles.pickerGrid}>
              {mode === 'month'
                ? MONTH_LABELS.map((label, m) => {
                    const isSelected = value.year() === draftYear && value.month() === m;
                    return (
                      <Pressable
                        key={m}
                        onPress={() => handlePickMonth(m)}
                        style={[
                          styles.pickerCell,
                          {
                            backgroundColor: isSelected ? palette.tint : 'transparent',
                            borderColor: isSelected ? palette.tint : softBorder,
                          },
                        ]}>
                        <ThemedText
                          style={{
                            color: isSelected ? palette.background : palette.text,
                            fontWeight: '600',
                          }}>
                          {label}
                        </ThemedText>
                      </Pressable>
                    );
                  })
                : Array.from({ length: 12 }, (_, i) => {
                    const y = yearPageStart + i;
                    const isSelected = y === value.year();
                    return (
                      <Pressable
                        key={y}
                        onPress={() => handlePickYear(y)}
                        style={[
                          styles.pickerCell,
                          {
                            backgroundColor: isSelected ? palette.tint : 'transparent',
                            borderColor: isSelected ? palette.tint : softBorder,
                          },
                        ]}>
                        <ThemedText
                          style={{
                            color: isSelected ? palette.background : palette.text,
                            fontWeight: '600',
                          }}>
                          {y}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

function YearView({
  year,
  onSelectMonth,
  palette,
  softBorder,
}: {
  year: number;
  onSelectMonth: (monthIndex: number) => void;
  palette: Palette;
  softBorder: string;
}) {
  const months = Array.from({ length: 12 }, (_, i) => i);
  const today = dayjs();

  return (
    <ScrollView contentContainerStyle={styles.yearGrid}>
      {months.map((m) => {
        const monthStart = dayjs().year(year).month(m).date(1);
        const daysInMonth = monthStart.daysInMonth();
        const firstWeekday = monthStart.day();
        const cells: (number | null)[] = [
          ...Array(firstWeekday).fill(null),
          ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
        ];
        while (cells.length % 7 !== 0) cells.push(null);

        return (
          <Pressable
            key={m}
            style={[styles.monthCard, { borderColor: softBorder }]}
            onPress={() => onSelectMonth(m)}>
            <ThemedText style={[styles.monthTitle, { color: palette.tint }]}>
              {monthStart.format('MMM')}
            </ThemedText>
            <View style={styles.weekdayRow}>
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                <ThemedText
                  key={i}
                  style={[styles.miniCell, styles.weekdayLabel, { color: palette.icon }]}>
                  {d}
                </ThemedText>
              ))}
            </View>
            <View style={styles.daysGrid}>
              {cells.map((day, i) => {
                const isToday =
                  day !== null &&
                  today.year() === year &&
                  today.month() === m &&
                  today.date() === day;
                return (
                  <View
                    key={i}
                    style={[
                      styles.miniCell,
                      isToday && {
                        backgroundColor: palette.tint,
                        borderRadius: 999,
                      },
                    ]}>
                    <ThemedText
                      style={{
                        fontSize: 10,
                        textAlign: 'center',
                        color: isToday ? palette.background : palette.text,
                      }}>
                      {day ?? ''}
                    </ThemedText>
                  </View>
                );
              })}
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 56,
    paddingHorizontal: 12,
  },
  header: {
    paddingHorizontal: 4,
    marginBottom: 12,
    gap: 8,
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  calendarWrapper: {
    flex: 1,
  },
  calendarFrame: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  pickerField: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignSelf: 'flex-start',
    minWidth: 180,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  stepperBtn: {
    fontSize: 28,
    fontWeight: '600',
    paddingHorizontal: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  pickerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pickerCell: {
    width: '31%',
    flexGrow: 1,
    paddingVertical: 12,
    borderWidth: 1,
    borderRadius: 10,
    alignItems: 'center',
  },
  yearGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingBottom: 24,
  },
  monthCard: {
    width: '32%',
    borderWidth: 1,
    borderRadius: 14,
    padding: 8,
    marginBottom: 10,
  },
  monthTitle: {
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 4,
  },
  weekdayRow: {
    flexDirection: 'row',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  miniCell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekdayLabel: {
    fontSize: 9,
    fontWeight: '600',
  },
});
