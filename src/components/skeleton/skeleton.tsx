import type { CSSProperties, HTMLAttributes, Ref } from 'react';
import { cx } from '../../internal/cx';

export type SkeletonShape = 'rectangle' | 'circle';

export interface SkeletonProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Numbers are pixels. Defaults to the full width of the parent. */
  width?: CSSProperties['width'];
  /** Numbers are pixels. Defaults to one line of text. */
  height?: CSSProperties['height'];
  /** `circle` needs equal `width` and `height`. */
  shape?: SkeletonShape;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Placeholder with the size of content that is still loading. It is hidden from assistive technology:
 * announce the loading state on the region around it, for example with `aria-busy` or a named `role="status"`.
 */
export function Skeleton({ width, height, shape = 'rectangle', className, style, ...rest }: SkeletonProps) {
  return (
    <div
      {...rest}
      aria-hidden="true"
      data-shape={shape}
      className={cx('tumaet-ui-skeleton', className)}
      style={{ width, height, ...style }}
    />
  );
}
