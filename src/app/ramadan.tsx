import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { Icon } from '@/components/Icon';
import { PaperBackground } from '@/components/PaperBackground';
import { PressableScale } from '@/components/PressableScale';
import { canSetEid, EidSheet, FastGrid, FirstDaySheet } from '@/components/RamadanSheets';
import { SectionDivider } from '@/components/SectionDivider';
import { STACK_SCALE } from '@/components/SettingRow';
import { fastDays } from '@/domain/ramadan';
import { currentRamadanYear, ramadanOf } from '@/domain/ramadanDates';
import { useFasting } from '@/hooks/useFasting';
import { useLayout } from '@/hooks/useLayout';
import { useDayName } from '@/hooks/useRamadan';
import { backChevron, forwardChevron } from '@/i18n/direction';
import { formatNumber } from '@/i18n/numerals';
import { useCalculationSettings } from '@/stores/settingsStore';
import { useTrackingStore } from '@/stores/trackingStore';
import { spacing, useTheme } from '@/theme';

/**
 * One Ramadan, day by day (D229): a seal for each fast, the two dates, and the fasts to make up.
 *
 * Reached from the Ramadan card in History. It shows what was marked and lets any day be marked,
 * and never counts the days that were not.
 */
export default function RamadanScreen() {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { contentClampPadding } = useLayout();
  const router = useRouter();
  const params = useLocalSearchParams<{ year?: string }>();
  const calculation = useCalculationSettings();
  const today = useTrackingStore((state) => state.todayDay());
  const fasting = useFasting();
  const dayName = useDayName();
  const [sheet, setSheet] = useState<'none' | 'first' | 'eid'>('none');
  const closeSheet = useCallback(() => setSheet('none'), []);

  const asked = Number(params.year);
  const year =
    Number.isInteger(asked) && asked > 1400 && asked < 1600
      ? asked
      : currentRamadanYear(today, calculation);
  const ramadan = ramadanOf(year, calculation);

  const goBack = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }, [router]);

  return (
    <PaperBackground>
      <ScrollView
        testID="ramadan-scroll"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + spacing.lg,
          paddingHorizontal: spacing.xl,
          paddingBottom: insets.bottom + spacing.xxl,
          gap: spacing.lg,
          ...contentClampPadding(spacing.xl),
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <PressableScale
            testID="ramadan-back"
            accessibilityRole="button"
            accessibilityLabel={t('ramadan.month.back')}
            onPress={goBack}
            scale={0.9}
            style={{ width: 32, height: 32, alignItems: 'center', justifyContent: 'center' }}
          >
            <Icon name={backChevron()} size={24} color={colors.header} />
          </PressableScale>
          <AppText variant="rowName" weight={600} accessibilityRole="header" style={{ flex: 1 }}>
            {t('fasts.card.heading', {
              year: formatNumber(year, i18n.language, { useGrouping: false }),
            })}
          </AppText>
        </View>

        <SectionDivider />

        <View style={{ gap: spacing.sm }}>
          <AppText variant="caption" tone="muted">
            {t('ramadan.month.hint')}
          </AppText>
          <Card style={{ paddingBottom: spacing.md, paddingHorizontal: spacing.xs }}>
            <FastGrid testID="ramadan-grid" days={fastDays(ramadan)} today={today} />
          </Card>
        </View>

        <View style={{ gap: spacing.sm }}>
          <DateRow
            testID="ramadan-first-day"
            label={t('ramadan.month.firstDay')}
            value={
              ramadan.firstSet
                ? dayName(ramadan.first)
                : t('ramadan.countdown.expected', { date: dayName(ramadan.first) })
            }
            action={t('ramadan.countdown.change')}
            onPress={() => setSheet('first')}
          />
          {ramadan.eidSet || canSetEid(ramadan.first, today) ? (
            <DateRow
              testID="ramadan-eid"
              label={t('ramadan.month.eid')}
              value={
                ramadan.eidSet
                  ? dayName(ramadan.eid)
                  : t('ramadan.countdown.expected', { date: dayName(ramadan.eid) })
              }
              action={t('ramadan.countdown.change')}
              onPress={() => setSheet('eid')}
            />
          ) : null}
          {fasting === null ? null : (
            <DateRow
              testID="ramadan-owed"
              label={t('ramadan.month.owed')}
              value={formatNumber(fasting.owed, i18n.language)}
              onPress={() => router.push('/fasts')}
            />
          )}
        </View>
      </ScrollView>

      <FirstDaySheet
        visible={sheet === 'first'}
        year={year}
        today={today}
        onClose={closeSheet}
        onSaved={closeSheet}
      />
      <EidSheet visible={sheet === 'eid'} year={year} onClose={closeSheet} />
    </PaperBackground>
  );
}

/** A small heading, its value, and what a tap does: a word for a sheet, a chevron for a screen. */
function DateRow({
  label,
  value,
  action,
  onPress,
  testID,
}: {
  label: string;
  value: string;
  action?: string;
  onPress: () => void;
  testID: string;
}) {
  const { colors } = useTheme();
  // Large text gives the date the whole width, so no word of it breaks.
  const stacked = useWindowDimensions().fontScale >= STACK_SCALE;
  return (
    <PressableScale
      testID={testID}
      scale={0.98}
      accessibilityRole="button"
      accessibilityLabel={[label, value, action].filter((part) => part !== undefined).join(', ')}
      onPress={onPress}
    >
      <Card
        style={{
          flexDirection: stacked ? 'column' : 'row',
          alignItems: stacked ? 'stretch' : 'center',
          gap: stacked ? spacing.xs : spacing.md,
          paddingVertical: spacing.md,
          paddingHorizontal: spacing.lg,
        }}
      >
        <View style={{ flexGrow: 1, flexShrink: 1, gap: 1 }}>
          <AppText variant="caption" tone="header" italic={false}>
            {label}
          </AppText>
          <AppText variant="time" weight={600}>
            {value}
          </AppText>
        </View>
        {action === undefined ? (
          <Icon name={forwardChevron()} size={20} color={colors.faint} />
        ) : (
          <AppText variant="time" weight={600} tone="accent">
            {action}
          </AppText>
        )}
      </Card>
    </PressableScale>
  );
}
