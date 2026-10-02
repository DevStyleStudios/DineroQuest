/**
 * "How Energy works" — the sheet the energy chip opens (`DQ-DEC-018` D7).
 *
 * Authority: `COPY_DECK.md` v1.1 (`energyInfo.*`); `DQ-DEC-015`; `09_DESIGN_SYSTEM.md`
 * section 3 (Modal/sheet/dialog: focus on the title, background blocked for assistive
 * technology, one clear dismissal).
 *
 * Plain explanation only: the learner's current balance, the time to the next unit when
 * one is due (the existing `energy.next` wording, from the server's clock), and four
 * short rules. No purchase, no reminder, no urgency (Charter v0.4).
 */

import { useEffect, useRef, type ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from './Button';
import { Icon } from './Icon';
import { AppText } from './Text';
import { moveAccessibilityFocus } from '@/lib/a11y';
import { fillCopy } from '@/i18n/copy';
import { useCopy } from '@/i18n/LanguageProvider';
import { useAppTheme } from '@/theme/useAppTheme';
import { MAX_CONTENT_WIDTH, radius, space } from '@/theme/tokens';

type EnergyInfoSheetProps = {
  visible: boolean;
  balance: number;
  max: number;
  minutesToNext: number | null;
  onClose: () => void;
  testID?: string;
};

export function EnergyInfoSheet({ visible, balance, max, minutesToNext, onClose, testID }: EnergyInfoSheetProps): ReactNode {
  const { t } = useCopy();
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const titleRef = useRef<View | null>(null);

  useEffect(() => {
    if (visible) moveAccessibilityFocus(titleRef.current);
  }, [visible]);

  const points = ['energyInfo.point1', 'energyInfo.point2', 'energyInfo.point3', 'energyInfo.point4'] as const;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.scrim}>
        {/* Tapping outside closes it, as the button does; hidden from assistive technology. */}
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityElementsHidden importantForAccessibility="no" />
        <View
          testID={testID}
          accessibilityViewIsModal
          style={[
            styles.sheet,
            { backgroundColor: colors.surfaceRaised, borderColor: colors.borderDivider, paddingBottom: Math.max(insets.bottom, space.lg) },
          ]}
        >
          <View style={styles.titleRow}>
            <View style={[styles.iconBadge, { backgroundColor: colors.energySurface }]}>
              <Icon name="bolt" size={22} color={colors.energyAccent} />
            </View>
            <View ref={titleRef} accessible accessibilityRole="header" style={styles.title}>
              <AppText variant="h2">{t('energyInfo.title')}</AppText>
            </View>
          </View>
          <AppText variant="bodyStrong" style={styles.status}>
            {fillCopy(t('energyInfo.status'), { n: balance, max })}
            {balance < max && minutesToNext !== null ? ` ${fillCopy(t('energy.next'), { minutes: minutesToNext })}` : ''}
          </AppText>
          {points.map((key) => (
            <View key={key} style={styles.point}>
              <View style={[styles.dot, { backgroundColor: colors.energyAccent }]} />
              <AppText variant="body" style={styles.pointText}>
                {t(key)}
              </AppText>
            </View>
          ))}
          <View style={styles.close}>
            <Button label={t('energyInfo.close')} onPress={onClose} testID={testID === undefined ? undefined : `${testID}-close`} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.35)' },
  sheet: {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    borderWidth: 1,
    paddingHorizontal: space.xl,
    paddingTop: space.xl,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', columnGap: space.md, marginBottom: space.md },
  iconBadge: { width: 40, height: 40, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1 },
  status: { marginBottom: space.md },
  point: { flexDirection: 'row', alignItems: 'flex-start', columnGap: space.md, marginBottom: space.sm },
  dot: { width: 8, height: 8, borderRadius: radius.pill, marginTop: space.sm },
  pointText: { flex: 1 },
  close: { marginTop: space.lg },
});
