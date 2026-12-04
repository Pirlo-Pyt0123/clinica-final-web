"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { OdontogramFinding, Patient } from "@/lib/types";
import { Card, PageHeader } from "@/components/card";
import { ODONTOGRAM_ROWS } from "@/consts/odontogram-rows";
import {
  ToothSurface,
  ToothSurfacesState,
  areaStringToSurfaces,
  surfacesToAreaString,
} from "@/types/odontogram.types";
import ToothRow from "@/components/odontogram/tooth-row";
import ToothSurfaceModal from "@/components/odontogram/tooth-surface-modal";

export default function OdontogramPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [patientId, setPatientId] = useState("");
  const [findings, setFindings] = useState<OdontogramFinding[]>([]);
  const [toothSurfaces, setToothSurfaces] = useState<ToothSurfacesState>({});
  const [observations, setObservations] = useState<Record<number, string>>({});
  const [selectedTooth, setSelectedTooth] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  // last-persisted state per tooth, so we only hit the API when something actually changed.
  const savedRef = useRef<Record<number, string>>({});

  useEffect(() => {
    api.get<Patient[]>("/patients").then(setPatients);
  }, []);

  function load(id: string) {
    setPatientId(id);
    setToothSurfaces({});
    setObservations({});
    setFindings([]);
    savedRef.current = {};
    if (!id) return;
    api.get<OdontogramFinding[]>(`/patients/${id}/odontogram`).then((data) => {
      setFindings(data);
      const surfaces: ToothSurfacesState = {};
      const obs: Record<number, string> = {};
      for (const f of data) {
        const number = Number(f.code);
        surfaces[number] = areaStringToSurfaces(f.area_selected);
        obs[number] = f.observation ?? "";
        savedRef.current[number] = `${f.area_selected ?? ""}|${f.observation ?? ""}`;
      }
      setToothSurfaces(surfaces);
      setObservations(obs);
    });
  }

  function toggleSurface(surface: ToothSurface) {
    if (!selectedTooth) return;
    const current = toothSurfaces[selectedTooth] ?? [];
    const exists = current.includes(surface);
    setToothSurfaces({
      ...toothSurfaces,
      [selectedTooth]: exists ? current.filter((s) => s !== surface) : [...current, surface],
    });
  }

  function setSelectedToothSurfaces(surfaces: ToothSurface[]) {
    if (!selectedTooth) return;
    setToothSurfaces({ ...toothSurfaces, [selectedTooth]: surfaces });
  }

  function setSelectedToothObservation(observation: string) {
    if (!selectedTooth) return;
    setObservations({ ...observations, [selectedTooth]: observation });
  }

  async function closeModal() {
    const tooth = selectedTooth;
    setSelectedTooth(null);
    if (!tooth) return;

    const areaSelected = surfacesToAreaString(toothSurfaces[tooth] ?? []);
    const observation = observations[tooth] ?? "";
    const key = `${areaSelected}|${observation}`;
    if (savedRef.current[tooth] === key) return;

    setError(null);
    try {
      await api.post(`/patients/${patientId}/odontogram/findings`, {
        toothCode: String(tooth),
        areaSelected,
        observation: observation || undefined,
      });
      savedRef.current[tooth] = key;
      load(patientId);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div>
      <PageHeader title="Odontograma" subtitle="Hallazgos por diente y zona — PKG_ODONTOGRAM." />

      <Card className="mb-6">
        <label className="block text-sm font-medium text-text mb-1">Paciente</label>
        <select
          className="w-full max-w-sm rounded-lg border border-border px-3 py-2 text-sm"
          value={patientId}
          onChange={(e) => load(e.target.value)}
        >
          <option value="">Seleccioná un paciente...</option>
          {patients.map((p) => (
            <option key={p.patient_id} value={p.patient_id}>
              {p.names} {p.paternal_surname}
            </option>
          ))}
        </select>
      </Card>

      {patientId && (
        <>
          {error && <p className="mb-4 text-sm text-danger">{error}</p>}

          <Card className="mb-6">
            <h4 className="mb-6 font-bold text-text">Arcada superior</h4>

            <div className="relative">
              <div className="absolute left-1/2 top-0 hidden h-full w-px -translate-x-1/2 bg-border md:block" />

              <div className="grid gap-7">
                <ToothRow
                  left={ODONTOGRAM_ROWS.upperPermanentRight}
                  right={ODONTOGRAM_ROWS.upperPermanentLeft}
                  onSelect={setSelectedTooth}
                  selected={toothSurfaces}
                />
                <ToothRow
                  left={ODONTOGRAM_ROWS.upperTemporaryRight}
                  right={ODONTOGRAM_ROWS.upperTemporaryLeft}
                  compact
                  onSelect={setSelectedTooth}
                  selected={toothSurfaces}
                />

                <div className="relative flex items-center justify-between border-t border-dashed border-text-soft pt-4 text-xs text-text-muted">
                  <span>Derecha</span>
                  <span>Izquierda</span>
                </div>

                <ToothRow
                  left={ODONTOGRAM_ROWS.lowerTemporaryRight}
                  right={ODONTOGRAM_ROWS.lowerTemporaryLeft}
                  compact
                  onSelect={setSelectedTooth}
                  selected={toothSurfaces}
                />
                <ToothRow
                  left={ODONTOGRAM_ROWS.lowerPermanentRight}
                  right={ODONTOGRAM_ROWS.lowerPermanentLeft}
                  onSelect={setSelectedTooth}
                  selected={toothSurfaces}
                />
              </div>
            </div>

            <h4 className="mt-6 font-bold text-text">Arcada inferior</h4>
          </Card>

          <Card className="p-0 overflow-hidden">
            <div className="px-4 pt-4">
              <h2 className="text-sm font-semibold text-text">Historial de hallazgos</h2>
            </div>
            <table className="w-full text-sm mt-3">
              <thead className="bg-surface-muted text-text-muted text-left">
                <tr>
                  <th className="px-4 py-3">Diente</th>
                  <th className="px-4 py-3">Áreas</th>
                  <th className="px-4 py-3">Observación</th>
                  <th className="px-4 py-3">Fecha</th>
                </tr>
              </thead>
              <tbody>
                {findings.length === 0 && (
                  <tr>
                    <td className="px-4 py-3 text-text-muted" colSpan={4}>
                      Sin hallazgos registrados.
                    </td>
                  </tr>
                )}
                {[...findings].reverse().map((f, i) => (
                  <tr key={i} className="border-t border-border">
                    <td className="px-4 py-3">{f.code} — {f.name}</td>
                    <td className="px-4 py-3">{f.area_selected || "—"}</td>
                    <td className="px-4 py-3">{f.observation || "—"}</td>
                    <td className="px-4 py-3 text-xs text-text-muted">
                      {new Date(f.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </>
      )}

      <ToothSurfaceModal
        toothNumber={selectedTooth}
        selectedSurfaces={selectedTooth ? toothSurfaces[selectedTooth] ?? [] : []}
        observation={selectedTooth ? observations[selectedTooth] ?? "" : ""}
        onClose={closeModal}
        onToggleSurface={toggleSurface}
        onSetSurfaces={setSelectedToothSurfaces}
        onObservationChange={setSelectedToothObservation}
      />
    </div>
  );
}
