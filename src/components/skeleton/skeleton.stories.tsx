import type { Meta, StoryObj } from '@storybook/react-vite';
import { Skeleton } from './skeleton';

const meta = {
  title: 'Feedback/Skeleton',
  component: Skeleton,
  args: { width: '100%', height: 20, shape: 'rectangle' },
  argTypes: { shape: { control: 'inline-radio', options: ['rectangle', 'circle'] } },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Placeholder with the size of content that is still loading, so the page does not jump when it arrives. It is hidden from assistive technology: announce the loading state on the region around it, for example with `aria-busy` or a named `role="status"`. The pulse stops with reduced motion.',
      },
    },
  },
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Circle: Story = { args: { shape: 'circle', width: 48, height: 48 } };
export const Person: Story = {
  render: () => (
    <div role="status" aria-label="Loading supervisor" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
      <Skeleton shape="circle" width={36} height={36} />
      <div style={{ display: 'grid', gap: 8, width: 200 }}>
        <Skeleton width="70%" />
        <Skeleton width="45%" height={12} />
      </div>
    </div>
  ),
};
