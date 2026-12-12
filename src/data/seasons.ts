export type Season = 'winter' | 'spring' | 'summer' | 'monsoon' | 'autumn';
export const SEASONS: Season[] = ['winter', 'spring', 'summer', 'monsoon', 'autumn'];

/**
 * The site's fixed yearly calendar, the same every year (so it keeps working past 2050):
 *   1 Nov – 14 Feb   winter  (snow)
 *  15 Feb – 31 Mar   spring  (sakura petals)
 *   1 Apr – 15 Jun   summer  (sunshine, fireflies at night)
 *  16 Jun – 15 Sep   monsoon (rain)
 *  16 Sep – 31 Oct   autumn  (flower petals)
 * Only the browser's date is used: nothing leaves the browser.
 */
/** month: 0 = January … 11 = December; day: 1–31 */
export function seasonOn(month: number, day: number): Season {
  if (month >= 10 || month === 0 || (month === 1 && day < 15)) return 'winter';
  if (month === 1 || month === 2) return 'spring';
  if (month === 3 || month === 4 || (month === 5 && day < 16)) return 'summer';
  if (month === 5 || month === 6 || month === 7 || (month === 8 && day < 16)) return 'monsoon';
  return 'autumn';
}
