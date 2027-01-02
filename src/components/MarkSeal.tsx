import { useCallback, useEffect } from 'react';
import { Platform, StyleSheet, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { Icon } from './Icon';
import { SEAL_SIZE } from './PrayerSeal';
import { PressableScale } from './PressableScale';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { radius, useTheme } from '@/theme';
import { markHaptic, tickHaptic } from '@/utils/haptics';

export interface MarkSealProps {
  /** `resting`: a crescent, for a day with nothing to do (a fast not fasted, an excused day). */
  state: 'marked' | 'unmarked' | 'resting';
  /** Makes the change. Returns `false` when nothing changed, and then nothing is felt or moves. */
  onToggle: () => boolean;
  accessibilityLabel: string;
  accessibilityHint: string;
  disabled?: boolean;
  size?: number;
  /** The seal takes the place of the button that was just pressed, so it plays the bounce. */
  arriving?: boolean;
  testID: string;
}

/**
 * The prayer seal's look for the marks that are not one of the five prayers: fasts, Taraweeh, Duha
 * and Witr. One tap marks, one more clears whatever is there. Unmarked wears the quiet dashed ring;
 * the accent ring with the ghosted check stays the current prayer's alone (D58).
 */
export function MarkSeal({
  state,
  onToggle,
  accessibilityLabel,
  accessibilityHint,
  disabled = false,
  size = SEAL_SIZE,
  arriving = false,
  testID,
}: MarkSealProps) {
  const { colors } = useTheme();
  const reduceMotion = useReduceMotion();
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

  const unmarked = state === 'unmarked';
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
  }[state];
  const glyph = {
    marked: { name: 'check', color: colors.sealFg },
    unmarked: { name: 'circle', color: colors.unlogged },
    resting: { name: 'bedtime', color: colors.muted },
  } as const;

  return (
    <Animated.View style={popStyle}>
      <PressableScale
        // Android does not clear a dashed border in place; see `faceDashed` in PrayerSeal.
        key={Platform.OS === 'android' && unmarked ? 'dashed' : 'solid'}
        testID={testID}
        scale={0.88}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled, selected: !unmarked && !disabled }}
        minTouchTarget={0}
        onPress={() => {
          if (!onToggle()) return;
          (unmarked ? markHaptic : tickHaptic)();
          if (unmarked && !reduceMotion) bounce();
        }}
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

const styles = StyleSheet.create({
  face: { borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
});
