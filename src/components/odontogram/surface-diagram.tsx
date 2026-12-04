import { ToothSurface } from "@/types/odontogram.types";

const SHAPES: Record<ToothSurface, string> = {
  top: "2,2 38,2 27,13 13,13",
  right: "38,2 38,38 27,27 27,13",
  bottom: "38,38 2,38 13,27 27,27",
  left: "2,38 2,2 13,13 13,27",
  center: "13,13 27,13 27,27 13,27",
};

/** The five-zone square dentists chart on: affected zones are filled. */
export default function SurfaceDiagram({ selected, onToggle, className = "" }: {
  selected: ToothSurface[];
  onToggle?: (surface: ToothSurface) => void;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      {(Object.keys(SHAPES) as ToothSurface[]).map((s) => (
        <polygon
          key={s}
          points={SHAPES[s]}
          onClick={onToggle && (() => onToggle(s))}
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
          strokeLinejoin="round"
          className={`stroke-text-soft transition-colors ${
            selected.includes(s) ? "fill-primary" : onToggle ? "fill-surface hover:fill-primary-light" : "fill-surface"
          } ${onToggle ? "cursor-pointer" : ""}`}
        />
      ))}
    </svg>
  );
}
