/**
 * Edit the learner's display name (`DQ-FLOW-016`, `DQ-SCR-018`; beta WP4).
 *
 * Validated with the registration rules, then saved to the profile row. Only a confirmed
 * save updates what the app shows: the profile query is invalidated after success, never
 * written optimistically (`08` section 3 rule 4 applies the same caution to every
 * authoritative value). A failed save keeps the learner's text in the field and reports
 * its error code.
 */
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { useAuthSession } from '@/features/auth/AuthSessionProvider';
import type { CopyKey } from '@/i18n/copy';
import type { AppErrorCode } from '@/lib/errors';
import { updateOwnDisplayName } from '@/services/profile';
import { validateDisplayName } from '@/validation/account';

export type EditDisplayNameState = {
  saving: boolean;
  saved: boolean;
  fieldError: CopyKey | null;
  error: AppErrorCode | null;
  save: (input: string) => Promise<void>;
  /** Clear a previous outcome when the learner types again. */
  reset: () => void;
};

export function useEditDisplayName(): EditDisplayNameState {
  const { status } = useAuthSession();
  const userId = status.kind === 'authenticated' ? status.userId : null;
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [fieldError, setFieldError] = useState<CopyKey | null>(null);
  const [error, setError] = useState<AppErrorCode | null>(null);

  async function save(input: string): Promise<void> {
    if (userId === null || saving) return;
    setSaved(false);
    setError(null);
    const checked = validateDisplayName(input);
    if (!checked.valid) {
      setFieldError(checked.errors[0]?.messageKey ?? 'validation.required');
      return;
    }
    setFieldError(null);
    setSaving(true);
    const result = await updateOwnDisplayName(userId, checked.value);
    if (result.ok) {
      await queryClient.invalidateQueries({ queryKey: ['profile', userId] });
      setSaved(true);
    } else {
      setError(result.error.code);
    }
    setSaving(false);
  }

  function reset(): void {
    setSaved(false);
    setError(null);
    setFieldError(null);
  }

  return { saving, saved, fieldError, error, save, reset };
}
