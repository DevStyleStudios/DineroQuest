/**
 * `DQ-SCR-018` — Edit profile (beta, WP4; `DQ-DEC-022`/`024`).
 *
 * Authority: `03_USER_FLOWS.md` `DQ-FLOW-016`; `04` (`DQ-SCR-018`, keyboard-aware form);
 * `BETA_WP4_CHECKPOINT.md` section L: one field, the display name, with the registration
 * rules; Save; no time-zone control.
 *
 * The field starts with the saved name. Save validates locally with the registration rules,
 * then writes the profile row; only a confirmed save shows "Your changes are saved." (announced
 * once) and refreshes the name everywhere. A failed save keeps what the learner typed and
 * says why, with the existing error copy. Typing again clears the previous outcome.
 *
 * COPY: approved as working copy (`DQ-DEC-024`, `WORKING_COPY_KEYS`).
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { View, type TextInput } from 'react-native';

import { BackBar } from '@/components/BackBar';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { StatusMessage } from '@/components/StatusMessage';
import { AppText } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { useEditDisplayName } from '@/features/account/useEditDisplayName';
import { useOwnProfile } from '@/features/auth/useOwnProfile';
import { useCopy } from '@/i18n/LanguageProvider';
import { copyKeyForErrorCode, statusToneForErrorCode } from '@/i18n/errorCopy';
import { space } from '@/theme/tokens';

export default function EditProfileScreen(): ReactNode {
  const { t } = useCopy();
  const { data: profile } = useOwnProfile();
  const edit = useEditDisplayName();
  const [name, setName] = useState(profile?.displayName ?? '');
  const nameRef = useRef<TextInput | null>(null);

  // The profile may arrive after the first render; fill the field once, never over typing.
  const filled = useRef(profile !== null);
  useEffect(() => {
    if (!filled.current && profile !== null) {
      filled.current = true;
      setName(profile.displayName);
    }
  }, [profile]);

  const onChange = (value: string): void => {
    setName(value);
    if (edit.saved || edit.error !== null || edit.fieldError !== null) edit.reset();
  };

  return (
    <Screen variant="form" header={<BackBar testID="profile-edit-back" />} accessibilityLabel={t('profileEdit.title')}>
      <View accessible accessibilityRole="header" style={{ marginTop: space.sm, marginBottom: space.lg }} testID="profile-edit-title">
        <AppText variant="display">{t('profileEdit.title')}</AppText>
      </View>

      <TextField
        label={t('profileEdit.nameLabel')}
        value={name}
        onChangeText={onChange}
        error={edit.fieldError !== null ? t(edit.fieldError) : null}
        autoComplete="name"
        textContentType="name"
        autoCapitalize="words"
        returnKeyType="done"
        inputRef={nameRef}
        onSubmitEditing={() => void edit.save(name)}
        testID="profile-edit-name"
      />

      {edit.error !== null ? (
        <StatusMessage
          message={t(copyKeyForErrorCode(edit.error))}
          tone={statusToneForErrorCode(edit.error)}
          testID="profile-edit-error"
        />
      ) : null}
      {edit.saved ? <StatusMessage message={t('profileEdit.saved')} tone="info" testID="profile-edit-saved" /> : null}

      <View style={{ marginTop: space.md }}>
        <Button
          label={t('profileEdit.save')}
          loading={edit.saving}
          onPress={() => void edit.save(name)}
          testID="profile-edit-save"
        />
      </View>
    </Screen>
  );
}
