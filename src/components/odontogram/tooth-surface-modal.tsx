"use client";

import { SURFACE_LABEL, ToothSurface } from "@/types/odontogram.types";
import { toothName } from "@/consts/tooth-names";
import { Button, Field } from "@/components/card";
import Dialog from "@/components/dialog";
import SurfaceDiagram from "./surface-diagram";

const ALL_TOOTH_SURFACES: ToothSurface[] = ["top", "right", "bottom", "left", "center"];

interface ToothSurfaceModalProps {
  toothNumber: number;
  selectedSurfaces: ToothSurface[];
  observation: string;
  onCancel: () => void;
  onSave: () => void;
  onToggleSurface: (surface: ToothSurface) => void;
  onSetSurfaces: (surfaces: ToothSurface[]) => void;
  onObservationChange: (observation: string) => void;
}

export default function ToothSurfaceModal({ toothNumber, selectedSurfaces, observation, onCancel, onSave, onToggleSurface, onSetSurfaces, onObservationChange }: ToothSurfaceModalProps) {
  const allSelected = selectedSurfaces.length === ALL_TOOTH_SURFACES.length;

  return (
    <Dialog title={`Pieza ${toothNumber}`} description={toothName(toothNumber)} onClose={onCancel}>
      <SurfaceDiagram selected={selectedSurfaces} onToggle={onToggleSurface} className="mx-auto w-44" />

      <fieldset className="my-5">
        <legend className="mb-2 text-sm font-medium">Zonas afectadas</legend>
        <div className="flex flex-wrap gap-2">
          {ALL_TOOTH_SURFACES.map((s) => {
            const on = selectedSurfaces.includes(s);
            return (
              <button
                key={s}
                type="button"
                aria-pressed={on}
                onClick={() => onToggleSurface(s)}
                className={`h-10 rounded-lg border px-3 text-sm font-medium transition-colors ${
                  on ? "border-primary bg-primary text-white" : "border-border-hover hover:bg-surface-muted"
                }`}
              >
                {SURFACE_LABEL[s]}
              </button>
            );
          })}
          <button type="button" onClick={() => onSetSurfaces(allSelected ? [] : ALL_TOOTH_SURFACES)} className="h-10 px-2 text-sm font-semibold text-primary hover:underline">
            {allSelected ? "Quitar todas" : "Marcar todas"}
          </button>
        </div>
      </fieldset>

      <Field label="Observación">
        <textarea
          value={observation}
          onChange={(e) => onObservationChange(e.target.value)}
          rows={3}
          className="w-full rounded-lg border border-border-hover px-3 py-2 text-base focus:border-primary"
        />
      </Field>

      <div className="mt-6 flex justify-end gap-3">
        <Button variant="secondary" onClick={onCancel}>Cancelar</Button>
        <Button onClick={onSave}>Guardar hallazgo</Button>
      </div>
    </Dialog>
  );
}
