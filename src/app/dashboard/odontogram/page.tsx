"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { OdontogramFinding, OdontogramHistoryPage, Patient } from "@/lib/types";
import { Card, PageHeader } from "@/components/card";
import { PatientPicker } from "@/components/patient-picker";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ODONTOGRAM_ROWS } from "@/consts/odontogram-rows";
import {
  ToothSurface,
  ToothSurfacesState,
  areaStringToSurfaces,
  surfacesToAreaString,
} from "@/types/odontogram.types";
import ToothRow from "@/components/odontogram/tooth-row";
import ToothSurfaceModal from "@/components/odontogram/tooth-surface-modal";

const HISTORY_PAGE_SIZE = 5;

export default function OdontogramPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [patientId, setPatientId] = useState("");
  const [historyData, setHistoryData] = useState<OdontogramFinding[]>([]);
  const [historyTotal, setHistoryTotal] = useState(0);
  const [historyPage, setHistoryPage] = useState(1);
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
    setHistoryData([]);
    setHistoryTotal(0);
    savedRef.current = {};
    if (!id) return;
    api.get<OdontogramFinding[]>(`/patients/${id}/odontogram`).then((data) => {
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
    loadHistory(id, 1);
  }

  function loadHistory(id: string, page: number) {
    setHistoryPage(page);
    if (!id) return;
    api
      .get<OdontogramHistoryPage>(`/patients/${id}/odontogram/history?page=${page}&pageSize=${HISTORY_PAGE_SIZE}`)
      .then((res) => {
        setHistoryData(res.data);
        setHistoryTotal(res.total);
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
        <div className="max-w-sm">
          <PatientPicker patients={patients} value={patientId} onChange={load} idKey="patient_id" />
        </div>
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
                {historyData.length === 0 && (
                  <tr>
                    <td className="px-4 py-3 text-text-muted" colSpan={4}>
                      Sin hallazgos registrados.
                    </td>
                  </tr>
                )}
                {historyData.map((f, i) => (
                  <tr key={i} className="border-t border-border hover:bg-surface-muted/50 transition-colors">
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

            {historyTotal > HISTORY_PAGE_SIZE && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-border text-xs text-text-muted">
                <span>
                  Página {historyPage} de {Math.ceil(historyTotal / HISTORY_PAGE_SIZE)} · {historyTotal} hallazgos
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={historyPage <= 1}
                    onClick={() => loadHistory(patientId, historyPage - 1)}
                    className="flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 disabled:opacity-40"
                  >
                    <ChevronLeft size={14} /> Anterior
                  </button>
                  <button
                    type="button"
                    disabled={historyPage >= Math.ceil(historyTotal / HISTORY_PAGE_SIZE)}
                    onClick={() => loadHistory(patientId, historyPage + 1)}
                    className="flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 disabled:opacity-40"
                  >
                    Siguiente <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            )}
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
