import { render } from '@testing-library/react';
import { createRef } from 'react';
import { expectNoA11yViolations } from '../../test-utils';
import { Skeleton } from './skeleton';

describe('Skeleton', () => {
  it('is hidden from assistive technology and takes its size from props', () => {
    const ref = createRef<HTMLDivElement>();
    render(<Skeleton ref={ref} width="60%" height={20} className="custom" style={{ marginTop: 4 }} />);
    expect(ref.current).toHaveAttribute('aria-hidden', 'true');
    expect(ref.current).toHaveClass('tumaet-ui-skeleton', 'custom');
    expect(ref.current).toHaveStyle({ width: '60%', height: '20px', marginTop: '4px' });
  });

  it('reflects the shape', () => {
    const ref = createRef<HTMLDivElement>();
    const { rerender } = render(<Skeleton ref={ref} />);
    expect(ref.current).toHaveAttribute('data-shape', 'rectangle');
    rerender(<Skeleton ref={ref} shape="circle" />);
    expect(ref.current).toHaveAttribute('data-shape', 'circle');
  });

  it('has no accessibility violations', async () => {
    render(
      <div role="status" aria-label="Loading">
        <Skeleton height={20} />
      </div>,
    );
    await expectNoA11yViolations();
  });
});
