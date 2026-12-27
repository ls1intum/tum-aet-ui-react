import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { TumAetUiI18nProvider } from '../../internal/i18n';
import { expectNoA11yViolations } from '../../test-utils';
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerDescription,
  DrawerPopup,
  DrawerPortal,
  DrawerTitle,
  DrawerTrigger,
  type DrawerProps,
} from './drawer';

function Example(props: DrawerProps) {
  return (
    <Drawer {...props}>
      <DrawerTrigger>Filter</DrawerTrigger>
      <DrawerPortal>
        <DrawerBackdrop />
        <DrawerPopup>
          <DrawerTitle>Filter topics</DrawerTitle>
          <DrawerDescription>Narrow down the list.</DrawerDescription>
          <DrawerClose />
        </DrawerPopup>
      </DrawerPortal>
    </Drawer>
  );
}

describe('Drawer', () => {
  it('opens from its trigger as a named dialog and returns focus after Escape', async () => {
    render(<Example swipeDirection="right" />);
    const trigger = screen.getByRole('button', { name: 'Filter' });
    await userEvent.click(trigger);
    expect(await screen.findByRole('dialog', { name: 'Filter topics' })).toHaveAccessibleDescription(
      'Narrow down the list.',
    );
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(trigger).toHaveFocus();
  });

  it('closes with the close button and reports upstream details', async () => {
    const change = vi.fn<NonNullable<DrawerProps['onOpenChange']>>();
    render(<Example defaultOpen onOpenChange={change} />);
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(change).toHaveBeenLastCalledWith(false, expect.objectContaining({ reason: 'close-press' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it.each(['left', 'right', 'up', 'down'] as const)('sits at the edge it is swiped towards: %s', (swipeDirection) => {
    render(<Example defaultOpen swipeDirection={swipeDirection} />);
    expect(screen.getByRole('dialog')).toHaveAttribute('data-swipe-direction', swipeDirection);
  });

  it('renders without upstream warnings', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    render(<Example defaultOpen />);
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    warn.mockRestore();
    error.mockRestore();
  });

  it('forwards the popup ref, classes and container, and translates the default close label', () => {
    const ref = createRef<HTMLDivElement>();
    const host = document.createElement('div');
    document.body.append(host);
    const { unmount } = render(
      <TumAetUiI18nProvider translate={(key) => (key === 'tumAetUi.dialog.close' ? 'Schließen' : key)}>
        <Drawer defaultOpen>
          <DrawerPortal container={host}>
            <DrawerPopup ref={ref} className={(state) => (state.open ? 'custom' : '')} aria-label="Menu">
              <DrawerClose />
            </DrawerPopup>
          </DrawerPortal>
        </Drawer>
      </TumAetUiI18nProvider>,
    );
    expect(ref.current).toBe(screen.getByRole('dialog', { name: 'Menu' }));
    expect(ref.current).toHaveClass('tumaet-ui-drawer', 'custom');
    expect(host).toContainElement(ref.current);
    expect(screen.getByRole('button', { name: 'Schließen' })).toBeInTheDocument();
    unmount();
    host.remove();
  });

  it('has no accessibility violations', async () => {
    render(<Example defaultOpen />);
    await expectNoA11yViolations();
  });
});
