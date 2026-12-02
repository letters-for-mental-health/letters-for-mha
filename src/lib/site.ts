import { DEFAULT_SITE_URL } from '../content/site';

export const SITE_URL = ((import.meta.env.VITE_SITE_URL as string | undefined) || DEFAULT_SITE_URL).replace(/\/$/, '');
