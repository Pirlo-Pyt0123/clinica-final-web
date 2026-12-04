"use client";

import { X } from "lucide-react";
import { ToothSurface } from "@/types/odontogram.types";

const ALL_TOOTH_SURFACES: ToothSurface[] = ["top", "right", "bottom", "left", "center"];

interface ToothSurfaceModalProps {
    toothNumber: number | null;
    selectedSurfaces: ToothSurface[];
    observation: string;
    onClose: () => void;
    onToggleSurface: (surface: ToothSurface) => void;
    onSetSurfaces: (surfaces: ToothSurface[]) => void;
    onObservationChange: (observation: string) => void;
}

export default function ToothSurfaceModal({ toothNumber, selectedSurfaces, observation, onClose, onToggleSurface, onSetSurfaces, onObservationChange }: ToothSurfaceModalProps) {
    if (!toothNumber) return null;

    const isSelected = (surface: ToothSurface) =>
        selectedSurfaces.includes(surface);
    const allSelected = selectedSurfaces.length === ALL_TOOTH_SURFACES.length;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl border border-border bg-white p-6 shadow-xl">
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h3 className="text-lg font-bold text-text">
                            Pieza dental {toothNumber}
                        </h3>
                        <p className="mt-1 text-sm text-text-muted">
                            Seleccione una o más zonas del diente.
                        </p>
                    </div>

                    <button type="button" onClick={onClose} className="rounded-xl p-2 text-text-muted transition hover:bg-surface-muted hover:text-text">
                        <X size={20} />
                    </button>
                </div>

                <div className="flex justify-center py-6">
                    <svg width="220" height="220" viewBox="0 0 220 220">
                        <circle cx="110" cy="110" r="88" fill="white" stroke="currentColor" strokeWidth="4" className="text-text-muted"/>

                        <path
                            d="M58 58 C82 35, 138 35, 162 58 L136 84 C121 72, 99 72, 84 84 Z"
                            onClick={() => onToggleSurface("top")}
                            className={`cursor-pointer stroke-text-muted transition ${
                                isSelected("top")
                                    ? "fill-primary"
                                    : "fill-white hover:fill-primary/10"
                            }`}
                            strokeWidth="4"
                        />

                        <path
                            d="M162 58 C185 82, 185 138, 162 162 L136 136 C148 121, 148 99, 136 84 Z"
                            onClick={() => onToggleSurface("right")}
                            className={`cursor-pointer stroke-text-muted transition ${
                                isSelected("right")
                                    ? "fill-primary"
                                    : "fill-white hover:fill-primary/10"
                            }`}
                            strokeWidth="4"
                        />

                        <path
                            d="M162 162 C138 185, 82 185, 58 162 L84 136 C99 148, 121 148, 136 136 Z"
                            onClick={() => onToggleSurface("bottom")}
                            className={`cursor-pointer stroke-text-muted transition ${
                                isSelected("bottom")
                                    ? "fill-primary"
                                    : "fill-white hover:fill-primary/10"
                            }`}
                            strokeWidth="4"
                        />

                        <path
                            d="M58 162 C35 138, 35 82, 58 58 L84 84 C72 99, 72 121, 84 136 Z"
                            onClick={() => onToggleSurface("left")}
                            className={`cursor-pointer stroke-text-muted transition ${
                                isSelected("left")
                                    ? "fill-primary"
                                    : "fill-white hover:fill-primary/10"
                            }`}
                            strokeWidth="4"
                        />

                        <circle
                            cx="110"
                            cy="110"
                            r="34"
                            onClick={() => onToggleSurface("center")}
                            className={`cursor-pointer stroke-text-muted transition ${
                                isSelected("center")
                                    ? "fill-primary"
                                    : "fill-white hover:fill-primary/10"
                            }`}
                            strokeWidth="4"
                        />
                    </svg>
                </div>

                <div className="mb-6">
                    <label className="mb-1 block text-xs font-semibold text-text-muted">
                        Observación
                    </label>
                    <textarea
                        value={observation}
                        onChange={(e) => onObservationChange(e.target.value)}
                        rows={2}
                        placeholder="Ej: caries superficial, requiere control..."
                        className="w-full rounded-xl border border-border px-3 py-2 text-sm text-text"
                    />
                </div>

                <div className="flex items-center justify-between gap-3">
                    <button
                        type="button"
                        onClick={() => onSetSurfaces(allSelected ? [] : ALL_TOOTH_SURFACES)}
                        className="h-11 rounded-xl border border-border px-5 text-sm font-semibold text-text transition hover:border-primary/40 hover:bg-primary/5"
                    >
                        {allSelected ? "Quitar todas" : "Seleccionar todas"}
                    </button>

                    <button type="button" onClick={onClose} className="h-11 rounded-xl bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primary-dark">
                        Guardar selección
                    </button>
                </div>
            </div>
        </div>
    );
}