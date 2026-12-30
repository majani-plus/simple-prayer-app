import type { StyleProp, ViewStyle } from 'react-native';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';
import { PressableScale } from './PressableScale';
import { radius, spacing, useTheme } from '@/theme';

export interface PillButtonProps {
  label: string;
  onPress: () => void;
  icon?: IconName;
  /** The main action: filled. The other one beside it stays outlined. */
  emphasis?: boolean;
  /** The full-height main action of a sheet or a screen. */
  large?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  testID: string;
}

/** A pill with a word on it, and a glyph when one helps. */
export function PillButton({
  label,
  onPress,
  icon,
  emphasis = false,
  large = false,
  accessibilityLabel = label,
  accessibilityHint,
  style,
  testID,
}: PillButtonProps) {
  const { colors } = useTheme();
  const color = emphasis ? colors.sealFg : colors.header;
  return (
    <PressableScale
      testID={testID}
      scale={0.97}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      onPress={onPress}
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          minHeight: large ? 48 : 42,
          paddingVertical: spacing.sm,
          paddingHorizontal: spacing.lg,
          borderRadius: radius.pill,
          borderWidth: 1,
          borderColor: emphasis ? colors.accent : colors.borderMid,
          backgroundColor: emphasis ? colors.accent : colors.card,
        },
        style,
      ]}
    >
      {icon === undefined ? null : <Icon name={icon} size={large ? 20 : 16} color={color} />}
      <AppText
        variant={large ? 'rowName' : 'time'}
        weight={600}
        tabularNums={false}
        color={color}
        style={{ flexShrink: 1, textAlign: 'center' }}
      >
        {label}
      </AppText>
    </PressableScale>
  );
}
