import { ToothSurfacesState } from "@/types/odontogram.types";
import ToothButton from "./tooth-button";

interface Props {
  left: number[];
  right: number[];
  onSelect: (number: number) => void;
  selected: ToothSurfacesState;
}

// Both halves share 8 columns, so the 5 primary teeth line up with the
// permanent ones and stay next to the midline.
export default function ToothRow({ left, right, onSelect, selected }: Props) {
  return (
    <div className="grid grid-cols-2 gap-6">
      {[left, right].map((teeth, side) => (
        <div key={side} className="grid grid-cols-8 gap-1">
          {teeth.map((number, i) => (
            <ToothButton
              key={number}
              number={number}
              surfaces={selected[number] ?? []}
              onClick={() => onSelect(number)}
              className={side === 0 && i === 0 && teeth.length === 5 ? "col-start-4" : ""}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
