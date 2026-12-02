// Letter round deadline, shared by the hero, the Australia page and the impact band.
// No imports and no browser globals: vite.config.ts loads content files that import this in Node.
export const LAST_DAY = '2026-11-30';

/** Today's date in Pacific time, YYYY-MM-DD. */
const todayPacific = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });

/** True from Dec 1 (Pacific) on. Evaluated when the page loads. */
export const roundClosed = () => todayPacific() > LAST_DAY;
