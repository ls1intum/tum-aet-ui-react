import { useEffect } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, waitFor } from 'storybook/test';
import { createToastManager, Toaster } from './toast';
import ToastDemo from './toast.demo';

const severityToasts = createToastManager();

function AllSeverities() {
  useEffect(() => {
    const toasts = severityToasts;
    toasts.add({ timeout: 0, title: 'Info', description: 'Applications open on Monday.' });
    toasts.add({ timeout: 0, severity: 'success', title: 'Success', description: 'Topic created.' });
    toasts.add({ timeout: 0, severity: 'warn', title: 'Warning', description: 'The deadline is tomorrow.' });
    toasts.add({ timeout: 0, severity: 'error', title: 'Error', description: 'The topic was not saved.' });
    return () => {
      toasts.close();
    };
  }, []);
  return <Toaster manager={severityToasts} />;
}

const meta = {
  title: 'Feedback/Toast',
  component: Toaster,
  args: { manager: createToastManager() },
  argTypes: { manager: { control: false } },
  render: () => <ToastDemo />,
  parameters: {
    docs: {
      description: {
        component:
          'Reports the result of an action. Create one manager outside React with `createToastManager()`, render one `Toaster` for it near the root, and call `manager.add({ severity, title, description })` from anywhere, including code that is not a component. Toasts added before the `Toaster` is rendered wait for it. Text can be selected with the mouse; touch swipes a toast away. All toasts are shown in full, newest first; above `limit` the oldest are hidden. The time pauses while the toasts are hovered or focused. `error` interrupts screen readers through a separate visually hidden alert, and the visible toast stays hidden from them until it is focused, so its text is in the document twice; the other severities wait for a pause. `F6` moves the focus to the toasts. Dismissing a toast does not close a dialog behind it.',
      },
    },
  },
} satisfies Meta<typeof Toaster>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Success' }));
    const message = await screen.findByText('Topic created.');
    await waitFor(async () => expect(message).toBeVisible());
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    await waitFor(async () => expect(screen.queryByText('Topic created.')).not.toBeInTheDocument());
  },
};
export const Severities: Story = {
  render: () => <AllSeverities />,
  parameters: {
    a11y: {
      config: {
        rules: [
          // An error toast is hidden from assistive technology until it has the focus: an alert has already read it out.
          { id: 'aria-hidden-focus', selector: '[aria-hidden="true"]:not(.tumaet-ui-toast[data-severity="error"])' },
        ],
      },
    },
  },
  play: async () => {
    await waitFor(async () => expect(screen.getAllByRole('button', { name: 'Dismiss', hidden: true })).toHaveLength(4));
  },
};
