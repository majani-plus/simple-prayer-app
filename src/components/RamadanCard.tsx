import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, Platform, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { AppText } from './AppText';
import { Card } from './Card';
import { Icon } from './Icon';
import { LiveCountdown } from './LiveCountdown';
import { NotFastingChoices } from './NotFastingChoices';
import { SEAL_SIZE } from './PrayerSeal';
import { PressableScale } from './PressableScale';
import { ramadanDay, ramadanMoment, type RamadanTimes } from '@/domain/ramadan';
import type { PrayerDay, RamadanKind, RamadanStatus } from '@/domain/types';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { useCalculationSettings, useRamadanMode, useTimeFormat } from '@/stores/settingsStore';
import { useRamadanStore } from '@/stores/ramadanStore';
import { useTrackingHydrated } from '@/stores/trackingStore';
import { radius, spacing, type as typeScale, useTheme } from '@/theme';
import { formatTime } from '@/utils/formatTime';
import { errorHaptic, markHaptic, tickHaptic } from '@/utils/haptics';

/**
 * Ramadan on Today and in the History day sheet (D220).
 *
 * {@link RamadanCard} is one card under the hero: when the fast ends, or when suhoor ends, with a
 * seal for the fast and, from Isha, one for Taraweeh. {@link RamadanFastRow} is the fast's seal
 * again, as a sixth row on a past day.
 *
 * Both render nothing outside Ramadan or with the setting off. An unmarked seal says "not marked"
 * and never "missed", on any day and in either tracking mode. A day not fasted is only ever the
 * person's own word (D224), or an excused day, whose fast is made up later.
 */

/** Room for the longest seal word at the default text size, and no less than the seal. */
const SEAL_COLUMN = 58;

/** The day's stored marks, read once the database is ready. */
function useMark(day: PrayerDay, kind: RamadanKind): RamadanStatus | undefined {
  const hydrated = useTrackingHydrated();
  const loadDay = useRamadanStore((state) => state.loadDay);
  useEffect(() => {
    if (hydrated) loadDay(day);
  }, [hydrated, loadDay, day]);
  return useRamadanStore((state) => state.marks[day]?.[kind]);
}

type SealState = 'marked' | 'unmarked' | 'owed' | 'notOwed';

/** What the seal says. An excused day's fast is owed, whatever is stored for it (D224). */
function sealState(mark: RamadanStatus | undefined, isExempt: boolean): SealState {
  if (isExempt) return 'owed';
  return mark === undefined ? 'unmarked' : mark === 'done' ? 'marked' : mark;
}

interface RamadanSealProps {
  day: PrayerDay;
  kind: RamadanKind;
  mark: RamadanStatus | undefined;
  /** An excused day: the seal says the fast is made up later, and cannot be tapped. */
  isExempt: boolean;
  testID: string;
}

/**
 * The prayer seal's look: one tap marks, one more clears whatever is there. A day not fasted wears
 * the excused crescent, and the words beside it say whether it is made up later. Unmarked wears the
 * quiet dashed ring; the accent ring with the ghosted check stays the current prayer's alone (D58).
 */
function RamadanSeal({ day, kind, mark, isExempt, testID }: RamadanSealProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const reduceMotion = useReduceMotion();
  const toggle = useRamadanStore((state) => state.toggle);
  const pop = useSharedValue(1);
  const popStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.get() }] }));

  const state = sealState(mark, isExempt);
  const resting = state === 'owed' || state === 'notOwed';
  const name = t(resting ? 'ramadan.seal.notFasting' : `ramadan.seal.${kind}`);
  const marked = state !== 'unmarked';

  const face: ViewStyle = {
    marked: {
      backgroundColor: colors.accent,
      borderWidth: 1,
      borderColor: 'transparent',
      boxShadow: [
        { offsetX: 0, offsetY: 2, blurRadius: 8, spreadDistance: -2, color: colors.shadowGold },
      ],
    },
    unmarked: {
      backgroundColor: 'transparent',
      borderWidth: 1.5,
      borderColor: colors.unlogged,
      borderStyle: 'dashed' as const,
    },
    resting: { backgroundColor: colors.cardElevated, borderWidth: 1, borderColor: colors.borderMid },
  }[resting ? 'resting' : state];
  const glyph = {
    marked: { name: 'check', color: colors.sealFg },
    unmarked: { name: 'circle', color: colors.unlogged },
    owed: { name: 'bedtime', color: colors.muted },
    notOwed: { name: 'bedtime', color: colors.muted },
  } as const;

  const handlePress = () => {
    if (!toggle(day, kind, errorHaptic)) return;
    (marked ? tickHaptic : markHaptic)();
    AccessibilityInfo.announceForAccessibility(
      t(marked ? 'ramadan.a11y.cleared' : 'ramadan.a11y.marked', { name })
    );
    if (marked || reduceMotion) return;
    // The prayer seal's own small bounce (D197).
    pop.set(
      withSequence(
        withTiming(1.1, { duration: 70, easing: Easing.bezier(0.2, 0, 0, 1) }),
        withSpring(1, { stiffness: 700, damping: 18, mass: 1 })
      )
    );
  };

  return (
    <Animated.View style={popStyle}>
      <PressableScale
        // Android does not clear a dashed border in place; see `faceDashed` in PrayerSeal.
        key={Platform.OS === 'android' && state === 'unmarked' ? 'dashed' : 'solid'}
        testID={testID}
        scale={0.88}
        disabled={isExempt}
        accessibilityRole="button"
        accessibilityLabel={t('ramadan.a11y.seal', { name, status: t(`ramadan.status.${state}`) })}
        accessibilityHint={t(
          isExempt
            ? 'ramadan.a11y.hintExempt'
            : marked
              ? 'ramadan.a11y.hintUndo'
              : 'ramadan.a11y.hintMark',
          { name }
        )}
        accessibilityState={{ disabled: isExempt, selected: marked && !isExempt }}
        minTouchTarget={0}
        onPress={handlePress}
        style={[styles.face, face]}
      >
        <Icon name={glyph[state].name} size={20} color={glyph[state].color} />
      </PressableScale>
    </Animated.View>
  );
}

/** A seal with its word under it, for the card, where two can stand side by side. */
function LabelledSeal(props: Omit<RamadanSealProps, 'mark'>) {
  const { t } = useTranslation();
  const mark = useMark(props.day, props.kind);
  const state = sealState(mark, props.isExempt);
  const resting = state === 'owed' || state === 'notOwed';
  return (
    <View style={styles.sealColumn}>
      <RamadanSeal {...props} mark={mark} />
      {/* Spoken by the seal itself. */}
      <AppText
        variant="tabLabel"
        weight={600}
        tone="muted"
        numberOfLines={1}
        accessibilityElementsHidden
        importantForAccessibility="no"
      >
        {t(resting ? 'ramadan.seal.notFasting' : `ramadan.seal.${props.kind}`)}
      </AppText>
    </View>
  );
}

export interface RamadanCardProps {
  day: PrayerDay;
  times: RamadanTimes;
  /** The screen's own instant (`usePrayerDay().asOf`), which moves at Maghrib and at Isha. */
  asOf: number;
  isExempt: boolean;
  testID?: string;
}

/**
 * The Ramadan card.
 *
 * @returns The card, or `null` on every instant that has nothing to do with Ramadan.
 */
export function RamadanCard({
  day,
  times,
  asOf,
  isExempt,
  testID = 'ramadan-card',
}: RamadanCardProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { hijriOffset } = useCalculationSettings();
  const mode = useRamadanMode();
  const timeFormat = useTimeFormat();

  const moment = ramadanMoment(ramadanDay(day, hijriOffset, mode), times, asOf);
  if (moment === null) return null;

  const key = moment.meal === 'iftar' ? 'iftar' : 'suhoorEnds';
  const name = t(`ramadan.${key}`);
  const arabicName = t(`ramadan.arabic.${key}`);
  const time = formatTime(moment.at, { timeFormat });
  // Excused days owe no voluntary prayer a mark either; the fast's own seal says why.
  const taraweeh = moment.taraweeh && !isExempt;

  return (
    <Card testID={testID} border="mid" style={styles.card}>
      <View
        accessible
        accessibilityRole="text"
        accessibilityLabel={t('ramadan.a11y.time', { name, time })}
        style={styles.text}
      >
        <View style={styles.line}>
          <AppText variant="rowName">{name}</AppText>
          {arabicName === name ? null : <AppText variant="rowArabic">{arabicName}</AppText>}
        </View>
        <View style={styles.line}>
          <AppText variant="time" weight={700} tone="strong" style={styles.time} numberOfLines={1}>
            {time}
          </AppText>
          {moment.counting ? (
            <LiveCountdown
              testID={`${testID}-countdown`}
              target={moment.at}
              durationStyle="compact"
              variant="caption"
              color={colors.accent}
              numberOfLines={1}
              style={styles.caption}
            />
          ) : null}
        </View>
      </View>
      <View style={styles.seals}>
        {moment.fast ? (
          <LabelledSeal day={day} kind="fast" isExempt={isExempt} testID={`${testID}-fast`} />
        ) : null}
        {taraweeh ? (
          <LabelledSeal day={day} kind="taraweeh" isExempt={false} testID={`${testID}-taraweeh`} />
        ) : null}
      </View>
    </Card>
  );
}

/**
 * The fast of one past (or current) day, as a row under its five prayers. While it is unmarked it
 * also offers "did not fast", quietly: nobody has to answer it.
 *
 * @returns The row, or `null` when the day was not a fasting day.
 */
export function RamadanFastRow({
  day,
  isExempt,
  testID = 'ramadan-fast-row',
}: {
  day: PrayerDay;
  isExempt: boolean;
  testID?: string;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { hijriOffset } = useCalculationSettings();
  const mode = useRamadanMode();
  const mark = useMark(day, 'fast');
  const markNotFasting = useRamadanStore((state) => state.markNotFasting);
  // The day the choices are open for, so another day never opens with them showing.
  const [choosing, setChoosing] = useState<PrayerDay | null>(null);
  if (!ramadanDay(day, hijriOffset, mode).fasting) return null;

  const state = sealState(mark, isExempt);
  const resting = state === 'owed' || state === 'notOwed';
  return (
    <View style={{ gap: spacing.xs }}>
      <Card testID={testID} variant="quiet" style={styles.card}>
        <View
          style={styles.text}
          // The seal says the same two things, and can be acted on.
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <AppText variant="rowName">
            {t(resting ? 'ramadan.seal.notFasting' : 'ramadan.seal.fast')}
          </AppText>
          <AppText variant="caption" tone="muted" style={styles.caption}>
            {t(`ramadan.status.${state}`)}
          </AppText>
        </View>
        <View style={{ marginStart: 'auto' }}>
          <RamadanSeal
            day={day}
            kind="fast"
            mark={mark}
            isExempt={isExempt}
            testID={`${testID}-seal`}
          />
        </View>
      </Card>
      {state !== 'unmarked' ? null : choosing === day ? (
        <NotFastingChoices
          testID={`${testID}-choices`}
          onPick={(status) => {
            setChoosing(null);
            if (markNotFasting(day, status, errorHaptic)) tickHaptic();
          }}
        />
      ) : (
        <PressableScale
          testID={`${testID}-not-fasted`}
          accessibilityRole="button"
          accessibilityLabel={t('ramadan.notFasting.past')}
          onPress={() => setChoosing(day)}
          style={styles.quietAction}
        >
          <Icon name="bedtime" size={15} color={colors.header} />
          <AppText variant="caption" color={colors.header}>
            {t('ramadan.notFasting.past')}
          </AppText>
        </PressableScale>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  text: { flexShrink: 1, minWidth: 0, gap: 1 },
  // Wraps rather than truncates: large text puts the countdown on a line of its own.
  line: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: spacing.sm },
  time: { fontSize: typeScale.rowTimeNext },
  caption: { fontSize: typeScale.rowCaption },
  // The seal column is wider than the seal, so pull it out by the difference: the fast's seal
  // then stands on the same vertical line as the five below it.
  seals: {
    flexDirection: 'row',
    marginStart: 'auto',
    marginEnd: -(SEAL_COLUMN - SEAL_SIZE) / 2,
    gap: 2,
  },
  sealColumn: { minWidth: SEAL_COLUMN, alignItems: 'center', gap: 4 },
  // The made-up action's metrics, which sits under the prayer rows above this one.
  quietAction: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  face: {
    width: SEAL_SIZE,
    height: SEAL_SIZE,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
