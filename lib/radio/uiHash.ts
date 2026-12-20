/** Stable key for a Spanish UI string of the radio widgets (FNV-1a, base 36). */
export function uiKey(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return `h${h.toString(36)}`;
}
