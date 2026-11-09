/**
 * `DQ-SCR-020` — Privacy and terms (beta, WP4; `DQ-DEC-022`/`024`).
 *
 * Authority: `03_USER_FLOWS.md` `DQ-FLOW-017`; `04` `DQ-STATE-144` (a resource is not
 * part of the authenticated session) and `DQ-STATE-145` (an unpublished resource is
 * reported as unavailable and nothing is fabricated in its place); `BETA_WP4_CHECKPOINT.md`
 * section L.
 *
 * Each document opens in the system browser, outside the app, and says so to screen
 * readers ("Opens outside the app"). The addresses come from configuration
 * (`EXPO_PUBLIC_PRIVACY_POLICY_URL`, `EXPO_PUBLIC_TERMS_URL`, `EXPO_PUBLIC_SUPPORT_EMAIL`).
 * NONE IS CONFIGURED YET: the documents are unwritten and unpublished (WP12, OA-003,
 * OA-005), so today each document row shows the `DQ-STATE-145` line, and the Support row is
 * hidden until a support address exists (WP9).
 *
 * COPY: approved as working copy (`DQ-DEC-024`); the document names are in
 * `LEGAL_REVIEW_COPY_KEYS` and are checked against the final policies before beta.
 */
import * as Linking from 'expo-linking';
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';

import { BackBar } from '@/components/BackBar';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { StatusMessage } from '@/components/StatusMessage';
import { AppText } from '@/components/Text';
import type { CopyKey } from '@/i18n/copy';
import { useCopy } from '@/i18n/LanguageProvider';
import { copyKeyForErrorCode } from '@/i18n/errorCopy';
import { resolvePolicyResourceEnv } from '@/lib/env';
import { space } from '@/theme/tokens';

type Row = { id: 'privacy' | 'terms' | 'support'; label: CopyKey; target: string | null };

export default function ResourcesScreen(): ReactNode {
  const { t } = useCopy();
  const env = resolvePolicyResourceEnv();
  const [failed, setFailed] = useState<Row['id'] | null>(null);

  const rows: Row[] = [
    { id: 'privacy', label: 'resource.privacy', target: env.privacyPolicyUrl },
    { id: 'terms', label: 'resource.terms', target: env.termsUrl },
  ];
  // Support has no "not published" state to report: until an address exists the row is
  // simply not offered (`BETA_WP4_CHECKPOINT.md` section L, WP9).
  if (env.supportEmail !== null) rows.push({ id: 'support', label: 'resource.support', target: `mailto:${env.supportEmail}` });

  async function open(row: Row): Promise<void> {
    if (row.target === null) return;
    setFailed(null);
    try {
      await Linking.openURL(row.target);
    } catch {
      setFailed(row.id);
    }
  }

  return (
    <Screen variant="content" header={<BackBar testID="resources-back" />} accessibilityLabel={t('resource.title')}>
      <View accessible accessibilityRole="header" style={{ marginTop: space.sm, marginBottom: space.lg }} testID="resources-title">
        <AppText variant="display">{t('resource.title')}</AppText>
      </View>

      <View style={{ gap: space.md }}>
        {rows.map((row) =>
          row.target === null ? (
            <View key={row.id} testID={`resource-${row.id}-unavailable`}>
              <AppText variant="bodyStrong">{t(row.label)}</AppText>
              <StatusMessage message={t('state.145.policyResourceUnavailable')} tone="info" announceOnChange={false} />
            </View>
          ) : (
            <View key={row.id}>
              <Button
                label={t(row.label)}
                variant="secondary"
                accessibilityHint={t('a11y.opensOutside')}
                onPress={() => void open(row)}
                testID={`resource-${row.id}`}
              />
              {failed === row.id ? (
                <StatusMessage message={t(copyKeyForErrorCode('UNKNOWN'))} tone="error" testID={`resource-${row.id}-error`} />
              ) : null}
            </View>
          ),
        )}
      </View>
    </Screen>
  );
}
