import { fireEvent, render, screen } from '@testing-library/react';
import { createRef, useState } from 'react';
import { expectNoA11yViolations } from '../../test-utils';
import { Slider } from './slider';

const DAY = 24 * 60 * 60 * 1000;

describe('Slider', () => {
  it('has one named thumb for a number', () => {
    render(<Slider thumbLabels={['Zoom']} defaultValue={2} min={1} max={3} step={0.1} />);
    const thumb = screen.getByRole('slider', { name: 'Zoom' });
    expect(thumb).toHaveAttribute('aria-valuenow', '2');
    expect(thumb).toHaveAttribute('min', '1');
    expect(thumb).toHaveAttribute('max', '3');
  });

  it('has one named thumb for each value of a range', () => {
    render(<Slider thumbLabels={['From', 'To']} defaultValue={[20, 60]} />);
    expect(screen.getByRole('slider', { name: 'From' })).toHaveAttribute('aria-valuenow', '20');
    expect(screen.getByRole('slider', { name: 'To' })).toHaveAttribute('aria-valuenow', '60');
  });

  it('reads values out with formatValue', () => {
    const start = Date.UTC(2026, 0, 1);
    render(
      <Slider
        thumbLabels={['From', 'To']}
        defaultValue={[start, start + 31 * DAY]}
        min={start}
        max={start + 365 * DAY}
        step={DAY}
        formatValue={(value) => new Date(value).toISOString().slice(0, 10)}
      />,
    );
    expect(screen.getByRole('slider', { name: 'From' })).toHaveAttribute('aria-valuetext', '2026-01-01');
    expect(screen.getByRole('slider', { name: 'To' })).toHaveAttribute('aria-valuetext', '2026-02-01');
  });

  it('reports a range as an array and keeps the thumbs in order', () => {
    const onValueChange = vi.fn<(value: readonly number[]) => void>();
    function Controlled() {
      const [value, setValue] = useState<readonly number[]>([20, 21]);
      return (
        <Slider
          thumbLabels={['From', 'To']}
          value={value}
          onValueChange={(next) => {
            setValue(next);
            onValueChange(next);
          }}
        />
      );
    }
    render(<Controlled />);
    const from = screen.getByRole('slider', { name: 'From' });
    fireEvent.keyDown(from, { key: 'ArrowRight' });
    expect(onValueChange).toHaveBeenLastCalledWith([21, 21]);
    fireEvent.keyDown(from, { key: 'ArrowRight' });
    expect(onValueChange).toHaveBeenLastCalledWith([21, 21]);
  });

  it('moves ten steps with Page Up and Page Down unless largeStep is given', () => {
    const start = Date.UTC(2026, 0, 1);
    const { unmount } = render(
      <Slider thumbLabels={['Day']} defaultValue={start} min={start} max={start + 365 * DAY} step={DAY} />,
    );
    fireEvent.keyDown(screen.getByRole('slider'), { key: 'PageUp' });
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', String(start + 10 * DAY));
    unmount();
    render(<Slider thumbLabels={['Volume']} defaultValue={0} largeStep={25} />);
    fireEvent.keyDown(screen.getByRole('slider'), { key: 'PageUp' });
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '25');
  });

  it('keeps horizontal touch drags for itself inside a Drawer that is swiped away', () => {
    const { container } = render(<Slider thumbLabels={['Zoom']} defaultValue={2} />);
    expect(container.querySelector('.tumaet-ui-slider-control')).toHaveAttribute('data-base-ui-swipe-ignore', 'x');
  });

  it('can be disabled', () => {
    render(<Slider thumbLabels={['Zoom']} defaultValue={2} disabled />);
    expect(screen.getByRole('slider')).toBeDisabled();
  });

  it('forwards the ref and class', () => {
    const ref = createRef<HTMLDivElement>();
    render(<Slider ref={ref} thumbLabels={['Zoom']} defaultValue={2} className="custom" />);
    expect(ref.current).toHaveClass('tumaet-ui-slider', 'custom');
  });

  it('has no accessibility violations', async () => {
    render(<Slider thumbLabels={['From', 'To']} defaultValue={[20, 60]} />);
    await expectNoA11yViolations();
  });
});
