/**
 * Move screen-reader focus to an element whenever `key` changes.
 *
 * Authority: `09_DESIGN_SYSTEM.md` section 5 (focus order); `DQ-FLOW-011` ("focus
 * moves to the next question after continuing"); `DQ-STATE-185`, `DQ-STATE-186`.
 *
 * `key` names the content, not the render: the question identifier, the loaded
 * lesson's identifier, the surface's ready state. Focus therefore moves once when the
 * content changes and never again on an unrelated re-render, which would drag the
 * reader's cursor back while they are reading. A null key means "nothing to focus
 * yet" and does nothing.
 *
 * Nothing here changes data or navigation; with no screen reader running the call is
 * inert.
 */

import { useEffect, useRef, type RefObject } from 'react';
import type { View } from 'react-native';

import { moveAccessibilityFocus } from '@/lib/a11y';

export function useAccessibilityFocus(target: RefObject<View | null>, key: string | null): void {
  const lastKey = useRef<string | null>(null);

  useEffect(() => {
    if (key === null || key === lastKey.current) return;
    lastKey.current = key;
    moveAccessibilityFocus(target.current);
  }, [key, target]);
}
