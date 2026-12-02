/** WCAG contrast helpers for country themes. Only 6-digit hex is accepted; anything else is treated as missing. */
const HEX = /^#[0-9a-f]{6}$/i;
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lum = (h: string) => {
  const [r, g, b] = rgb(h).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: string, b: string) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
/** Mix `fg` into `bg` by `amount` (0 to 1): a pale tint of a theme color. */
export const mix = (fg: string, bg: string, amount: number) =>
  '#' + rgb(fg).map((v, i) => Math.round(v * amount + rgb(bg)[i] * (1 - amount)).toString(16).padStart(2, '0')).join('');
/** The color if it is valid hex and reaches `min` contrast on `bg`, else the fallback. */
export const safe = (c: string | undefined, bg: string, min: number, fallback: string) =>
  c && HEX.test(c) && contrast(c, bg) >= min ? c : fallback;
