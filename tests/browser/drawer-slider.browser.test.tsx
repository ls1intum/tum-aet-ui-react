import { render } from '@testing-library/react';
import { useState } from 'react';
import { expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import {
  DirectionProvider,
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerPopup,
  DrawerPortal,
  DrawerTitle,
  DrawerTrigger,
  Slider,
} from '@tumaet/ui-react';

function DrawerFixture({ edge }: { edge: 'left' | 'right' | 'up' | 'down' }) {
  return (
    <Drawer swipeDirection={edge}>
      <DrawerTrigger>Filter</DrawerTrigger>
      <DrawerPortal>
        <DrawerBackdrop />
        <DrawerPopup>
          <div className="tumaet-ui-drawer-header">
            <DrawerTitle>Filter topics</DrawerTitle>
            <DrawerClose />
          </div>
          <div className="tumaet-ui-drawer-content">
            <div style={{ height: 2000 }}>Many filters</div>
          </div>
          <div className="tumaet-ui-drawer-footer">
            <DrawerClose>Show topics</DrawerClose>
          </div>
        </DrawerPopup>
      </DrawerPortal>
    </Drawer>
  );
}

test.each(['left', 'right', 'up', 'down'] as const)(
  'the %s drawer touches its edge, keeps the footer in view and returns focus',
  async (edge) => {
    render(<DrawerFixture edge={edge} />);
    const trigger = page.getByRole('button', { name: 'Filter' });
    await trigger.click();
    const popup = page.getByRole('dialog', { name: 'Filter topics' });
    await expect.element(popup).toBeVisible();
    const gap = () => {
      const rect = popup.element().getBoundingClientRect();
      return {
        left: rect.left,
        right: window.innerWidth - rect.right,
        up: rect.top,
        down: window.innerHeight - rect.bottom,
      }[edge];
    };
    await expect.poll(() => Math.abs(gap())).toBeLessThan(1);
    const footer = page.getByRole('button', { name: 'Show topics' });
    await expect.poll(() => footer.element().getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight);
    await footer.click();
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
  },
);

test('a press outside closes the drawer', async () => {
  render(<DrawerFixture edge="right" />);
  await page.getByRole('button', { name: 'Filter' }).click();
  await expect.element(page.getByRole('dialog')).toBeVisible();
  const target = document.elementFromPoint(20, 400);
  if (target === null) throw new Error('Missing pointer target');
  await userEvent.click(target, { position: { x: 20, y: 400 } });
  await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
});

function RangeFixture() {
  const [value, setValue] = useState<readonly number[]>([20, 60]);
  return (
    <div style={{ width: 420 }}>
      <Slider thumbLabels={['From', 'To']} value={value} onValueChange={setValue} data-testid="slider" />
      <output>{value.join(' to ')}</output>
    </div>
  );
}

test('a press on the track moves the nearest thumb of a range', async () => {
  render(<RangeFixture />);
  const track = page.getByTestId('slider');
  const text = () => page.getByRole('status').element().textContent;
  const { width, height } = track.element().getBoundingClientRect();
  await track.click({ position: { x: width * 0.9, y: height / 2 } });
  await expect.poll(text).toMatch(/^20 to (?:8[89]|9\d)$/u);
  await track.click({ position: { x: width * 0.05, y: height / 2 } });
  await expect.poll(text).toMatch(/^\d to (?:8[89]|9\d)$/u);
});

test.each([
  { direction: 'ltr', expected: '21 to 60' },
  { direction: 'rtl', expected: '19 to 60' },
] as const)('the right arrow key follows the reading direction in $direction', async ({ direction, expected }) => {
  render(
    <DirectionProvider direction={direction}>
      <div dir={direction}>
        <RangeFixture />
      </div>
    </DirectionProvider>,
  );
  page.getByRole('slider', { name: 'From' }).element().focus();
  await userEvent.keyboard('{ArrowRight}');
  await expect.element(page.getByRole('status')).toHaveTextContent(expected);
});
