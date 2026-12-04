"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

/** Native modal: the browser handles focus trapping and Escape. Mount it to open it. */
export default function Dialog({ title, description, onClose, children }: {
  title: string;
  description?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (el && !el.open) el.showModal();
    return () => el?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-border bg-surface p-6 text-text backdrop:bg-text/50"
    >
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">{title}</h2>
          {description && <p className="mt-1 text-[15px] text-text-muted">{description}</p>}
        </div>
        <button type="button" onClick={onClose} aria-label="Cerrar" className="-mr-2 -mt-2 grid size-11 shrink-0 place-items-center rounded-lg text-text-muted hover:bg-surface-muted hover:text-text">
          <X size={20} aria-hidden />
        </button>
      </div>
      {children}
    </dialog>
  );
}
