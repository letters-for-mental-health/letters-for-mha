import type { CountryDesign } from './types';

const files = import.meta.glob<{ default: CountryDesign }>('./designs/*.tsx', { eager: true });

/** slug -> design, from ./designs/<slug>.tsx. */
export const designs: Record<string, CountryDesign> = Object.fromEntries(
  Object.entries(files).map(([path, m]) => [path.replace(/^.*\/(.+)\.tsx$/, '$1'), m.default]),
);
