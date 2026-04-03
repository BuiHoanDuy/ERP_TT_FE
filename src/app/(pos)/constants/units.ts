export const FRACTIONAL_UNITS = new Set<string>([
  "KG",
  "G",
  "GRAM",
  "MG",
  "L",
  "ML",
]);

export const DEFAULT_FRACTIONAL_STEP = 0.1;
export const DEFAULT_INTEGER_STEP = 1;

export function isFractionalUnit(unit?: string | null): boolean {
  const u = (unit || "").toString().toUpperCase().trim();
  return FRACTIONAL_UNITS.has(u);
}
