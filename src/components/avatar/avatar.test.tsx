import { act, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { expectNoA11yViolations } from '../../test-utils';
import { Avatar } from './avatar';

/** jsdom never loads images, so the preloading image is replaced by one the test settles itself. */
function stubImage() {
  const images: Array<{ onload?: () => void; onerror?: () => void; src: string; complete: boolean }> = [];
  vi.stubGlobal(
    'Image',
    class {
      onload?: () => void;
      onerror?: () => void;
      src = '';
      complete = false;
      constructor() {
        images.push(this);
      }
    },
  );
  return images;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Avatar', () => {
  it.each([
    ['Ada Lovelace', 'AL'],
    ['Ada Maria Lovelace', 'AL'],
    ['ada', 'A'],
    ['  Émile   Durand ', 'ÉD'],
    ['𝒜da Lovelace', '𝒜L'],
    ['E\u0301mile Durand', 'ÉD'],
  ])('shows the initials of %j', (name, initials) => {
    const { container } = render(<Avatar name={name} />);
    expect(container).toHaveTextContent(new RegExp(`^${initials}$`, 'u'));
  });

  it('is an image named after the person', () => {
    render(<Avatar name="Ada Lovelace" />);
    expect(screen.getByRole('img', { name: 'Ada Lovelace' })).toBeInTheDocument();
  });

  it('can be named differently, or hidden next to a visible name', () => {
    const { rerender } = render(<Avatar name="Ada Lovelace" aria-label="Your profile picture" />);
    expect(screen.getByRole('img', { name: 'Your profile picture' })).toBeInTheDocument();
    rerender(<Avatar name="Ada Lovelace" decorative />);
    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.getByText('AL').closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('can be hidden or named with ARIA attributes', () => {
    const { rerender } = render(<Avatar name="Ada Lovelace" aria-hidden />);
    expect(screen.queryByRole('img')).toBeNull();
    rerender(
      <>
        <span id="owner">Topic owner</span>
        <Avatar aria-labelledby="owner" />
      </>,
    );
    expect(screen.getByRole('img', { name: 'Topic owner' })).toBeInTheDocument();
  });

  it('shows a hidden placeholder icon when neither name nor picture is known', () => {
    const { container } = render(<Avatar name="  " />);
    expect(container.querySelector('svg')).toBeInTheDocument();
    expect(screen.queryByRole('img')).toBeNull();
  });

  it('replaces the initials with the picture once it is loaded', () => {
    const images = stubImage();
    const { container } = render(<Avatar name="Ada Lovelace" src="/ada.png" />);
    expect(container).toHaveTextContent('AL');
    expect(container.querySelector('img')).toBeNull();
    act(() => images.at(-1)!.onload!());
    expect(container.querySelector('img')).toHaveAttribute('src', '/ada.png');
    expect(container).not.toHaveTextContent('AL');
    expect(screen.getAllByRole('img')).toHaveLength(1);
  });

  it('keeps the initials when the picture fails', () => {
    const images = stubImage();
    const { container } = render(<Avatar name="Ada Lovelace" src="/missing.png" />);
    act(() => images.at(-1)!.onerror!());
    expect(container).toHaveTextContent('AL');
    expect(container.querySelector('img')).toBeNull();
  });

  it('gives the same name the same colour and different names different ones', () => {
    const tone = (name: string) => {
      const ref = createRef<HTMLSpanElement>();
      const { unmount } = render(<Avatar ref={ref} name={name} />);
      const value = ref.current!.dataset.tone;
      unmount();
      return value;
    };
    expect(tone('Ada Lovelace')).toBe(tone(' Ada  Lovelace'));
    const tones = new Set(
      ['Ada Lovelace', 'Alan Turing', 'Grace Hopper', 'Edsger Dijkstra', 'Barbara Liskov'].map(tone),
    );
    expect(tones.size).toBeGreaterThan(2);
  });

  it('forwards the ref, class and size', () => {
    const ref = createRef<HTMLSpanElement>();
    render(<Avatar ref={ref} name="Ada" size="large" className="custom" title="Ada" />);
    expect(ref.current).toHaveClass('tumaet-ui-avatar', 'custom');
    expect(ref.current).toHaveAttribute('data-size', 'large');
    expect(ref.current).toHaveAttribute('title', 'Ada');
  });

  it('has no accessibility violations', async () => {
    render(
      <main>
        <Avatar name="Ada Lovelace" />
        <Avatar name="Ada Lovelace" decorative /> Ada Lovelace
        <Avatar />
      </main>,
    );
    await expectNoA11yViolations();
  });
});
