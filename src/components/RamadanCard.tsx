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
import { PillButton } from './PillButton';
import { SEAL_SIZE } from './PrayerSeal';
import { PressableScale } from './PressableScale';
import { addDays, todayDay } from '@/domain/dates';
import { fastDays, ramadanMoment, type RamadanTimes } from '@/domain/ramadan';
import { isRamadanDay } from '@/domain/ramadanDates';
import type { PrayerDay, RamadanKind, RamadanOffer, RamadanStatus } from '@/domain/types';
import { useDayName, useRamadanMarks, useRamadanStanding, useToggleFast } from '@/hooks/useRamadan';
import { useRamadanOffer } from '@/hooks/useRamadanOffer';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { formatNumber } from '@/i18n/numerals';
import {
  useCalculationSettings,
  useRamadanMode,
  useSettingsActions,
  useTimeFormat,
} from '@/stores/settingsStore';
import { useRamadanStore } from '@/stores/ramadanStore';
import { useTrackingHydrated } from '@/stores/trackingStore';
import { radius, spacing, type as typeScale, useTheme } from '@/theme';
import { formatTime } from '@/utils/formatTime';
import { errorHaptic, markHaptic, tickHaptic } from '@/utils/haptics';

/**
 * Ramadan on Today and in the History day sheet (D220, D229).
 *
 * {@link RamadanCard} is one card under the hero: the countdown before Ramadan, then when the fast
 * ends or when suhoor ends, with a seal for the fast and, from Isha, one for Taraweeh. It asks two
 * questions a year, on the evening before the expected first day and on the evening of day 29, and
 * goes on without an answer to either. {@link RamadanDayRows} are the same seals again, as rows on
 * a past day.
 *
 * Both render nothing when there is nothing to say, or with the setting off. An unmarked seal says "not marked"
 * and never "missed", on any day and in either tracking mode. A day not fasted is only ever the
 * person's own word (D223), or an excused day, whose fast is made up later.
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

/** What the seal says. An excused day's fast is owed, whatever is stored for it (D223). */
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
  /** Which day it is, said before the seal's own name where many stand together. */
  dayLabel?: string;
  size?: number;
  testID: string;
}

/**
 * The prayer seal's look: one tap marks, one more clears whatever is there. A day not fasted wears
 * the excused crescent, and the words beside it say whether it is made up later. Unmarked wears the
 * quiet dashed ring; the accent ring with the ghosted check stays the current prayer's alone (D58).
 */
export function RamadanSeal({
  day,
  kind,
  mark,
  isExempt,
  dayLabel,
  size = SEAL_SIZE,
  testID,
}: RamadanSealProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const reduceMotion = useReduceMotion();
  const toggle = useRamadanStore((state) => state.toggle);
  const toggleFast = useToggleFast();
  const pop = useSharedValue(1);
  const popStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.get() }] }));

  const state = sealState(mark, isExempt);
  const resting = state === 'owed' || state === 'notOwed';
  const ownName = t(resting ? 'ramadan.seal.notFasting' : `ramadan.seal.${kind}`);
  const name = dayLabel === undefined ? ownName : `${dayLabel}, ${ownName}`;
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
    resting: {
      backgroundColor: colors.cardElevated,
      borderWidth: 1,
      borderColor: colors.borderMid,
    },
  }[resting ? 'resting' : state];
  const glyph = {
    marked: { name: 'check', color: colors.sealFg },
    unmarked: { name: 'circle', color: colors.unlogged },
    owed: { name: 'bedtime', color: colors.muted },
    notOwed: { name: 'bedtime', color: colors.muted },
  } as const;

  const handlePress = () => {
    if (!(kind === 'fast' ? toggleFast(day) : toggle(day, kind, errorHaptic))) return;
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
        style={[styles.face, { width: size, height: size }, face]}
      >
        <Icon
          name={glyph[state].name}
          size={size < SEAL_SIZE ? 18 : 20}
          color={glyph[state].color}
        />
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
  /** Opens the first-day sheet. */
  onSetFirstDay: () => void;
  /** Opens the sheet that fills in several fasts. */
  onFill: (kind: RamadanOffer) => void;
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
  onSetFirstDay,
  onFill,
  testID = 'ramadan-card',
}: RamadanCardProps) {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const mode = useRamadanMode();
  const timeFormat = useTimeFormat();
  const standing = useRamadanStanding(day);
  const offer = useRamadanOffer(day, standing);
  const { setRamadanDates, setRamadanOfferSeen } = useSettingsActions();
  const dayName = useDayName();
  if (mode === 'off') return null;

  const { year } = standing;
  const number = (value: number) => formatNumber(value, i18n.language, { useGrouping: false });
  const answer = (change: Parameters<typeof setRamadanDates>[1]) => {
    setRamadanDates(year, change);
    markHaptic();
  };
  const tomorrow = addDays(day, 1);
  // The prayer day runs until Fajr, so past midnight "tomorrow" is the day already on the clock.
  const afterMidnight = todayDay(new Date(asOf)) > day;
  const moment = ramadanMoment(standing, times, asOf);

  if (moment === null) {
    if (offer?.kind !== 'after') return null;
    return (
      <Card testID={`${testID}-after`} border="mid" style={styles.stack}>
        <Title
          name={t('fasts.card.heading', { year: number(year) })}
          arabicName={t('ramadan.arabic.ramadan')}
        />
        <AppText variant="caption" tone="muted" style={styles.caption}>
          {t('ramadan.fill.after', { count: offer.fasted })}
        </AppText>
        <TwoAnswers
          testID={`${testID}-fill`}
          yes={t('ramadan.fill.yes')}
          no={t('ramadan.fill.no')}
          onYes={() => onFill('after')}
          onNo={() => setRamadanOfferSeen('after', year)}
        />
      </Card>
    );
  }

  if (moment.kind === 'eid') {
    return <EidCard day={day} canStillFast={moment.canStillFast} testID={`${testID}-eid`} />;
  }

  if (moment.kind === 'countdown') {
    const { firstSet, first } = standing;
    const when =
      moment.days === 1
        ? t(firstSet ? 'ramadan.countdown.tomorrow' : 'ramadan.countdown.maybeTomorrow')
        : t(firstSet ? 'ramadan.countdown.exact' : 'ramadan.countdown.about', {
            count: moment.days,
          });
    const date = t(firstSet ? 'ramadan.countdown.starts' : 'ramadan.countdown.expected', {
      date: dayName(first),
    });
    const name = t('ramadan.countdown.name');
    return (
      <Card testID={`${testID}-soon`} border="mid" style={[styles.card, styles.wrap]}>
        <View
          accessible
          accessibilityRole="text"
          accessibilityLabel={`${name} ${when}. ${date}`}
          style={styles.grow}
        >
          <Title name={name} arabicName={t('ramadan.arabic.ramadan')} />
          <AppText variant="time" weight={700} tone="strong" style={styles.caption}>
            {when}
          </AppText>
          <AppText variant="caption" tone="muted">
            {date}
          </AppText>
        </View>
        <PillButton
          testID={`${testID}-set-date`}
          icon={firstSet ? 'edit' : undefined}
          emphasis={!firstSet}
          label={t(firstSet ? 'ramadan.countdown.change' : 'ramadan.countdown.set')}
          accessibilityHint={t('ramadan.firstDay.title')}
          onPress={onSetFirstDay}
        />
      </Card>
    );
  }

  if (moment.kind === 'ended' || moment.kind === 'unsure') {
    const ended = moment.kind === 'ended';
    const eidDay = ended ? tomorrow : day;
    const suhoorEnds = ended && moment.suhoorEnds !== null ? moment.suhoorEnds : null;
    return (
      <Card testID={`${testID}-${moment.kind}`} border="mid" style={styles.stack}>
        <View style={styles.row}>
          <View accessible accessibilityRole="text" style={styles.text}>
            <Title
              name={t(ended ? 'ramadan.countdown.name' : 'ramadan.iftar')}
              arabicName={t(ended ? 'ramadan.arabic.ramadan' : 'ramadan.arabic.iftar')}
            />
            <View style={styles.line}>
              <AppText variant="time" weight={700} tone="strong" style={styles.time}>
                {ended
                  ? t('ramadan.ended.day', { day: number(standing.number ?? 0) })
                  : formatTime(moment.at, { timeFormat })}
              </AppText>
              <AppText variant="caption" color={colors.accent} style={styles.caption}>
                {t(ended ? 'ramadan.ended.over' : 'ramadan.ended.ifFasting')}
              </AppText>
            </View>
          </View>
          {ended ? (
            <View style={styles.seals}>
              <LabelledSeal day={day} kind="fast" isExempt={isExempt} testID={`${testID}-fast`} />
            </View>
          ) : null}
        </View>
        <Hairline />
        <AppText variant="rowName" weight={600}>
          {!ended
            ? t('ramadan.ask.eidToday')
            : afterMidnight
              ? t('ramadan.ask.eidTodayNamed', { weekday: dayName(eidDay, 'weekday') })
              : t('ramadan.ask.eidTomorrow')}
        </AppText>
        <TwoAnswers
          testID={`${testID}-eid`}
          yes={t('ramadan.ask.yesEid')}
          no={t(ended ? 'ramadan.ask.oneMore' : 'ramadan.ask.stillFasting')}
          onYes={() => answer({ eid: eidDay })}
          onNo={() => answer({ eid: addDays(eidDay, 1) })}
        />
        {!ended || suhoorEnds !== null ? (
          <AppText variant="hint">
            {suhoorEnds === null
              ? t('ramadan.ask.lastDay')
              : t(afterMidnight ? 'ramadan.ask.suhoorIfToday' : 'ramadan.ask.suhoorIf', {
                  time: formatTime(suhoorEnds, { timeFormat }),
                })}
          </AppText>
        ) : null}
      </Card>
    );
  }

  const key = moment.meal === 'iftar' ? 'iftar' : 'suhoorEnds';
  const name = t(`ramadan.${key}`);
  const time = formatTime(moment.at, { timeFormat });
  // Excused days owe no voluntary prayer a mark either; the fast's own seal says why.
  const taraweeh = moment.taraweeh && !isExempt;
  const { note } = moment;

  const meal = (
    <View style={styles.row}>
      <View
        accessible
        accessibilityRole="text"
        accessibilityLabel={t('ramadan.a11y.time', { name, time })}
        style={styles.text}
      >
        <Title name={name} arabicName={t(`ramadan.arabic.${key}`)} />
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
    </View>
  );

  return (
    <Card testID={testID} border="mid" style={styles.stack}>
      {meal}
      {moment.asksStart ? (
        <>
          <Hairline />
          <AppText variant="rowName" weight={600}>
            {afterMidnight
              ? t('ramadan.ask.startToday', { weekday: dayName(tomorrow, 'weekday') })
              : t('ramadan.ask.startTomorrow')}
          </AppText>
          <TwoAnswers
            testID={`${testID}-start`}
            yes={t(afterMidnight ? 'ramadan.ask.yesToday' : 'ramadan.ask.yesTomorrow')}
            no={t('ramadan.ask.notYet')}
            onYes={() => answer({ first: tomorrow })}
            onNo={() => answer({ first: addDays(tomorrow, 1) })}
          />
          <AppText variant="hint">{t('ramadan.ask.startHint')}</AppText>
        </>
      ) : note !== null ? (
        <>
          <Hairline />
          <View style={[styles.row, styles.noteRow]}>
            <AppText variant="caption" tone="muted" style={styles.grow}>
              {t(`ramadan.note.${note}`, { day: number(standing.number ?? 0) })}
            </AppText>
            <PressableScale
              testID={`${testID}-change`}
              accessibilityRole="button"
              accessibilityLabel={t('ramadan.countdown.change')}
              // The evening's Eid answer is taken back, and asked again; a date is chosen.
              onPress={note === 'eidTomorrow' ? () => answer({ eid: null }) : onSetFirstDay}
              style={styles.change}
            >
              <AppText variant="caption" weight={600} tone="accent" style={styles.caption}>
                {t('ramadan.countdown.change')}
              </AppText>
            </PressableScale>
          </View>
        </>
      ) : offer?.kind === 'during' ? (
        <>
          <Hairline />
          <View>
            <AppText variant="rowName" weight={600}>
              {t('ramadan.fill.offer', { from: number(offer.from), to: number(offer.to) })}
            </AppText>
            <AppText variant="hint">{t('ramadan.fill.offerHint')}</AppText>
          </View>
          <TwoAnswers
            testID={`${testID}-fill`}
            yes={t('ramadan.fill.yes')}
            no={t('ramadan.fill.no')}
            onYes={() => onFill('during')}
            onNo={() => setRamadanOfferSeen('during', year)}
          />
        </>
      ) : null}
    </Card>
  );
}

/** Eid, for one day. Nothing about days that were not marked, and no number when it is zero. */
function EidCard({
  day,
  canStillFast,
  testID,
}: {
  day: PrayerDay;
  canStillFast: boolean;
  testID: string;
}) {
  const { t } = useTranslation();
  const marks = useRamadanMarks();
  const standing = useRamadanStanding(day);
  const { setRamadanDates } = useSettingsActions();
  const fasted = fastDays(standing).filter(({ day: fast }) => marks[fast]?.fast === 'done').length;
  const arabic = t('ramadan.eid.arabic');
  const greeting = t('ramadan.eid.greeting');
  return (
    <Card testID={testID} border="mid" style={[styles.stack, styles.centred]}>
      {arabic === greeting ? null : (
        <AppText variant="heroArabic" tone="accent" style={styles.eidArabic}>
          {arabic}
        </AppText>
      )}
      <AppText variant="hero">{greeting}</AppText>
      {fasted === 0 ? null : (
        <AppText variant="caption" tone="muted" style={styles.caption}>
          {t('ramadan.eid.fasted', { count: fasted })}
        </AppText>
      )}
      {canStillFast ? (
        <PillButton
          testID={`${testID}-still-fasting`}
          label={t('ramadan.eid.stillFasting')}
          onPress={() => {
            setRamadanDates(standing.year, { eid: addDays(day, 1) });
            tickHaptic();
          }}
          style={{ marginTop: spacing.xs }}
        />
      ) : null}
    </Card>
  );
}

function Title({ name, arabicName }: { name: string; arabicName: string }) {
  return (
    <View style={styles.line}>
      <AppText variant="rowName">{name}</AppText>
      {arabicName === name ? null : <AppText variant="rowArabic">{arabicName}</AppText>}
    </View>
  );
}

function Hairline() {
  const { colors } = useTheme();
  return <View style={{ height: 1, backgroundColor: colors.borderFaint }} />;
}

/** Two answers side by side. Large text wraps them onto two lines. */
function TwoAnswers({
  yes,
  no,
  onYes,
  onNo,
  testID,
}: {
  yes: string;
  no: string;
  onYes: () => void;
  onNo: () => void;
  testID: string;
}) {
  return (
    <View style={styles.answers}>
      <PillButton
        testID={`${testID}-yes`}
        label={yes}
        emphasis
        onPress={onYes}
        style={styles.answer}
      />
      <PillButton testID={`${testID}-no`} label={no} onPress={onNo} style={styles.answer} />
    </View>
  );
}

/**
 * Taraweeh and the fast of one past (or current) day, as rows under its five prayers. While the
 * fast is unmarked it also offers "did not fast", quietly: nobody has to answer it.
 *
 * @returns The rows, or `null` when the day has nothing to do with Ramadan.
 */
export function RamadanDayRows({
  day,
  isExempt,
  isha,
  testID = 'ramadan-fast-row',
}: {
  day: PrayerDay;
  isExempt: boolean;
  /** When the night's Taraweeh can start; `null` when the day's times are unknown. */
  isha: Date | null;
  testID?: string;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const calculation = useCalculationSettings();
  const mode = useRamadanMode();
  const mark = useMark(day, 'fast');
  const taraweehMark = useMark(day, 'taraweeh');
  const markNotFasting = useRamadanStore((state) => state.markNotFasting);
  // The day the choices are open for, so another day never opens with them showing.
  const [choosing, setChoosing] = useState<PrayerDay | null>(null);
  // Read once per opening: the row appears for a night that has begun, and never goes away again.
  const [openedAt] = useState(() => Date.now());
  if (mode === 'off') return null;
  const fasting = isRamadanDay(day, calculation);
  // An excused night has no Taraweeh to mark.
  const taraweeh =
    !isExempt &&
    isha !== null &&
    isha.getTime() <= openedAt &&
    isRamadanDay(addDays(day, 1), calculation);
  if (!fasting && !taraweeh) return null;

  return (
    <View style={{ gap: spacing.xs }}>
      {taraweeh ? (
        <SealRow
          day={day}
          kind="taraweeh"
          mark={taraweehMark}
          isExempt={false}
          testID="ramadan-taraweeh-row"
        />
      ) : null}
      {fasting ? (
        <SealRow day={day} kind="fast" mark={mark} isExempt={isExempt} testID={testID} />
      ) : null}
      {!fasting || sealState(mark, isExempt) !== 'unmarked' ? null : choosing === day ? (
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

/** One seal with its name and state in words, the shape of a prayer's row. */
function SealRow(props: Omit<RamadanSealProps, 'dayLabel' | 'size'>) {
  const { t } = useTranslation();
  const { kind, mark, isExempt, testID } = props;
  const state = sealState(mark, isExempt);
  const resting = state === 'owed' || state === 'notOwed';
  const name = t(resting ? 'ramadan.seal.notFasting' : `ramadan.seal.${kind}`);
  return (
    <Card testID={testID} variant="quiet" style={styles.card}>
      <View
        style={styles.text}
        // The seal says the same two things, and can be acted on.
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Title name={name} arabicName={kind === 'taraweeh' ? t('ramadan.arabic.taraweeh') : name} />
        <AppText variant="caption" tone="muted" style={styles.caption}>
          {t(`ramadan.status.${state}`)}
        </AppText>
      </View>
      <View style={{ marginStart: 'auto' }}>
        <RamadanSeal {...props} testID={`${testID}-seal`} />
      </View>
    </Card>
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
  // The card once it can hold more than one line of content.
  stack: { gap: spacing.sm, paddingVertical: 10, paddingHorizontal: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  wrap: { flexWrap: 'wrap' },
  centred: { alignItems: 'center', gap: 2, paddingVertical: spacing.md },
  grow: { flexGrow: 1, flexShrink: 1, minWidth: 0, gap: 1 },
  noteRow: { justifyContent: 'space-between' },
  change: { paddingVertical: spacing.xs, paddingHorizontal: spacing.sm },
  answers: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  answer: { flexGrow: 1, flexBasis: '40%' },
  eidArabic: { fontSize: 28 },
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
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
