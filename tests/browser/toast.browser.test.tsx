import { act, render } from '@testing-library/react';
import { expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import {
  createToastManager,
  Dialog,
  DialogBackdrop,
  DialogPopup,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
  Drawer,
  DrawerBackdrop,
  DrawerPopup,
  DrawerPortal,
  DrawerTitle,
  Toaster,
} from '@tumaet/ui-react';

function toast(text: string) {
  const element = page.getByText(text).element().closest('.tumaet-ui-toast');
  if (element === null) throw new Error(`Missing toast: ${text}`);
  return element.getBoundingClientRect();
}

test('shows toasts in full below each other at the top right corner', async () => {
  const toasts = createToastManager();
  render(<Toaster manager={toasts} timeout={0} />);
  act(() => {
    toasts.add({ title: 'Older', description: 'A long description that needs more than one line. '.repeat(3) });
    toasts.add({ title: 'Newer' });
  });
  await expect.element(page.getByText('Older')).toBeVisible();
  await expect.element(page.getByText('Newer')).toBeVisible();
  await expect.poll(() => toast('Newer').bottom <= toast('Older').top).toBe(true);
  await expect.poll(() => window.innerWidth - toast('Newer').right).toBeLessThan(40);
  await expect.poll(() => toast('Newer').top).toBeLessThan(40);
});

test.each(['dialog', 'drawer'] as const)('is dismissed above an open %s without closing it', async (kind) => {
  const toasts = createToastManager();
  render(
    <>
      <Toaster manager={toasts} timeout={0} />
      {kind === 'dialog' ? (
        <Dialog defaultOpen>
          <DialogPortal>
            <DialogBackdrop />
            <DialogPopup size="small">
              <DialogTitle>Create topic</DialogTitle>
              <input aria-label="Title" />
            </DialogPopup>
          </DialogPortal>
        </Dialog>
      ) : (
        <Drawer defaultOpen swipeDirection="right">
          <DrawerPortal>
            <DrawerBackdrop />
            <DrawerPopup>
              <DrawerTitle>Create topic</DrawerTitle>
              <input aria-label="Title" />
            </DrawerPopup>
          </DrawerPortal>
        </Drawer>
      )}
    </>,
  );
  await expect.element(page.getByRole('textbox', { name: 'Title' })).toBeVisible();
  act(() => void toasts.add({ severity: 'error', title: 'Not saved', description: 'The title is missing.' }));
  const dismiss = page.getByRole('button', { name: 'Dismiss', includeHidden: true });
  await expect.element(dismiss).toBeVisible();
  await dismiss.click();
  await expect.element(page.getByRole('button', { name: 'Dismiss', includeHidden: true })).not.toBeInTheDocument();
  await expect.element(page.getByRole('dialog', { name: 'Create topic' })).toBeVisible();
});

test('is reached with F6 and dismissed with the keyboard', async () => {
  const toasts = createToastManager();
  render(
    <>
      <button type="button">Save</button>
      <Toaster manager={toasts} timeout={0} />
    </>,
  );
  page.getByRole('button', { name: 'Save' }).element().focus();
  act(() => void toasts.add({ title: 'Saved' }));
  await expect.element(page.getByText('Saved')).toBeVisible();
  await userEvent.keyboard('{F6}');
  await expect.element(page.getByRole('region', { name: 'Notifications' })).toHaveFocus();
  await userEvent.keyboard('{Escape}');
  page.getByRole('button', { name: 'Dismiss' }).element().focus();
  await userEvent.keyboard('{Enter}');
  await expect.element(page.getByText('Saved')).not.toBeInTheDocument();
});

test('text is selected with the mouse without dismissing the toast', async () => {
  const toasts = createToastManager();
  render(<Toaster manager={toasts} timeout={0} />);
  act(() => void toasts.add({ title: 'Reference 4711 was not found' }));
  const text = page.getByText('Reference 4711 was not found');
  await expect.element(text).toBeVisible();
  await userEvent.dragAndDrop(text, text, {
    sourcePosition: { x: 1, y: 10 },
    targetPosition: { x: 180, y: 10 },
  });
  await expect.poll(() => String(window.getSelection())).toContain('Reference 4711');
  await expect.element(text).toBeVisible();
});

test('errors reach screen readers when a dialog opened while an earlier error was visible', async () => {
  const toasts = createToastManager();
  render(
    <>
      <Toaster manager={toasts} timeout={0} />
      <Dialog>
        <DialogTrigger>Create topic</DialogTrigger>
        <DialogPortal>
          <DialogPopup size="small">
            <DialogTitle>New topic</DialogTitle>
          </DialogPopup>
        </DialogPortal>
      </Dialog>
    </>,
  );
  act(() => void toasts.add({ severity: 'error', title: 'First error' }));
  await expect.element(page.getByRole('alert')).toHaveTextContent('First error');
  await page.getByRole('button', { name: 'Create topic' }).click();
  await expect.element(page.getByRole('dialog', { name: 'New topic' })).toBeVisible();
  act(() => void toasts.add({ severity: 'error', title: 'Second error' }));
  await expect.element(page.getByRole('alert').filter({ hasText: 'Second error' })).toBeInTheDocument();
});
