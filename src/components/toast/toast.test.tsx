import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode, useEffect } from 'react';
import { TumAetUiI18nProvider } from '../../internal/i18n';
import { expectNoA11yViolations } from '../../test-utils';
import { createToastManager, Toaster, type ToastManager, type ToastSeverity } from './toast';

let toasts: ToastManager;
const region = () => screen.getByRole('region', { name: 'Notifications' });
const toast = (title: string) => within(region()).getByText(title).closest<HTMLElement>('.tumaet-ui-toast')!;

beforeEach(() => {
  toasts = createToastManager();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('Toaster', () => {
  it('shows a toast added from outside React', () => {
    render(<Toaster manager={toasts} />);
    act(() => void toasts.add({ severity: 'success', title: 'Saved', description: 'Topic created.' }));
    expect(toast('Saved')).toHaveTextContent('Topic created.');
    expect(toast('Saved')).toHaveAttribute('data-severity', 'success');
  });

  it('defaults to the info severity and works without a title', () => {
    render(<Toaster manager={toasts} />);
    act(() => void toasts.add({ description: 'Topic created.' }));
    expect(toast('Topic created.')).toHaveAttribute('data-severity', 'info');
  });

  it('interrupts screen readers for an error', () => {
    render(<Toaster manager={toasts} />);
    act(() => void toasts.add({ severity: 'error', title: 'Result', description: 'Details' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Details');
  });

  it.each<ToastSeverity>(['info', 'success', 'warn'])('does not interrupt for %s', (severity) => {
    render(<Toaster manager={toasts} />);
    act(() => void toasts.add({ severity, title: 'Result', description: 'Details' }));
    expect(screen.queryByRole('alert')).toBeNull();
    expect(region()).toHaveAttribute('aria-live', 'polite');
  });

  it('rejects a manager it cannot listen to', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const foreign: ToastManager = { add: () => '', close: () => undefined };
    expect(() => render(<Toaster manager={foreign} />)).toThrow('createToastManager');
    error.mockRestore();
  });

  it('keeps every close button available to assistive technology', () => {
    render(<Toaster manager={toasts} />);
    act(() => {
      toasts.add({ title: 'First' });
      toasts.add({ title: 'Second' });
    });
    expect(screen.getAllByRole('button', { name: 'Dismiss' })).toHaveLength(2);
  });

  it('closes with its button, by id, and all at once', async () => {
    const onClose = vi.fn<() => void>();
    render(<Toaster manager={toasts} />);
    act(() => void toasts.add({ title: 'First', onClose }));
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    await waitFor(() => expect(screen.queryByText('First')).toBeNull());
    expect(onClose).toHaveBeenCalledTimes(1);

    let id = '';
    act(() => {
      id = toasts.add({ title: 'Second' });
      toasts.add({ title: 'Third' });
      toasts.add({ title: 'Fourth' });
    });
    act(() => toasts.close(id));
    await waitFor(() => expect(screen.queryByText('Second')).toBeNull());
    expect(screen.getByText('Third')).toBeInTheDocument();
    act(() => toasts.close());
    await waitFor(() => expect(screen.queryByText('Third')).toBeNull());
    expect(screen.queryByText('Fourth')).toBeNull();
  });

  it('dismisses after the timeout, and never with timeout 0', () => {
    vi.useFakeTimers();
    render(<Toaster manager={toasts} timeout={3000} />);
    act(() => {
      toasts.add({ title: 'Default' });
      toasts.add({ title: 'Sticky', timeout: 0 });
    });
    act(() => void vi.advanceTimersByTime(2900));
    expect(screen.getByText('Default')).toBeInTheDocument();
    act(() => void vi.advanceTimersByTime(1000));
    expect(screen.queryByText('Default')).toBeNull();
    act(() => void vi.advanceTimersByTime(60_000));
    expect(screen.getByText('Sticky')).toBeInTheDocument();
  });

  it('does not dismiss a toast while the pointer is on it', () => {
    vi.useFakeTimers();
    render(<Toaster manager={toasts} timeout={3000} />);
    act(() => void toasts.add({ title: 'Read me' }));
    fireEvent.mouseEnter(region());
    act(() => void vi.advanceTimersByTime(10_000));
    expect(screen.getByText('Read me')).toBeInTheDocument();
  });

  it('updates a toast that has the same id instead of adding another', () => {
    render(<Toaster manager={toasts} />);
    act(() => void toasts.add({ id: 'save', title: 'Saving' }));
    act(() => void toasts.add({ id: 'save', title: 'Saved', severity: 'success' }));
    expect(screen.queryByText('Saving')).toBeNull();
    expect(toast('Saved')).toHaveAttribute('data-severity', 'success');
  });

  it('hides the oldest toasts above the limit', () => {
    render(<Toaster manager={toasts} limit={2} />);
    act(() => {
      toasts.add({ title: 'One' });
      toasts.add({ title: 'Two' });
      toasts.add({ title: 'Three' });
    });
    expect(toast('One')).toHaveAttribute('data-limited');
    expect(toast('Two')).not.toHaveAttribute('data-limited');
    expect(toast('Three')).not.toHaveAttribute('data-limited');
  });

  it('shows toasts that were added before it was rendered, except closed ones', () => {
    const onClose = vi.fn<() => void>();
    const id = toasts.add({ title: 'Closed early', onClose });
    toasts.add({ id: 'load', title: 'Loading' });
    toasts.add({ id: 'load', title: 'Not loaded', severity: 'error' });
    toasts.close(id);
    expect(onClose).toHaveBeenCalledTimes(1);
    render(
      <StrictMode>
        <Toaster manager={toasts} />
      </StrictMode>,
    );
    expect(toast('Not loaded')).toHaveAttribute('data-severity', 'error');
    expect(document.querySelectorAll('.tumaet-ui-toast')).toHaveLength(1);
  });

  it('shows a toast that another component adds while the page starts', () => {
    function Page() {
      useEffect(() => {
        toasts.add({ title: 'Session expired' });
      }, []);
      return null;
    }
    render(
      <>
        <Page />
        <Toaster manager={toasts} />
      </>,
    );
    expect(toast('Session expired')).toBeInTheDocument();
  });

  it('uses a given region name, translated close label and container', () => {
    const host = document.createElement('div');
    document.body.append(host);
    const { unmount } = render(
      <TumAetUiI18nProvider translate={(key) => (key === 'tumAetUi.message.dismiss' ? 'Verwerfen' : key)}>
        <Toaster manager={toasts} aria-label="Meldungen" portalContainer={host} className="custom" />
      </TumAetUiI18nProvider>,
    );
    act(() => void toasts.add({ title: 'Gespeichert' }));
    const viewport = screen.getByRole('region', { name: 'Meldungen' });
    expect(viewport).toHaveClass('tumaet-ui-toaster', 'custom');
    expect(host).toContainElement(viewport);
    expect(screen.getByRole('button', { name: 'Verwerfen' })).toBeInTheDocument();
    unmount();
    host.remove();
  });

  it('has no accessibility violations', async () => {
    render(<Toaster manager={toasts} />);
    act(() => {
      toasts.add({ title: 'Saved', severity: 'success' });
      toasts.add({ title: 'Error', description: 'Could not save.', severity: 'error' });
    });
    await expectNoA11yViolations();
  });

  it.each<ToastSeverity>(['info', 'success', 'warn', 'error'])(
    'adds no dialog or heading to the page: %s',
    (severity) => {
      render(<Toaster manager={toasts} />);
      act(() => void toasts.add({ severity, title: 'Topic saved', description: 'It is visible now.' }));

      expect(toast('Topic saved')).toBeVisible();
      for (const role of ['dialog', 'alertdialog', 'heading']) {
        expect(screen.queryByRole(role)).toBeNull();
      }
    },
  );

  it('names a toast after its title', () => {
    render(<Toaster manager={toasts} />);
    act(() => void toasts.add({ severity: 'success', title: 'Topic saved', description: 'It is visible now.' }));
    const item = within(region()).getByRole('group', { name: 'Topic saved' });
    expect(item).toHaveAccessibleDescription('It is visible now.');
    expect(item).not.toHaveAttribute('aria-modal');
  });
});
