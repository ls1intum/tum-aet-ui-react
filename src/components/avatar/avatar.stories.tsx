import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import { Avatar } from './avatar';
import AvatarDemo from './avatar.demo';

const PICTURE =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8"%3E%3Crect width="8" height="8" fill="%233779b4"/%3E%3Ccircle cx="4" cy="3" r="1.5" fill="white"/%3E%3Cpath d="M1 8a3 3 0 0 1 6 0" fill="white"/%3E%3C/svg%3E';

/** Names chosen so that every colour appears once. */
const ONE_PER_TONE = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

const meta = {
  title: 'Data/Avatar',
  component: Avatar,
  args: { name: 'Ada Lovelace', size: 'default', decorative: false },
  argTypes: { size: { control: 'inline-radio', options: ['small', 'default', 'large', 'xlarge'] } },
  parameters: {
    docs: {
      description: {
        component:
          'Picture of a person, or their initials until the picture is loaded and when it fails. A name always gets the same colour. The avatar is an image named after the person; set `decorative` when the name is visible next to it, so it is not read twice. Without a name and a picture it shows a hidden placeholder icon.',
      },
    },
  },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Picture: Story = {
  args: { src: PICTURE, size: 'large' },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('img', { name: 'Ada Lovelace' })).toBeVisible();
    await waitFor(async () => expect(canvasElement.querySelector('img')).toBeVisible());
    await expect(canvas.queryByText('AL')).toBeNull();
  },
};
export const Unknown: Story = { args: { name: undefined } };
export const Colours: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 8 }}>
      {ONE_PER_TONE.map((name) => (
        <Avatar key={name} {...args} name={name} />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const tones = [...canvasElement.querySelectorAll<HTMLElement>('.tumaet-ui-avatar')].map((a) => a.dataset.tone);
    await expect(new Set(tones).size).toBe(8);
  },
};
export const NextToNames: Story = { render: () => <AvatarDemo /> };
