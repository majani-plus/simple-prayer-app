import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from './AppText';
import { SheetRow, SheetShell } from './SheetKit';
import type { RamadanStatus } from '@/domain/types';
import { spacing } from '@/theme';

/**
 * "Not fasting" (D223): the day's fast is made up later, or it does not need to be.
 *
 * Two choices and no list of reasons. The app needs to know whether to count the day, not why. The
 * examples follow what the schools agree on; where they differ, the person decides.
 */

type NotFasting = Exclude<RamadanStatus, 'done'>;

const CHOICES: readonly NotFasting[] = ['owed', 'notOwed'];

/** The two choices, for Today's sheet and for History's day sheet, where they open in place. */
export function NotFastingChoices({
  onPick,
  testID,
}: {
  onPick: (status: NotFasting) => void;
  testID: string;
}) {
  const { t } = useTranslation();
  return (
    <View testID={testID}>
      {CHOICES.map((status) => {
        const label = t(`ramadan.notFasting.${status}`);
        const body = t(`ramadan.notFasting.${status}Body`);
        return (
          <SheetRow
            key={status}
            testID={`${testID}-${status}`}
            accessibilityLabel={`${label}. ${body}`}
            emphasis={status === 'owed'}
            onPress={() => onPick(status)}
          >
            <View style={styles.choice}>
              <AppText variant="rowName" tone={status === 'owed' ? 'accent' : 'ink'}>
                {label}
              </AppText>
              <AppText variant="caption" tone="muted">
                {body}
              </AppText>
            </View>
          </SheetRow>
        );
      })}
      <AppText variant="hint" style={styles.hint}>
        {t('ramadan.notFasting.hint')}
      </AppText>
    </View>
  );
}

/** Today's sheet, opened from the ⋯ menu. */
export function NotFastingSheet({
  visible,
  onPick,
  onClose,
  testID = 'not-fasting',
}: {
  visible: boolean;
  onPick: (status: NotFasting) => void;
  onClose: () => void;
  testID?: string;
}) {
  const { t } = useTranslation();
  return (
    <SheetShell
      visible={visible}
      title={t('ramadan.notFasting.today')}
      onClose={onClose}
      testID={testID}
    >
      <NotFastingChoices onPick={onPick} testID={`${testID}-choices`} />
    </SheetShell>
  );
}

const styles = StyleSheet.create({
  choice: { flex: 1, gap: 2, paddingVertical: spacing.xs },
  hint: { textAlign: 'center' },
});
