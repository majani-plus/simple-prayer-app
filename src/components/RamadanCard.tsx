import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AccessibilityInfo,
  Platform,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native';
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
import { STACK_SCALE } from './SettingRow';
import { addDays, todayDay } from '@/domain/dates';
import { fastDays, ramadanMoment, type RamadanRows, type RamadanTimes } from '@/domain/ramadan';
import { isRamadanDay, LONG_MONTH } from '@/domain/ramadanDates';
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
 * Ramadan on Today and in the History day sheet (D220, D229, D230).
 *
 * {@link RamadanCard} is one card under the hero, there only while it has something to say: the
 * countdown before Ramadan, a date nobody confirmed, Eid. It asks two questions a year, on the
 * evening before the expected first day and on the evening of day 29, and goes on without an answer
 * to either.
 *
 * What a fasting day repeats is in the list of prayers, each in its own place: {@link IftarRow}
 * above Maghrib, which asks about the fast once it is over, then {@link TaraweehRow} and
 * {@link SuhoorRow} after Isha. {@link RamadanDayRows} are the marks again, as rows on a past day.
 *
 * All render nothing when there is nothing to say. An unmarked seal says "not marked" and never
 * "missed", on any day and in either tracking mode. A day not fasted is only ever the person's own
 * word (D223), or an excused day, whose fast is made up later.
 */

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
  /** The seal takes the place of the button that was just pressed, so it plays the bounce. */
  arriving?: boolean;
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
  arriving = false,
  testID,
}: RamadanSealProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const reduceMotion = useReduceMotion();
  const toggle = useRamadanStore((state) => state.toggle);
  const toggleFast = useToggleFast();
  const pop = useSharedValue(1);
  const popStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.get() }] }));

  // The prayer seal's own small bounce (D197).
  const bounce = useCallback(() => {
    pop.set(
      withSequence(
        withTiming(1.1, { duration: 70, easing: Easing.bezier(0.2, 0, 0, 1) }),
        withSpring(1, { stiffness: 700, damping: 18, mass: 1 })
      )
    );
  }, [pop]);
  useEffect(() => {
    if (arriving && !reduceMotion) bounce();
  }, [arriving, reduceMotion, bounce]);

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
    if (!marked && !reduceMotion) bounce();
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

export interface RamadanCardProps {
  day: PrayerDay;
  times: RamadanTimes;
  /** The screen's own instant (`usePrayerDay().asOf`), which moves at Maghrib and at Isha. */
  asOf: number;
  /** Opens the first-day sheet. */
  onSetFirstDay: () => void;
  /** Opens the sheet that fills in several fasts. */
  onFill: (kind: RamadanOffer) => void;
  testID?: string;
}

/**
 * The Ramadan card.
 *
 * @returns The card, or `null` when there is nothing to say or to ask, as on most days of Ramadan.
 */
export function RamadanCard({
  day,
  times,
  asOf,
  onSetFirstDay,
  onFill,
  testID = 'ramadan-card',
}: RamadanCardProps) {
  const { t, i18n } = useTranslation();
  const mode = useRamadanMode();
  const timeFormat = useTimeFormat();
  const standing = useRamadanStanding(day);
  const offer = useRamadanOffer(day, standing);
  const { setRamadanDates, setRamadanOfferSeen } = useSettingsActions();
  const dayName = useDayName();
  // Large text gives the words the whole width, with the button under them.
  const stacked = useWindowDimensions().fontScale >= STACK_SCALE;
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
    if (offer === null) return null;
    const { kind } = offer;
    return (
      <Card testID={`${testID}-${kind}`} border="mid" style={styles.stack}>
        {offer.kind === 'after' ? (
          <>
            <Title
              name={t('fasts.card.heading', { year: number(year) })}
              arabicName={t('ramadan.arabic.ramadan')}
            />
            <AppText variant="caption" tone="muted" style={styles.caption}>
              {t('ramadan.fill.after', { count: offer.fasted })}
            </AppText>
          </>
        ) : (
          <View>
            <AppText variant="rowName" weight={600}>
              {t('ramadan.fill.offer', { from: number(offer.from), to: number(offer.to) })}
            </AppText>
            <AppText variant="hint">{t('ramadan.fill.offerHint')}</AppText>
          </View>
        )}
        <TwoAnswers
          testID={`${testID}-fill`}
          yes={t('ramadan.fill.yes')}
          no={t('ramadan.fill.no')}
          onYes={() => onFill(kind)}
          onNo={() => setRamadanOfferSeen(kind, year)}
        />
      </Card>
    );
  }

  if (moment.kind === 'eid') {
    return <EidCard day={day} canStillFast={moment.canStillFast} testID={`${testID}-eid`} />;
  }

  if (moment.kind === 'countdown') {
    const { firstSet, first } = standing;
    // Past midnight the first day is the one already on the clock, and only its name is right.
    const when =
      afterMidnight && moment.days === 1
        ? null
        : moment.days === 1
          ? t(firstSet ? 'ramadan.countdown.tomorrow' : 'ramadan.countdown.maybeTomorrow')
          : t(firstSet ? 'ramadan.countdown.exact' : 'ramadan.countdown.about', {
              count: moment.days,
            });
    const date = t(firstSet ? 'ramadan.countdown.starts' : 'ramadan.countdown.expected', {
      date: dayName(first),
    });
    const name = t('ramadan.countdown.name');
    if (moment.asks) {
      return (
        <Card testID={`${testID}-soon`} border="mid" style={styles.stack}>
          <View accessible accessibilityRole="text" style={styles.text}>
            <Title name={name} arabicName={t('ramadan.arabic.ramadan')} />
            <AppText variant="caption" tone="muted">
              {date}
            </AppText>
          </View>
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
        </Card>
      );
    }
    return (
      <Card
        testID={`${testID}-soon`}
        border="mid"
        style={stacked ? styles.stack : [styles.card, styles.wrap]}
      >
        <View
          accessible
          accessibilityRole="text"
          accessibilityLabel={when === null ? `${name}. ${date}` : `${name} ${when}. ${date}`}
          style={styles.grow}
        >
          <Title name={name} arabicName={t('ramadan.arabic.ramadan')} />
          {when === null ? null : (
            <AppText variant="time" weight={700} tone="strong" style={styles.caption}>
              {when}
            </AppText>
          )}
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

  if (moment.kind === 'note') {
    const { note } = moment;
    return (
      <Card
        testID={testID}
        border="mid"
        style={stacked ? styles.stack : [styles.row, styles.noteRow]}
      >
        <AppText variant="caption" tone="muted" style={styles.grow}>
          {t(`ramadan.note.${note}`, { day: number(standing.number ?? 0) })}
        </AppText>
        <PressableScale
          testID={`${testID}-change`}
          accessibilityRole="button"
          accessibilityLabel={t('ramadan.countdown.change')}
          // The evening's Eid answer is taken back, and asked again; a date is chosen.
          onPress={note === 'eidTomorrow' ? () => answer({ eid: null }) : onSetFirstDay}
          style={[styles.change, stacked && styles.changeStacked]}
        >
          <AppText variant="caption" weight={600} tone="accent" style={styles.caption}>
            {t('ramadan.countdown.change')}
          </AppText>
        </PressableScale>
      </Card>
    );
  }

  const ended = moment.kind === 'ended';
  const eidDay = ended ? tomorrow : day;
  const suhoorEnds = ended ? moment.suhoorEnds : null;
  return (
    <Card testID={`${testID}-${moment.kind}`} border="mid" style={styles.stack}>
      <View accessible accessibilityRole="text" style={styles.text}>
        <Title name={t('ramadan.countdown.name')} arabicName={t('ramadan.arabic.ramadan')} />
        <AppText variant="caption" tone="muted" style={styles.caption}>
          {t('ramadan.ended.day', { day: number(standing.number ?? 0) })}
        </AppText>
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
            ? t('ramadan.ask.lastDay', { long: number(LONG_MONTH) })
            : t(afterMidnight ? 'ramadan.ask.suhoorIfToday' : 'ramadan.ask.suhoorIf', {
                time: formatTime(suhoorEnds, { timeFormat }),
              })}
        </AppText>
      ) : null}
    </Card>
  );
}

/** A name and a time in the list of prayers, with the time still to go. */
function TimeLine({
  name,
  arabicName,
  at,
  caption,
  countdown,
  testID,
}: {
  name: string;
  arabicName: string;
  at: Date;
  /** Words beside the time, in place of the countdown when there is none. */
  caption?: string;
  countdown: boolean;
  testID: string;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const time = formatTime(at, { timeFormat: useTimeFormat() });
  const spoken = t('ramadan.a11y.time', { name, time });
  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={caption === undefined ? spoken : `${spoken}. ${caption}`}
      style={styles.text}
    >
      <Title name={name} arabicName={arabicName} />
      <View style={styles.line}>
        <AppText variant="time" tone="muted" style={styles.time} numberOfLines={1}>
          {time}
        </AppText>
        {countdown ? (
          <LiveCountdown
            testID={`${testID}-countdown`}
            target={at}
            durationStyle="compact"
            variant="caption"
            color={colors.accent}
            numberOfLines={1}
            style={styles.caption}
          />
        ) : null}
        {caption === undefined ? null : (
          <AppText variant="caption" tone="muted" style={styles.caption}>
            {caption}
          </AppText>
        )}
      </View>
    </View>
  );
}

/**
 * Iftar, just above Maghrib (D230). By day it is a time to look forward to, and nothing to answer.
 * From iftar it asks about the fast, side by side: "I fasted" or "Not fasting". The answer takes
 * the buttons' place as a seal, and a tap on the seal clears it.
 *
 * Nobody has to answer: the buttons are gone at the next Fajr and nothing is counted against
 * anybody.
 */
export function IftarRow({
  day,
  iftar,
  isExempt,
  onNotFasting,
  testID = 'iftar-row',
}: {
  day: PrayerDay;
  iftar: NonNullable<RamadanRows['iftar']>;
  /** An excused day: its fast is made up later, and there is nothing to answer. */
  isExempt: boolean;
  /** Opens the two choices: made up later, or not required. */
  onNotFasting: () => void;
  testID?: string;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const mark = useMark(day, 'fast');
  const toggleFast = useToggleFast();
  // The day the button was pressed for, so only that press plays the seal's bounce.
  const [answered, setAnswered] = useState<PrayerDay | null>(null);
  const state = sealState(mark, isExempt);
  const { asks } = iftar;

  const status =
    state === 'unmarked'
      ? iftar.ifFasting
        ? t('ramadan.ended.ifFasting')
        : undefined
      : state === 'marked'
        ? t('ramadan.seal.fast')
        : `${t('ramadan.seal.notFasting')} · ${t(`ramadan.status.${state}`)}`;

  return (
    <Card testID={testID} variant="quiet" border={asks ? 'mid' : undefined} style={styles.stack}>
      <View style={styles.row}>
        <TimeLine
          testID={testID}
          name={t('ramadan.iftar')}
          arabicName={t('ramadan.arabic.iftar')}
          at={iftar.at}
          countdown={!asks}
          caption={status}
        />
        <View style={styles.trailing}>
          {state !== 'unmarked' ? (
            <RamadanSeal
              day={day}
              kind="fast"
              mark={mark}
              isExempt={isExempt}
              arriving={answered === day}
              testID={`${testID}-seal`}
            />
          ) : asks ? null : (
            // The dormant ring of a prayer whose time has not come. The time beside it says why.
            <View
              testID={`${testID}-waiting`}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={[styles.face, styles.waiting, { borderColor: colors.borderMid }]}
            >
              <Icon name="circle" size={10} color={colors.soft} />
            </View>
          )}
        </View>
      </View>
      {asks && state === 'unmarked' ? (
        <TwoAnswers
          testID={`${testID}-fast`}
          yes={t('ramadan.ask.fasted')}
          no={t('ramadan.ask.notFasted')}
          onYes={() => {
            if (!toggleFast(day)) return;
            setAnswered(day);
            markHaptic();
            AccessibilityInfo.announceForAccessibility(
              t('ramadan.a11y.marked', { name: t('ramadan.seal.fast') })
            );
          }}
          // On an unanswered day 30 the other answer is Eid, which the card above asks: a day that
          // may be Eid must not become a fast to make up.
          onNo={iftar.ifFasting ? undefined : onNotFasting}
        />
      ) : null}
    </Card>
  );
}

/** Taraweeh, under Isha on a night before a fast. */
export function TaraweehRow({ day }: { day: PrayerDay }) {
  const mark = useMark(day, 'taraweeh');
  return (
    <SealRow day={day} kind="taraweeh" mark={mark} isExempt={false} testID="ramadan-taraweeh-row" />
  );
}

/** The end of suhoor, the last line of a night before a fast. */
export function SuhoorRow({ at, testID = 'suhoor-row' }: { at: Date; testID?: string }) {
  const { t } = useTranslation();
  return (
    <Card testID={testID} variant="quiet" style={styles.card}>
      <TimeLine
        testID={testID}
        name={t('ramadan.suhoorEnds')}
        arabicName={t('ramadan.arabic.suhoorEnds')}
        at={at}
        countdown
      />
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

/** Two answers side by side, or one above the other when large text would break a word in two. */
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
  /** Absent: there is only one answer to give here. */
  onNo?: () => void;
  testID: string;
}) {
  const { fontScale } = useWindowDimensions();
  const stacked = fontScale >= STACK_SCALE;
  const answer = stacked ? styles.answerStacked : styles.answer;
  return (
    <View style={[styles.answers, stacked && styles.answersStacked]}>
      <PillButton testID={`${testID}-yes`} label={yes} emphasis onPress={onYes} style={answer} />
      {onNo === undefined ? null : (
        <PillButton testID={`${testID}-no`} label={no} onPress={onNo} style={answer} />
      )}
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
  noteRow: { justifyContent: 'space-between', paddingVertical: 6, paddingHorizontal: 14 },
  trailing: { marginStart: 'auto' },
  waiting: { width: SEAL_SIZE, height: SEAL_SIZE, borderWidth: 1 },
  change: { paddingVertical: spacing.xs, paddingHorizontal: spacing.sm },
  changeStacked: { alignSelf: 'flex-start', paddingHorizontal: 0 },
  answers: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  answersStacked: { flexDirection: 'column', flexWrap: 'nowrap' },
  answer: { flexGrow: 1, flexBasis: '40%' },
  answerStacked: { flexGrow: 0 },
  eidArabic: { fontSize: 28 },
  text: { flexShrink: 1, minWidth: 0, gap: 1 },
  // Wraps rather than truncates: large text puts the countdown on a line of its own.
  line: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: spacing.sm },
  time: { fontSize: typeScale.rowTimeQuiet },
  caption: { fontSize: typeScale.rowCaption },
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
