export const EXCLUDE_COOKIE = 'hios_exclude_traffic';
export const EXCLUDE_SECONDS = 365 * 86400;

export function excludedBrowser(cookies: string): boolean {
  return cookies.split(';').some(pair => pair.trim() === EXCLUDE_COOKIE + '=1');
}
