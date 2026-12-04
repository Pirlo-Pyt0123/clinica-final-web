"use client";

import { useEffect, useRef, useState } from "react";
import { Patient } from "@/lib/types";

export function PatientPicker({
  patients,
  value,
  onChange,
  idKey = "treatment_record_id",
  placeholder = "Buscar paciente por nombre o CI...",
}: {
  patients: Patient[];
  value: string;
  onChange: (id: string) => void;
  idKey?: "treatment_record_id" | "patient_id";
  placeholder?: string;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = patients.find((p) => p[idKey] === value);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = normalizedQuery
    ? patients.filter((p) =>
        `${p.names} ${p.paternal_surname} ${p.maternal_surname} ${p.ci ?? ""}`
          .toLowerCase()
          .includes(normalizedQuery),
      )
    : patients;

  return (
    <div ref={containerRef} className="relative">
      <input
        className="w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
        placeholder={placeholder}
        value={open ? query : selected ? `${selected.names} ${selected.paternal_surname}` : ""}
        onFocus={() => {
          setOpen(true);
          setQuery("");
        }}
        onChange={(e) => setQuery(e.target.value)}
      />
      {open && (
        <div className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-lg border border-border bg-white shadow-lg">
          {filtered.length === 0 && <div className="px-3 py-2 text-sm text-text-muted">Sin resultados.</div>}
          {filtered.map((p) => (
            <button
              key={p[idKey]}
              type="button"
              onClick={() => {
                onChange(p[idKey]);
                setOpen(false);
                setQuery("");
              }}
              className="block w-full px-3 py-2 text-left text-sm hover:bg-surface-muted transition-colors"
            >
              {p.names} {p.paternal_surname} {p.maternal_surname}
              {p.ci ? ` · CI ${p.ci}` : ""}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
