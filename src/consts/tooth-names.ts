const PERMANENT = ["Incisivo central", "Incisivo lateral", "Canino", "Primer premolar", "Segundo premolar", "Primer molar", "Segundo molar", "Tercer molar"];
const PRIMARY = ["Incisivo central", "Incisivo lateral", "Canino", "Primer molar", "Segundo molar"];
const QUADRANT = ["superior derecho", "superior izquierdo", "inferior izquierdo", "inferior derecho"];

/** Spanish name from the FDI code: first digit is the quadrant, second the position. */
export function toothName(code: number | string): string {
  const n = Number(code);
  const quadrant = Math.floor(n / 10);
  const primary = quadrant > 4;
  const base = (primary ? PRIMARY : PERMANENT)[(n % 10) - 1];
  if (!base) return `Pieza ${code}`;
  return `${base} ${QUADRANT[(quadrant - 1) % 4]}${primary ? " temporal" : ""}`;
}
