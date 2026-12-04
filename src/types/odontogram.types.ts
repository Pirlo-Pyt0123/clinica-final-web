export type ToothSurface = "center" | "top" | "bottom" | "right" | "left";

export type ToothSurfacesState = Record<number, ToothSurface[]>;

// Oracle stores area_selected as a comma list of these codes (1-5).
export const SURFACE_TO_AREA: Record<ToothSurface, number> = {
  top: 1,
  right: 2,
  bottom: 3,
  left: 4,
  center: 5,
};

export const AREA_TO_SURFACE: Record<number, ToothSurface> = {
  1: "top",
  2: "right",
  3: "bottom",
  4: "left",
  5: "center",
};

export function surfacesToAreaString(surfaces: ToothSurface[]): string {
  return surfaces.map((s) => SURFACE_TO_AREA[s]).sort().join(",");
}

export function areaStringToSurfaces(areaSelected: string | null | undefined): ToothSurface[] {
  if (!areaSelected) return [];
  return areaSelected
    .split(",")
    .map((s) => Number(s.trim()))
    .filter((n) => AREA_TO_SURFACE[n] !== undefined)
    .map((n) => AREA_TO_SURFACE[n]);
}

export const SURFACE_LABEL: Record<ToothSurface, string> = {
  top: "Superior",
  right: "Derecha",
  bottom: "Inferior",
  left: "Izquierda",
  center: "Centro",
};
