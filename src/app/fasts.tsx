import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { Icon } from '@/components/Icon';
import { PaperBackground } from '@/components/PaperBackground';
import { PressableScale } from '@/components/PressableScale';
import { SectionDivider } from '@/components/SectionDivider';
import { useFasting } from '@/hooks/useFasting';
import { useLayout } from '@/hooks/useLayout';
import { backChevron } from '@/i18n/direction';
import { formatNumber } from '@/i18n/numerals';
import { radius, spacing, type as typeScale, useTheme } from '@/theme';
import { markHaptic, tickHaptic } from '@/utils/haptics';

/**
 * Making up fasts (D224): one number, one tap to bring it down, one to add to it.
 *
 * The number comes from the days themselves, so there is nothing to set up and no wizard. The
 * quiet "add" covers fasts from earlier years, and puts back one that was taken off by mistake.
 */
export default function FastsScreen() {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { contentClampPadding } = useLayout();
  const router = useRouter();
  const fasting = useFasting();

  const goBack = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }, [router]);

  const announce = (owed: number) =>
    AccessibilityInfo.announceForAccessibility(
      owed === 0 ? t('fasts.none') : t('fasts.a11yTotal', { count: owed })
    );

  return (
    <PaperBackground>
      <ScrollView
        testID="fasts-scroll"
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
            testID="fasts-back"
            accessibilityRole="button"
            accessibilityLabel={t('fasts.back')}
            onPress={goBack}
            scale={0.9}
            style={{ width: 32, height: 32, alignItems: 'center', justifyContent: 'center' }}
          >
            <Icon name={backChevron()} size={24} color={colors.header} />
          </PressableScale>
          <AppText variant="rowName" weight={600} accessibilityRole="header" style={{ flex: 1 }}>
            {t('fasts.title')}
          </AppText>
        </View>

        <SectionDivider />

        {fasting === null ? null : (
          <>
            {fasting.owed === 0 ? (
              <AppText testID="fasts-none" variant="hero" style={{ textAlign: 'center' }}>
                {t('fasts.none')}
              </AppText>
            ) : (
              <View
                testID="fasts-total"
                accessible
                accessibilityRole="text"
                accessibilityLabel={t('fasts.a11yTotal', { count: fasting.owed })}
                style={{ alignItems: 'center', gap: 2 }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 7 }}>
                  <AppText
                    variant="hero"
                    weight={700}
                    tone="diamond"
                    tabularNums
                    style={{ fontSize: typeScale.heroArabic }}
                  >
                    {formatNumber(fasting.owed, i18n.language)}
                  </AppText>
                  <AppText variant="rowName" tone="muted">
                    {t('fasts.unit', { count: fasting.owed })}
                  </AppText>
                </View>
                <AppText variant="caption" tone="header">
                  {t('fasts.remaining')}
                </AppText>
              </View>
            )}

            <View style={{ alignItems: 'center', gap: spacing.md }}>
              {fasting.owed === 0 ? null : (
                <PillButton
                  testID="fasts-make-up"
                  icon="check"
                  label={t('fasts.makeUp')}
                  emphasis
                  onPress={() => {
                    fasting.makeUp();
                    markHaptic();
                    announce(fasting.owed - 1);
                  }}
                />
              )}
              <PillButton
                testID="fasts-add"
                icon="add"
                label={t('fasts.add')}
                onPress={() => {
                  fasting.add();
                  tickHaptic();
                  announce(fasting.owed + 1);
                }}
              />
            </View>

            <Card variant="quiet" style={{ padding: spacing.lg, gap: spacing.sm }}>
              <AppText variant="caption" tone="header">
                {t('fasts.counted')}
              </AppText>
              <AppText variant="caption" tone="header">
                {t('fasts.earlier')}
              </AppText>
            </Card>

            <AppText variant="hint" style={{ textAlign: 'center' }}>
              {t('fasts.when')}
            </AppText>
          </>
        )}
      </ScrollView>
    </PaperBackground>
  );
}

function PillButton({
  icon,
  label,
  emphasis = false,
  onPress,
  testID,
}: {
  icon: 'check' | 'add';
  label: string;
  emphasis?: boolean;
  onPress: () => void;
  testID: string;
}) {
  const { colors } = useTheme();
  const color = emphasis ? colors.sealFg : colors.header;
  return (
    <PressableScale
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        minHeight: emphasis ? 48 : 38,
        paddingVertical: spacing.sm,
        paddingHorizontal: spacing.xl,
        borderRadius: radius.pill,
        borderWidth: 1,
        borderColor: emphasis ? colors.accent : colors.borderMid,
        backgroundColor: emphasis ? colors.accent : colors.card,
      }}
    >
      <Icon name={icon} size={emphasis ? 20 : 16} color={color} />
      <AppText variant={emphasis ? 'rowName' : 'time'} weight={600} color={color}>
        {label}
      </AppText>
    </PressableScale>
  );
}
