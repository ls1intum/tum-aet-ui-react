import { Skeleton } from './skeleton';

export default function SkeletonDemo() {
  return (
    <div role="status" aria-label="Loading" style={{ display: 'grid', gap: 12, maxWidth: 480 }}>
      <Skeleton shape="circle" width={36} height={36} />
      <Skeleton width="40%" />
      <Skeleton />
      <Skeleton height={120} />
    </div>
  );
}
