import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { AppText } from './AppText';
import { Card } from './Card';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';
import { Figure } from './StatCards';
import { useFasting } from '@/hooks/useFasting';
import { forwardChevron } from '@/i18n/direction';
import { formatNumber } from '@/i18n/numerals';
import { spacing, useTheme } from '@/theme';

/**
 * Ramadan in History (D223): days fasted, nights of Taraweeh, and fasts to make up.
 *
 * A figure at zero is left out rather than shown, and with none left there is no card. So somebody
 * who never marks a fast never meets it, and it never says how many days were not marked.
 */
export function FastingCard({
  onPress,
  testID = 'fasting-card',
}: {
  /** Opens that Ramadan, or "Making up fasts" when nothing belongs to one (`null`). */
  onPress: (year: number | null) => void;
  testID?: string;
}) {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const fasting = useFasting();
  if (fasting === null) return null;

  const figures = (['fasted', 'taraweeh', 'owed'] as const)
    .filter((key) => fasting[key] > 0)
    .map((key) => ({
      key,
      value: formatNumber(fasting[key], i18n.language),
      label: t(`fasts.card.${key}`, { count: fasting[key] }),
    }));
  if (figures.length === 0) return null;

  const heading =
    fasting.year === null
      ? t('fasts.title')
      : t('fasts.card.heading', {
          year: formatNumber(fasting.year, i18n.language, { useGrouping: false }),
        });

  return (
    <PressableScale
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={[heading, ...figures.map(({ value, label }) => `${value} ${label}`)].join(
        ', '
      )}
      accessibilityHint={t(
        fasting.year === null ? 'fasts.card.a11yHint' : 'fasts.card.a11yHintMonth'
      )}
      onPress={() => onPress(fasting.year)}
    >
      <Card style={{ padding: spacing.lg, gap: spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <AppText variant="caption" tone="header" style={{ flex: 1 }}>
            {heading}
          </AppText>
          <Icon name={forwardChevron()} size={20} color={colors.faint} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md }}>
          {figures.map(({ key, value, label }) => (
            <Figure
              key={key}
              testID={`${testID}-${key}`}
              value={value}
              label={label}
              tone={key === 'fasted' ? 'strong' : 'ink'}
            />
          ))}
        </View>
      </Card>
    </PressableScale>
  );
}
