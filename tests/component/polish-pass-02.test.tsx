/**
 * Polish Pass 02 (`DQ-DEC-019`, `DQ-DEC-020`): the shared bottom sheet and the top bar.
 *
 * Authority: `POLISH_PASS_02_PROPOSAL.md` sections C1, C2 and D (acceptance criteria 2
 * and 8); `09_DESIGN_SYSTEM.md` section 3 (Modal/sheet/dialog); `DQ-STATE-190`.
 *
 * NOT DEVICE EVIDENCE: these prove what is animated and how the parts are arranged, not
 * how it looks. Whether the scrim edge is gone and the chip stays put is the owner's
 * device QA, and the chip's position is also compared in the E2E tour.
 */

import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { AccessibilityInfo, Animated, StyleSheet, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppBar } from '@/components/AppBar';
import { BottomSheet, SCRIM_OPACITY } from '@/components/BottomSheet';
import { motion, MIN_TOUCH_TARGET } from '@/theme/tokens';

let mockReducedMotion = true;
jest.mock('@/hooks/useReducedMotion', () => ({ useReducedMotion: () => mockReducedMotion }));

const METRICS = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };
const focusEvents = AccessibilityInfo.sendAccessibilityEvent as jest.Mock;

function wrap(node: ReactElement): ReactElement {
  return <SafeAreaProvider initialMetrics={METRICS}>{node}</SafeAreaProvider>;
}

type SheetOptions = { visible: boolean; onClose?: () => void; onDismissed?: () => void };
const sheet = ({ visible, onClose = jest.fn(), onDismissed }: SheetOptions): ReactElement =>
  wrap(
    <BottomSheet visible={visible} title="Why?" closeLabel="Got it" onClose={onClose} onDismissed={onDismissed} testID="sheet" closeTestID="sheet-close">
      <Text>Because.</Text>
    </BottomSheet>,
  );

beforeEach(() => {
  jest.useFakeTimers();
  mockReducedMotion = true;
  focusEvents.mockClear();
});
afterEach(() => {
  jest.useRealTimers();
});

describe('BottomSheet (C2): the scrim fades in place; only the sheet travels', () => {
  it('uses no built-in modal animation, which would carry the scrim with the sheet (iPhone QA 9.2)', async () => {
    await render(sheet({ visible: true }));
    expect(screen.getByTestId('sheet-modal', { includeHiddenElements: true }).props.animationType).toBe('none');
  });

  it('with motion allowed: the scrim animates opacity only, the sheet translates, over motion.sheetEnter', async () => {
    mockReducedMotion = false;
    const timing = jest.spyOn(Animated, 'timing');
    await render(sheet({ visible: true }));
    expect(timing).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ toValue: 1, duration: motion.sheetEnter }));
    timing.mockRestore();

    const scrim = StyleSheet.flatten(screen.getByTestId('sheet-scrim', { includeHiddenElements: true }).props.style);
    // Full-screen and never moved: no transform at all, so no edge can travel.
    expect(scrim.transform).toBeUndefined();
    expect(scrim.top).toBe(0);
    expect(scrim.bottom).toBe(0);
    expect(scrim.opacity).toBeDefined();

    const body = StyleSheet.flatten(screen.getByTestId('sheet').props.style);
    expect(body.transform).toEqual([expect.objectContaining({ translateY: expect.anything() })]);

    await act(async () => {
      jest.advanceTimersByTime(motion.sheetEnter + 50);
    });
    expect(screen.getByText('Because.')).toBeTruthy();
  });

  it('under Reduce Motion: nothing is timed; the sheet and scrim are simply there', async () => {
    const timing = jest.spyOn(Animated, 'timing');
    await render(sheet({ visible: true }));
    expect(timing).not.toHaveBeenCalled();
    timing.mockRestore();
    expect(screen.getByText('Because.')).toBeTruthy();
    expect(SCRIM_OPACITY).toBeGreaterThan(0);
  });

  it('moves focus to its title, which is a header, and its close action closes it', async () => {
    const onClose = jest.fn();
    await render(sheet({ visible: true, onClose }));
    expect(focusEvents).toHaveBeenCalledWith(expect.anything(), 'focus');
    expect(screen.getByRole('header')).toBeTruthy();
    expect(screen.getByTestId('sheet').props.accessibilityViewIsModal).toBe(true);
    await fireEvent.press(screen.getByTestId('sheet-close'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('leaves the screen when hidden, then reports that it is gone (so focus can return)', async () => {
    const onDismissed = jest.fn();
    const view = await render(sheet({ visible: true, onDismissed }));
    await view.rerender(sheet({ visible: false, onDismissed }));
    expect(screen.queryByText('Because.')).toBeNull();
    expect(onDismissed).toHaveBeenCalledTimes(1);
  });

  it('renders nothing while it has never been opened', async () => {
    await render(sheet({ visible: false }));
    expect(screen.queryByText('Because.')).toBeNull();
  });
});

describe('AppBar (C1): one row, the chip always trailing', () => {
  const bar = (leading: boolean): ReactElement =>
    wrap(
      <AppBar
        testID="bar"
        leading={leading ? <Text testID="lead">x</Text> : undefined}
        center={<Text testID="mid">bar</Text>}
        trailing={<Text testID="chip">25</Text>}
        below={<Text testID="below">Question 1 of 3</Text>}
      />,
    );

  it.each([true, false])('leading=%s: the trailing slot is the last item of a touch-target-tall row', async (leading) => {
    await render(bar(leading));
    const row = screen.getByTestId('bar').props.children[0];
    const rowStyle = StyleSheet.flatten(row.props.style);
    expect(rowStyle.flexDirection).toBe('row');
    expect(rowStyle.minHeight).toBe(MIN_TOUCH_TARGET);
    const items = row.props.children.filter(Boolean);
    const trailing = items[items.length - 1];
    expect(StyleSheet.flatten(trailing.props.style).alignItems).toBe('flex-end');
    expect(screen.getByTestId('chip')).toBeTruthy();
  });

  it('puts the line under the row, never in it, so it cannot move the chip', async () => {
    await render(bar(true));
    const [row, below] = screen.getByTestId('bar').props.children;
    expect(row.props.children.filter(Boolean)).toHaveLength(3);
    expect(below).toBeTruthy();
    expect(screen.getByTestId('below')).toBeTruthy();
  });
});
