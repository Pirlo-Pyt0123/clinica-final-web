import ToothIcon from "./tooth-icon";

interface Props {
    number: number;
    selectedCount: number;
    onClick: () => void;
}

export default function ToothButton({ number, selectedCount, onClick }: Props) {
    const hasSelection = selectedCount > 0;

    return (
        <button type="button" onClick={onClick} className="group flex min-w-0 flex-col items-center gap-2 rounded-xl text-sm font-semibold text-text transition">
            <span className={hasSelection ? "text-primary" : ""}>
                {number}
            </span>

            <span
                className={`relative flex h-14 w-full max-w-14 items-center sm:h-16 justify-center rounded-xl border transition ${
                    hasSelection
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-surface text-text-muted group-hover:border-primary group-hover:bg-primary/10 group-hover:text-primary"
                }`}
            >
                <ToothIcon size={28} />

                {hasSelection && (
                    <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                        {selectedCount}
                    </span>
                )}
            </span>
        </button>
    );
}