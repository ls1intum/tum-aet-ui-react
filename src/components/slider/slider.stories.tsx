import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Slider } from './slider';
import SliderDemo from './slider.demo';

const meta = {
  title: 'Forms/Slider',
  component: Slider<number | readonly number[]>,
  args: { thumbLabels: ['Zoom'], defaultValue: 40 },
  argTypes: { value: { control: false }, defaultValue: { control: false } },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Selects a number, or a range when the value is an array. `thumbLabels` names every thumb. The current value is not displayed, so show it next to the slider; `formatValue` is what assistive technology reads. Arrow keys move by `step`, Page Up and Page Down by `largeStep`, which defaults to ten steps. The thumbs of a range cannot pass each other.',
      },
    },
  },
} satisfies Meta<typeof Slider<number | readonly number[]>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const thumb = canvas.getByRole('slider', { name: 'Zoom' });
    thumb.focus();
    await userEvent.keyboard('{ArrowRight}{PageUp}');
    await expect(thumb).toHaveAttribute('aria-valuenow', '51');
  },
};
export const Range: Story = { args: { thumbLabels: ['From', 'To'], defaultValue: [20, 60] } };
export const Disabled: Story = { args: { disabled: true } };
export const WithVisibleValues: Story = { render: () => <SliderDemo /> };
