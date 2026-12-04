import { ToothSurface } from "@/types/odontogram.types";
import { toothName } from "@/consts/tooth-names";
import SurfaceDiagram from "./surface-diagram";

interface Props {
  number: number;
  surfaces: ToothSurface[];
  onClick: () => void;
  className?: string;
}

export default function ToothButton({ number, surfaces, onClick, className = "" }: Props) {
  const marked = surfaces.length > 0;
  return (
    <button
      type="button"
      onClick={onClick}
      title={toothName(number)}
      aria-label={`Pieza ${number}, ${toothName(number)}${marked ? `, ${surfaces.length} zonas marcadas` : ""}`}
      className={`flex min-w-0 flex-col items-center gap-1 rounded-lg px-1 py-1.5 text-sm tabular-nums transition-colors hover:bg-primary-light ${
        marked ? "font-bold text-primary-dark" : "font-medium text-text-muted"
      } ${className}`}
    >
      {number}
      <SurfaceDiagram selected={surfaces} className="w-full max-w-11" />
    </button>
  );
}
