import { ToothSurfacesState } from "@/types/odontogram.types";
import ToothButton from "./tooth-button";

interface Props {
    left: number[];
    right: number[];
    compact?: boolean;
    onSelect: (number: number) => void;
    selected: ToothSurfacesState;
}

export default function ToothRow({ left, right, compact = false, onSelect, selected }: Props) {
    return (
        <div className="grid gap-5 md:grid-cols-2">
            <div
                className={`grid gap-2 ${
                    compact ? "grid-cols-5 md:justify-end" : "grid-cols-4 sm:grid-cols-8"
                }`}
            >
                {left.map((number) => (
                    <ToothButton key={number} number={number} selectedCount={selected[number]?.length ?? 0} onClick={() => onSelect(number)}/>
                ))}
            </div>

            <div
                className={`grid gap-2 ${
                    compact ? "grid-cols-5" : "grid-cols-4 sm:grid-cols-8"
                }`}
            >
                {right.map((number) => (
                    <ToothButton key={number} number={number} selectedCount={selected[number]?.length ?? 0} onClick={() => onSelect(number)}/>
                ))}
            </div>
        </div>
    );
}