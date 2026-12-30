import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { AppText } from './AppText';
import { Icon } from './Icon';
import { fastDays } from '@/domain/ramadan';
import { ramadanStanding } from '@/domain/ramadanDates';
import type { PrayerDay } from '@/domain/types';
import { useIsExemptDay, useRamadanMarks } from '@/hooks/useRamadan';
import { useCalculationSettings, useRamadanMode } from '@/stores/settingsStore';
import { spacing, useTheme, type Palette } from '@/theme';

/** What History's calendar shows under a day of Ramadan. */
export type FastMark = 'fasted' | 'notFasting' | 'unmarked';

export const FAST_MARKS: readonly FastMark[] = ['fasted', 'notFasting', 'unmarked'];

/** Height the calendar's rows grow by in a month that has fasts to show. */
export const FAST_MARK_HEIGHT = 14;

/**
 * The fasts of a month, for the calendar (D229). Empty for anybody who marked no fast in that
 * Ramadan, so the calendar never points at days they did not mean to mark.
 *
 * @param days - The visible month's days.
 */
export function useFastMarks(
  days: readonly PrayerDay[],
  today: PrayerDay
): Readonly<Record<PrayerDay, FastMark>> {
  const marks = useRamadanMarks();
  const calculation = useCalculationSettings();
  const on = useRamadanMode() !== 'off';
  const isExemptDay = useIsExemptDay();
  return useMemo(() => {
    const shown: Record<PrayerDay, FastMark> = {};
    if (!on) return shown;
    const marksFasts = new Map<number, boolean>();
    for (const day of days) {
      if (day > today) break;
      const standing = ramadanStanding(day, calculation);
      if (standing.number === null) continue;
      let known = marksFasts.get(standing.year);
      if (known === undefined) {
        known = fastDays(standing).some(({ day: fast }) => marks[fast]?.fast !== undefined);
        marksFasts.set(standing.year, known);
      }
      if (!known) continue;
      const fast = marks[day]?.fast;
      shown[day] =
        isExemptDay(day) || (fast !== undefined && fast !== 'done')
          ? 'notFasting'
          : fast === 'done'
            ? 'fasted'
            : 'unmarked';
    }
    return shown;
  }, [days, today, marks, calculation, on, isExemptDay]);
}

/**
 * The mark itself: a check, a crescent or an empty ring. Never told apart by colour.
 * The ring is not dashed like the seal's: at this size Android draws only a few uneven dashes.
 */
export function FastGlyph({ mark, colors }: { mark: FastMark; colors: Palette }) {
  if (mark === 'unmarked') {
    return (
      <View
        style={{
          width: 7,
          height: 7,
          borderRadius: 3.5,
          borderWidth: 1,
          borderColor: colors.muted,
        }}
      />
    );
  }
  return (
    <Icon
      name={mark === 'fasted' ? 'check' : 'bedtime'}
      size={12}
      color={mark === 'fasted' ? colors.accent : colors.header}
    />
  );
}

/** What the three marks mean, in words, under the calendar. */
export function FastLegend({ testID }: { testID: string }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  return (
    <View
      testID={testID}
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        columnGap: spacing.md,
        rowGap: spacing.xs,
      }}
    >
      {FAST_MARKS.map((mark) => (
        <View key={mark} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
          <FastGlyph mark={mark} colors={colors} />
          <AppText variant="hint" italic={false} tone="muted">
            {t(`ramadan.legend.${mark}`)}
          </AppText>
        </View>
      ))}
    </View>
  );
}
