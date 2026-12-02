import { FlyingCrane, type CraneVariant } from './FlyingCrane';

/** Small still crane for decoration (footer, dividers). */
export function Crane({ variant = 'ink', className = '' }: { variant?: CraneVariant; className?: string }) {
  return <FlyingCrane variant={variant} beat={0} className={className} />;
}
