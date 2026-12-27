import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, waitFor } from 'storybook/test';
import { Button } from '../button';
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerDescription,
  DrawerPopup,
  DrawerPortal,
  DrawerTitle,
  DrawerTrigger,
} from './drawer';

function Example(props: React.ComponentProps<typeof Drawer>) {
  return (
    <Drawer {...props}>
      <DrawerTrigger render={<Button />}>Filter</DrawerTrigger>
      <DrawerPortal>
        <DrawerBackdrop />
        <DrawerPopup>
          <div className="tumaet-ui-drawer-header">
            <DrawerTitle>Filter topics</DrawerTitle>
            <DrawerClose />
          </div>
          <div className="tumaet-ui-drawer-content">
            <DrawerDescription>Narrow down the list of open topics.</DrawerDescription>
          </div>
          <div className="tumaet-ui-drawer-footer">
            <DrawerClose render={<Button />}>Show topics</DrawerClose>
          </div>
        </DrawerPopup>
      </DrawerPortal>
    </Drawer>
  );
}

const meta = {
  title: 'Overlays/Drawer',
  component: Drawer,
  args: { swipeDirection: 'right' },
  argTypes: { swipeDirection: { control: 'inline-radio', options: ['left', 'right', 'up', 'down'] } },
  render: (args) => <Example {...args} />,
  parameters: {
    docs: {
      description: {
        component:
          'Modal panel at an edge of the window, for navigation and filters on small screens. `swipeDirection` is both the edge and the direction that swipes the panel away; `down`, the default, gives a bottom sheet. Snap points are not supported. Name the popup with DrawerTitle or aria-label. DrawerPopup includes the upstream viewport, so put the content directly inside it; the `tumaet-ui-drawer-header`, `-content` and `-footer` classes keep header and footer visible while the content scrolls. Portal accepts container for a scoped theme.',
      },
    },
  },
} satisfies Meta<typeof Drawer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Open: Story = { args: { defaultOpen: true }, tags: ['!autodocs'] };
export const BottomSheet: Story = { args: { swipeDirection: 'down' } };
export const ClosesDrawer: Story = {
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Filter' });
    await userEvent.click(trigger);
    await expect(await screen.findByRole('dialog', { name: 'Filter topics' })).toHaveAccessibleDescription(
      'Narrow down the list of open topics.',
    );
    await userEvent.keyboard('{Escape}');
    await waitFor(async () => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await expect(trigger).toHaveFocus();
  },
};
