import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';

import { AppText } from './AppText';
import { Card } from './Card';
import { Icon } from './Icon';
import { MarkSeal } from './MarkSeal';
import { SEAL_SIZE } from './PrayerSeal';
import type { ExtraPrayer, Prayer, PrayerDay } from '@/domain/types';
import { useExtraPrayerStore } from '@/stores/extraPrayerStore';
import { useExtraPrayers } from '@/stores/settingsStore';
import { useTrackingHydrated } from '@/stores/trackingStore';
import { radius, spacing, type as typeScale, useTheme } from '@/theme';
import { errorHaptic } from '@/utils/haptics';

export interface ExtraPrayerRowProps {
  day: PrayerDay;
  prayer: ExtraPrayer;
  /** The time as it should read: "7:10 am", or "until 5:12 am". */
  timeText?: string;
  /** Its time has not come: the seal is the dormant ring and cannot be tapped. */
  isFuture?: boolean;
  testID?: string;
}

/**
 * Duha or Witr in the list of prayers (D231), for people who chose to see it.
 *
 * The quiet card of a prayer that is not due, whatever the hour: the loud row stays the current
 * prayer's. Unmarked reads "not marked" on any day and in either tracking mode, never "missed".
 */
export function ExtraPrayerRow({
  day,
  prayer,
  timeText,
  isFuture = false,
  testID = `extra-prayer-${prayer}`,
}: ExtraPrayerRowProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const hydrated = useTrackingHydrated();
  const loadDay = useExtraPrayerStore((state) => state.loadDay);
  const toggle = useExtraPrayerStore((state) => state.toggle);
  const marked = useExtraPrayerStore((state) => state.marks[day]?.[prayer] === true);
  useEffect(() => {
    if (hydrated) loadDay(day);
  }, [hydrated, loadDay, day]);

  const name = t(`extraPrayers.names.${prayer}`);
  const arabicName = t(`extraPrayers.arabic.${prayer}`);
  const status = t(
    isFuture ? 'today.caption.upcoming' : marked ? 'seal.status.prayed' : 'seal.status.unlogged'
  );

  return (
    <Card testID={testID} variant="quiet" style={styles.card}>
      <View
        accessible
        accessibilityRole="text"
        accessibilityLabel={
          timeText === undefined
            ? `${name}. ${status}`
            : t('today.row.a11yLabel', { prayer: name, time: timeText, caption: status })
        }
        style={styles.text}
      >
        <View style={styles.line}>
          <AppText variant="rowName">{name}</AppText>
          {arabicName === name ? null : <AppText variant="rowArabic">{arabicName}</AppText>}
        </View>
        <View style={styles.line}>
          {timeText === undefined ? null : (
            <AppText variant="time" tone="muted" style={{ fontSize: typeScale.rowTimeQuiet }}>
              {timeText}
            </AppText>
          )}
          <AppText variant="caption" tone="muted" style={{ fontSize: typeScale.rowCaption }}>
            {status}
          </AppText>
        </View>
      </View>
      <View style={styles.trailing}>
        {isFuture ? (
          <View
            testID={`${testID}-waiting`}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={[styles.waiting, { borderColor: colors.borderMid }]}
          >
            <Icon name="circle" size={10} color={colors.soft} />
          </View>
        ) : (
          <MarkSeal
            testID={`${testID}-seal`}
            state={marked ? 'marked' : 'unmarked'}
            accessibilityLabel={t('ramadan.a11y.seal', { name, status })}
            accessibilityHint={t(marked ? 'ramadan.a11y.hintUndo' : 'ramadan.a11y.hintMark', {
              name,
            })}
            onToggle={() => {
              if (!toggle(day, prayer, errorHaptic)) return false;
              AccessibilityInfo.announceForAccessibility(
                t(marked ? 'ramadan.a11y.cleared' : 'ramadan.a11y.marked', { name })
              );
              return true;
            }}
          />
        )}
      </View>
    </Card>
  );
}

/**
 * Duha and Witr of one day, under its five prayers in the day sheet. Each appears once the next
 * thing after it has begun, as Taraweeh does, so today's sheet never offers one too early.
 */
export function ExtraPrayerDayRows({
  day,
  isExempt,
  times,
}: {
  day: PrayerDay;
  isExempt: boolean;
  times: Record<Prayer, Date>;
}) {
  const shown = useExtraPrayers();
  // Read once per opening: a row that is there never goes away again.
  const [openedAt] = useState(() => Date.now());
  // An excused day has nothing to mark.
  if (isExempt) return null;
  return (
    <>
      {shown.duha && times.dhuhr.getTime() <= openedAt ? (
        <ExtraPrayerRow day={day} prayer="duha" testID="detail-extra-duha" />
      ) : null}
      {shown.witr && times.isha.getTime() <= openedAt ? (
        <ExtraPrayerRow day={day} prayer="witr" testID="detail-extra-witr" />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  // Grows: sized to its own content, it rounds short on iPhone and the line below wraps for nothing.
  text: { flexGrow: 1, flexShrink: 1, minWidth: 0, gap: 1 },
  // Wraps rather than truncates at large text sizes.
  line: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: spacing.sm },
  trailing: { marginStart: 'auto' },
  waiting: {
    width: SEAL_SIZE,
    height: SEAL_SIZE,
    borderWidth: 1,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
