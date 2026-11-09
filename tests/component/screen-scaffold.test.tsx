/**
 * The screen scaffold at large text sizes, and the loading line.
 *
 * `DQ-STATE-187`/`188` (large and largest text) and `DQ-STATE-060` (keyboard open):
 * fixed header and footer chrome must never leave the content between them without
 * room. `chromePlacement` is the rule; the render tests check that `Screen` applies it
 * from measured layout, in both directions, and that at ordinary sizes the fixed layout
 * of `09_DESIGN_SYSTEM.md` section 4 is untouched.
 *
 * Layout is simulated by firing `layout` events with chosen heights, because the test
 * renderer does not lay anything out. This proves the decision and its wiring, not how
 * a device renders the largest accessibility text size — that is device evidence
 * (`DEVICE_QA_CHECKLIST.md`).
 */

import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { AccessibilityInfo, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { LoadingStatus } from '@/components/LoadingStatus';
import { Screen } from '@/components/Screen';
import { chromePlacement, MAX_FIXED_CHROME_SHARE } from '@/components/screenChrome';
import { resetAnnouncements } from '@/lib/a11y';

function layout(height: number): { nativeEvent: { layout: { x: number; y: number; width: number; height: number } } } {
  return { nativeEvent: { layout: { x: 0, y: 0, width: 390, height } } };
}

const METRICS = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };

async function renderInSafeArea(element: ReactElement): Promise<void> {
  await render(<SafeAreaProvider initialMetrics={METRICS}>{element}</SafeAreaProvider>);
}

beforeEach(() => {
  resetAnnouncements();
});

describe('chromePlacement', () => {
  const base = { headerPadding: 25, footerPadding: 51 };

  it('keeps the specified fixed layout before anything is measured', async () => {
    expect(chromePlacement({ ...base, headerContent: 400, footerContent: 400, available: 0 })).toBe('fixed');
  });

  it('keeps chrome fixed at ordinary text sizes', async () => {
    // A progress line and one 48pt button on an 844pt phone.
    expect(chromePlacement({ ...base, headerContent: 48, footerContent: 48, available: 780 })).toBe('fixed');
  });

  it('keeps two footer buttons fixed with the keyboard open at default size', async () => {
    // Register: two buttons (48 + 8 + 48) over a keyboard leaving ~480pt.
    expect(chromePlacement({ ...base, headerContent: 0, footerContent: 104, available: 480 })).toBe('fixed');
  });

  it('moves chrome inline when it would take more than half the available height', async () => {
    // Largest accessibility size: a wrapped exit control and a wrapped submit button.
    expect(chromePlacement({ ...base, headerContent: 250, footerContent: 180, available: 700 })).toBe('inline');
  });

  it('counts the keyboard: the same chrome goes inline when the keyboard shrinks the space', async () => {
    const measurements = { ...base, headerContent: 0, footerContent: 300 };
    expect(chromePlacement({ ...measurements, available: 800 })).toBe('fixed');
    expect(chromePlacement({ ...measurements, available: 450 })).toBe('inline');
  });

  it('uses a one-half threshold', async () => {
    expect(MAX_FIXED_CHROME_SHARE).toBe(0.5);
    expect(chromePlacement({ headerPadding: 0, footerPadding: 0, headerContent: 0, footerContent: 50, available: 100 })).toBe('fixed');
    expect(chromePlacement({ headerPadding: 0, footerPadding: 0, headerContent: 0, footerContent: 51, available: 100 })).toBe('inline');
  });

  it('never moves anything when there is no chrome', async () => {
    expect(chromePlacement({ ...base, headerContent: 0, footerContent: 0, available: 100 })).toBe('fixed');
  });
});

describe('Screen applies the placement from measured layout', () => {
  async function renderScreen(): Promise<void> {
    await renderInSafeArea(
      <Screen variant="content" header={<Text>Question 1 of 3</Text>} footer={<Text>Check answer</Text>}>
        <Text>Prompt</Text>
      </Screen>,
    );
  }

  async function measure(available: number, header: number, footer: number): Promise<void> {
    await fireEvent(screen.getByTestId('screen-header-content'), 'layout', layout(header));
    await fireEvent(screen.getByTestId('screen-footer-content'), 'layout', layout(footer));
    await fireEvent(screen.getByTestId('screen-available-region'), 'layout', layout(available));
  }

  it('renders header, content, and footer in every placement', async () => {
    await renderScreen();
    expect(screen.getByText('Question 1 of 3')).toBeTruthy();
    expect(screen.getByText('Prompt')).toBeTruthy();
    expect(screen.getByText('Check answer')).toBeTruthy();
    expect(screen.getByTestId('screen-chrome-fixed')).toBeTruthy();
  });

  it('stays fixed at ordinary sizes', async () => {
    await renderScreen();
    await measure(780, 48, 48);
    expect(screen.getByTestId('screen-chrome-fixed')).toBeTruthy();
  });

  it('moves chrome into the scroll content at the largest sizes, and back when text shrinks', async () => {
    await renderScreen();
    await measure(700, 260, 200);
    expect(screen.getByTestId('screen-chrome-inline')).toBeTruthy();
    // Every piece is still present and reachable.
    expect(screen.getByText('Question 1 of 3')).toBeTruthy();
    expect(screen.getByText('Check answer')).toBeTruthy();

    // The learner reduces the text size: content heights shrink, chrome returns.
    await measure(700, 48, 48);
    expect(screen.getByTestId('screen-chrome-fixed')).toBeTruthy();
  });

  it('does not move chrome on a list or static surface, which have no scroll of their own here', async () => {
    await renderInSafeArea(
      <Screen variant="static" footer={<Text>Retry</Text>}>
        <Text>Status</Text>
      </Screen>,
    );
    await fireEvent(screen.getByTestId('screen-footer-content'), 'layout', layout(900));
    expect(screen.getByTestId('screen-chrome-fixed')).toBeTruthy();
  });
});

describe('LoadingStatus (DQ-STATE-003, DQ-STATE-186)', () => {
  it('states what is loading in text, marks itself busy, and announces once', async () => {
    await render(<LoadingStatus message="Loading…" accessibilityLabel="Loading content" testID="loading" />);
    const line = screen.getByTestId('loading');
    expect(line.props.accessibilityState).toEqual({ busy: true });
    expect(line.props.accessibilityLabel).toBe('Loading content');
    expect(screen.getByText('Loading…')).toBeTruthy();
    expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledTimes(1);
    expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledWith('Loading content');
  });

  it('does not announce again for the next loading surface in the same chain', async () => {
    await render(<LoadingStatus message="Loading…" accessibilityLabel="Loading content" />);
    await render(<LoadingStatus message="Loading…" accessibilityLabel="Loading content" />);
    expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledTimes(1);
  });
});
