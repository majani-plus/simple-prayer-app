import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from './AppText';
import { Card } from './Card';
import { Icon } from './Icon';
import { PillButton } from './PillButton';
import { PressableScale } from './PressableScale';
import { RamadanSeal } from './RamadanCard';
import { SheetShell } from './SheetKit';
import { addDays, diffDays, parseDay } from '@/domain/dates';
import { fastDays, type FastDay } from '@/domain/ramadan';
import {
  eidChoices,
  firstDayChoices,
  isPossibleEid,
  LONG_MONTH,
  ramadanOf,
  SHORT_MONTH,
} from '@/domain/ramadanDates';
import type { PrayerDay, RamadanOffer } from '@/domain/types';
import { useDayName, useFastedAll, useIsExemptDay, useRamadanMarks } from '@/hooks/useRamadan';
import { formatDate, formatNumber } from '@/i18n/numerals';
import { useCalculationSettings, useSettingsActions } from '@/stores/settingsStore';
import { radius, spacing, useTheme } from '@/theme';
import { markHaptic } from '@/utils/haptics';

/**
 * The sheets that set Ramadan's dates and fill in its fasts (D229).
 *
 * Every one is opened by a tap, never by itself. Each date is picked from the few days that can be
 * true, so there is no calendar and no typing, and changing a date never deletes a mark.
 */

interface DateSheetProps {
  visible: boolean;
  /** The Hijri year whose date is set. */
  year: number;
  today: PrayerDay;
  onClose: () => void;
}

/** A choice that goes back to `null` each time its sheet opens again. */
function useChoice(visible: boolean) {
  const [state, setState] = useState<{ visible: boolean; picked: PrayerDay | null }>({
    visible,
    picked: null,
  });
  // Adjusted while rendering, so a reopened sheet never shows a frame of the last choice.
  if (state.visible !== visible) {
    setState({ visible, picked: visible ? null : state.picked });
  }
  return [state.picked, (picked: PrayerDay) => setState({ visible, picked })] as const;
}

/**
 * "First day of Ramadan": five days, the expected one in the middle.
 *
 * @param onSaved - The day that was saved, after it was stored. The sheet does not close itself.
 */
export function FirstDaySheet({
  visible,
  year,
  today,
  onClose,
  onSaved,
  testID = 'first-day-sheet',
}: DateSheetProps & { onSaved: (first: PrayerDay) => void; testID?: string }) {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const dayName = useDayName();
  const calculation = useCalculationSettings();
  const { setRamadanDates } = useSettingsActions();
  const marks = useRamadanMarks();
  const [picked, pick] = useChoice(visible);

  const ramadan = ramadanOf(year, calculation);
  const { expectedFirst, firstSet, eidSet } = ramadan;
  // Setting Eid stores the first day with it, so there "the expected date" may be what is stored.
  const canUseExpected = firstSet && !(eidSet && ramadan.first === expectedFirst);
  const selected = picked ?? ramadan.first;
  const choices = firstDayChoices(year, calculation);
  // A fast marked on a day this choice leaves before Ramadan. It stays where it is, and says so.
  const leftOut = Array.from({ length: 6 }, (_, index) => addDays(selected, index - 6)).find(
    (day) => day >= choices[0] && marks[day]?.fast === 'done'
  );

  return (
    <SheetShell
      visible={visible}
      title={t('ramadan.firstDay.title')}
      onClose={onClose}
      testID={testID}
    >
      <AppText variant="caption" tone="muted">
        {t('ramadan.firstDay.body')}
      </AppText>
      <View style={styles.strip} accessibilityRole="radiogroup">
        {choices.map((day) => {
          const isSelected = day === selected;
          const color = isSelected ? colors.sealFg : colors.ink;
          const labels = [
            ...(day === expectedFirst ? [t('ramadan.firstDay.expected')] : []),
            ...(day === today ? [t('ramadan.firstDay.today')] : []),
          ];
          return (
            <View key={day} style={styles.stripDay}>
              <PressableScale
                testID={`${testID}-${day}`}
                accessibilityRole="radio"
                accessibilityState={{ checked: isSelected }}
                accessibilityLabel={[dayName(day), ...labels].join(', ')}
                onPress={() => pick(day)}
                style={[
                  styles.stripFace,
                  {
                    borderColor: isSelected ? colors.accent : colors.borderMid,
                    backgroundColor: isSelected ? colors.accent : colors.card,
                  },
                ]}
              >
                <AppText
                  variant="hint"
                  italic={false}
                  color={color}
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.3}
                >
                  {formatDate(parseDay(day), i18n.language, { weekday: 'short' })}
                </AppText>
                <AppText
                  variant="rowName"
                  weight={700}
                  color={color}
                  tabularNums
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.6}
                >
                  {formatNumber(Number(day.slice(8)), i18n.language)}
                </AppText>
                {/* The check is drawn for every day so that choosing one never moves the row.
                    Hidden by opacity: Android paints an icon in `transparent` black. */}
                <View style={{ opacity: isSelected ? 1 : 0 }}>
                  <Icon name="check" size={14} color={color} />
                </View>
              </PressableScale>
              {/* The day's own label has already said it. */}
              <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                {labels.map((label) => (
                  <AppText
                    key={label}
                    variant="hint"
                    tone="muted"
                    // A fifth of the sheet: larger, the word would break. The day is named below.
                    maxFontSizeMultiplier={1.2}
                    style={styles.centred}
                  >
                    {label}
                  </AppText>
                ))}
              </View>
            </View>
          );
        })}
      </View>
      <AppText testID={`${testID}-selected`} variant="time" weight={600} style={styles.centred}>
        {dayName(selected)}
      </AppText>
      {leftOut === undefined ? null : (
        <InfoNote testID={`${testID}-kept`}>
          {t('ramadan.firstDay.kept', { date: dayName(leftOut) })}
        </InfoNote>
      )}
      <View style={styles.actions}>
        <PillButton
          testID={`${testID}-save`}
          label={t('ramadan.firstDay.save')}
          emphasis
          large
          onPress={() => {
            setRamadanDates(year, { first: selected });
            markHaptic();
            onSaved(selected);
          }}
        />
        {canUseExpected ? (
          <PillButton
            testID={`${testID}-use-expected`}
            label={t('ramadan.firstDay.useExpected')}
            large
            onPress={() => {
              setRamadanDates(year, { first: null });
              onClose();
            }}
          />
        ) : today < ramadan.first ? (
          <PillButton
            testID={`${testID}-unknown`}
            label={t('ramadan.firstDay.unknown')}
            large
            onPress={onClose}
          />
        ) : null}
      </View>
    </SheetShell>
  );
}

/** "Eid day", from the Ramadan screen and Settings: after 28, 29, 30 or 31 fasts. */
export function EidSheet({
  visible,
  year,
  onClose,
  testID = 'eid-sheet',
}: Omit<DateSheetProps, 'today'> & { testID?: string }) {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const number = (value: number) => formatNumber(value, i18n.language);
  const dayName = useDayName();
  const calculation = useCalculationSettings();
  const { setRamadanDates } = useSettingsActions();
  const [picked, pick] = useChoice(visible);

  const ramadan = ramadanOf(year, calculation);
  const selected = picked ?? (ramadan.eidSet ? ramadan.eid : null);
  const fasts = selected === null ? null : diffDays(ramadan.first, selected);

  return (
    <SheetShell visible={visible} title={t('ramadan.eid.title')} onClose={onClose} testID={testID}>
      <AppText variant="caption" tone="muted">
        {t('ramadan.eid.body', { short: number(SHORT_MONTH) })}
      </AppText>
      <View style={styles.list} accessibilityRole="radiogroup">
        {eidChoices(year, calculation).map((day) => {
          const isSelected = day === selected;
          const after = t('ramadan.eid.after', { count: diffDays(ramadan.first, day) });
          return (
            <PressableScale
              key={day}
              testID={`${testID}-${day}`}
              scale={0.98}
              accessibilityRole="radio"
              accessibilityState={{ checked: isSelected }}
              accessibilityLabel={`${dayName(day)}, ${after}`}
              onPress={() => pick(day)}
            >
              <Card border={isSelected ? 'strong' : 'faint'} style={styles.choice}>
                <View style={styles.grow}>
                  <AppText variant="rowName" weight={isSelected ? 600 : 500}>
                    {dayName(day)}
                  </AppText>
                  <AppText variant="caption" tone="muted">
                    {after}
                  </AppText>
                </View>
                {isSelected ? <Icon name="check" size={20} color={colors.accent} /> : null}
              </Card>
            </PressableScale>
          );
        })}
      </View>
      {fasts === null || fasts === SHORT_MONTH || fasts === LONG_MONTH ? null : (
        <InfoNote testID={`${testID}-unusual`}>
          {t('ramadan.eid.unusual', { short: number(SHORT_MONTH), long: number(LONG_MONTH) })}
        </InfoNote>
      )}
      <View style={styles.actions}>
        {selected === null ? null : (
          <PillButton
            testID={`${testID}-save`}
            label={t('ramadan.firstDay.save')}
            emphasis
            large
            onPress={() => {
              setRamadanDates(year, { eid: selected });
              markHaptic();
              onClose();
            }}
          />
        )}
        <PillButton
          testID={`${testID}-unknown`}
          label={t('ramadan.firstDay.unknown')}
          large
          onPress={() => {
            setRamadanDates(year, { eid: null });
            onClose();
          }}
        />
      </View>
    </SheetShell>
  );
}

/** Which sheet of fasts: after setting a past first day, back mid-Ramadan, or after it ended. */
export type FillKind = 'first' | RamadanOffer;

/** Several fasts on one sheet: tap the days that were fasted, or all of them at once. */
export function FillFastsSheet({
  visible,
  kind,
  year,
  today,
  onClose,
  testID = 'fill-fasts-sheet',
}: DateSheetProps & { kind: FillKind; testID?: string }) {
  const { t, i18n } = useTranslation();
  const dayName = useDayName();
  const calculation = useCalculationSettings();
  const { setRamadanDates } = useSettingsActions();
  const fastedAll = useFastedAll();

  const ramadan = ramadanOf(year, calculation);
  const after = kind === 'after';
  const until = after ? addDays(ramadan.eid, -1) : addDays(today, -1);
  const days = fastDays(ramadan, until);
  const number = (value: number) => formatNumber(value, i18n.language, { useGrouping: false });
  // The two ordinary answers, and whatever was already chosen.
  const eids = after
    ? eidChoices(year, calculation).filter((day) => {
        const fasts = diffDays(ramadan.first, day);
        return fasts === SHORT_MONTH || fasts === LONG_MONTH || day === ramadan.eid;
      })
    : [];

  return (
    <SheetShell
      visible={visible}
      title={
        kind === 'first' ? t('ramadan.fill.title') : t('fasts.card.heading', { year: number(year) })
      }
      onClose={onClose}
      testID={testID}
    >
      {kind === 'first' ? (
        <View style={{ gap: spacing.xs }}>
          <AppText variant="time">
            {t('ramadan.fill.started', {
              date: dayName(ramadan.first),
              day: number(diffDays(ramadan.first, today) + 1),
            })}
          </AppText>
          <AppText variant="caption" tone="muted">
            {t('ramadan.fill.tapLater')}
          </AppText>
        </View>
      ) : after ? (
        <View style={{ gap: spacing.sm, marginBottom: spacing.md }}>
          <AppText variant="time" weight={600}>
            {t('ramadan.fill.eidWas')}
          </AppText>
          <View style={styles.eids} accessibilityRole="radiogroup">
            {eids.map((day) => (
              <PillButton
                key={day}
                testID={`${testID}-eid-${day}`}
                label={dayName(day)}
                icon={day === ramadan.eid ? 'check' : undefined}
                emphasis={day === ramadan.eid}
                onPress={() => setRamadanDates(year, { eid: day })}
                style={styles.grow}
              />
            ))}
          </View>
          <AppText variant="time" weight={600} style={{ marginTop: spacing.xs }}>
            {t('ramadan.fill.tap')}
          </AppText>
        </View>
      ) : (
        <AppText variant="caption" tone="muted">
          {t('ramadan.fill.tapLater')}
        </AppText>
      )}
      <FastGrid days={days} today={today} testID={`${testID}-grid`} />
      <View style={styles.actions}>
        <PillButton
          testID={`${testID}-all`}
          label={t('ramadan.fill.all')}
          icon="done_all"
          large
          onPress={() => {
            fastedAll(ramadan, until);
            markHaptic();
          }}
        />
        <PillButton
          testID={`${testID}-done`}
          label={t('ramadan.fill.done')}
          emphasis
          large
          onPress={onClose}
        />
      </View>
    </SheetShell>
  );
}

/** Up to this many days stand in one row with their weekday; more become a numbered grid. */
const FEW_DAYS = 4;
const GRID_COLUMNS = 6;

/** One seal per fast. A day still ahead shows its number and cannot be tapped. */
export function FastGrid({
  days,
  today,
  testID,
}: {
  days: FastDay[];
  today: PrayerDay;
  testID: string;
}) {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const dayName = useDayName();
  const marks = useRamadanMarks();
  const isExemptDay = useIsExemptDay();
  const few = days.length <= FEW_DAYS;
  const number = (value: number) => formatNumber(value, i18n.language);

  return (
    <View testID={testID} style={[styles.grid, few && styles.few]}>
      {days.map(({ day, number: fast }) => {
        const ahead = day > today;
        const label = t('ramadan.fill.day', { day: number(fast) });
        return (
          <View key={day} style={[styles.gridDay, few ? null : styles.gridColumn]}>
            {ahead ? (
              <View
                accessible
                accessibilityLabel={`${label}, ${dayName(day)}`}
                accessibilityState={{ disabled: true }}
                style={[styles.ahead, { borderColor: colors.borderFaint }]}
              >
                <AppText variant="caption" italic={false} tone="muted" maxFontSizeMultiplier={1.2}>
                  {number(fast)}
                </AppText>
              </View>
            ) : (
              <>
                <RamadanSeal
                  testID={`${testID}-${String(fast)}`}
                  day={day}
                  kind="fast"
                  mark={marks[day]?.fast}
                  isExempt={isExemptDay(day)}
                  dayLabel={`${label}, ${dayName(day)}`}
                  size={GRID_SEAL}
                />
                {/* The seal's own label has said it. */}
                <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                  <AppText
                    variant="hint"
                    italic={false}
                    tone="ink"
                    weight={few ? 600 : 400}
                    style={styles.centred}
                    maxFontSizeMultiplier={few ? undefined : 1.4}
                  >
                    {few ? label : number(fast)}
                  </AppText>
                  {few ? (
                    <AppText variant="hint" tone="muted" style={styles.centred}>
                      {dayName(day, 'weekday')}
                    </AppText>
                  ) : null}
                </View>
              </>
            )}
          </View>
        );
      })}
    </View>
  );
}

/** Whether a day could still be this year's Eid, for the screens that offer to set it. */
export function canSetEid(first: PrayerDay, today: PrayerDay): boolean {
  return isPossibleEid(first, today) || diffDays(first, today) > LONG_MONTH;
}

function InfoNote({ children, testID }: { children: ReactNode; testID: string }) {
  const { colors } = useTheme();
  return (
    <View testID={testID} style={styles.info}>
      <Icon name="info" size={18} color={colors.header} />
      <AppText variant="caption" tone="header" style={styles.grow}>
        {children}
      </AppText>
    </View>
  );
}

const GRID_SEAL = 42;

const styles = StyleSheet.create({
  strip: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg },
  stripDay: { flex: 1, gap: spacing.xs },
  stripFace: {
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.card,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  centred: { textAlign: 'center' },
  actions: { gap: spacing.sm, marginTop: spacing.lg },
  list: { gap: spacing.sm, marginTop: spacing.lg },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  grow: { flexGrow: 1, flexShrink: 1, minWidth: 0 },
  eids: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  info: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.sm, marginTop: spacing.md },
  few: { justifyContent: 'space-around' },
  gridDay: { alignItems: 'center', gap: 2 },
  gridColumn: { width: `${100 / GRID_COLUMNS}%` },
  ahead: {
    width: GRID_SEAL,
    height: GRID_SEAL,
    borderRadius: GRID_SEAL / 2,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
