"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { OdontogramFinding, Patient } from "@/lib/types";
import { errorText, formatDate } from "@/lib/format";
import { Card, CardTitle, EmptyRow, Message, PageHeader, Table } from "@/components/card";
import PatientPicker from "@/components/patient-picker";
import { ODONTOGRAM_ROWS } from "@/consts/odontogram-rows";
import { toothName } from "@/consts/tooth-names";
import {
  SURFACE_LABEL,
  ToothSurface,
  ToothSurfacesState,
  areaStringToSurfaces,
  surfacesToAreaString,
} from "@/types/odontogram.types";
import ToothRow from "@/components/odontogram/tooth-row";
import ToothSurfaceModal from "@/components/odontogram/tooth-surface-modal";

interface Draft {
  tooth: number;
  surfaces: ToothSurface[];
  observation: string;
}

function Odontogram() {
  const initialPatient = useSearchParams().get("patient") ?? "";
  const [patients, setPatients] = useState<Patient[]>([]);
  const [patientId, setPatientId] = useState(initialPatient);
  const [findings, setFindings] = useState<OdontogramFinding[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Findings arrive oldest first, so the last one per tooth is its current state.
  const latest: Record<number, OdontogramFinding> = {};
  for (const f of findings) latest[Number(f.code)] = f;
  const toothSurfaces: ToothSurfacesState = {};
  for (const [code, f] of Object.entries(latest)) toothSurfaces[Number(code)] = areaStringToSurfaces(f.area_selected);

  const loadFindings = (id: string) => api.get<OdontogramFinding[]>(`/patients/${id}/odontogram`).then(setFindings);

  useEffect(() => {
    api.get<Patient[]>("/patients").then(setPatients).catch((err) => setError(errorText(err, "No se pudieron cargar los pacientes.")));
  }, []);

  useEffect(() => {
    if (!patientId) return;
    loadFindings(patientId).catch((err) => setError(errorText(err, "No se pudo cargar el odontograma.")));
  }, [patientId]);

  function selectPatient(id: string) {
    setFindings([]);
    setError(null);
    setSuccess(null);
    setPatientId(id);
  }

  function openTooth(tooth: number) {
    setDraft({ tooth, surfaces: toothSurfaces[tooth] ?? [], observation: latest[tooth]?.observation ?? "" });
  }

  async function save() {
    if (!draft) return;
    const { tooth, surfaces, observation } = draft;
    const areaSelected = surfacesToAreaString(surfaces);
    const saved = latest[tooth];
    setDraft(null);
    // Only hit the API when something actually changed.
    if (areaSelected === (saved?.area_selected ?? "") && observation === (saved?.observation ?? "")) return;

    setError(null);
    setSuccess(null);
    try {
      await api.post(`/patients/${patientId}/odontogram/findings`, {
        toothCode: String(tooth),
        areaSelected,
        observation: observation || undefined,
      });
      setSuccess(`Hallazgo guardado en la pieza ${tooth}.`);
      await loadFindings(patientId);
    } catch (err) {
      setError(errorText(err, `No se pudo guardar el hallazgo de la pieza ${tooth}.`));
    }
  }

  const row = (left: number[], right: number[]) => (
    <ToothRow left={left} right={right} onSelect={openTooth} selected={toothSurfaces} />
  );

  return (
    <div>
      <PageHeader title="Odontograma" subtitle="Elige una pieza para marcar las zonas afectadas y anotar el hallazgo." />
      <PatientPicker patients={patients} value={patientId} onChange={selectPatient} />
      <Message tone="error">{error}</Message>
      <Message tone="success">{success}</Message>

      {patientId && (
        <>
          <Card className="mb-6 overflow-x-auto p-5">
            <div className="relative min-w-[760px]">
              <div aria-hidden className="absolute inset-y-0 left-1/2 w-px bg-border" />
              <div className="mb-3 flex justify-between text-sm text-text-muted">
                <span>Derecha del paciente</span>
                <span>Izquierda del paciente</span>
              </div>
              <div className="grid gap-3">
                <h2 className="text-base font-semibold">Arcada superior</h2>
                {row(ODONTOGRAM_ROWS.upperPermanentRight, ODONTOGRAM_ROWS.upperPermanentLeft)}
                {row(ODONTOGRAM_ROWS.upperTemporaryRight, ODONTOGRAM_ROWS.upperTemporaryLeft)}
                <h2 className="mt-2 border-t border-border pt-5 text-base font-semibold">Arcada inferior</h2>
                {row(ODONTOGRAM_ROWS.lowerTemporaryRight, ODONTOGRAM_ROWS.lowerTemporaryLeft)}
                {row(ODONTOGRAM_ROWS.lowerPermanentRight, ODONTOGRAM_ROWS.lowerPermanentLeft)}
              </div>
            </div>
          </Card>

          <Card>
            <div className="p-5"><CardTitle>Historial de hallazgos</CardTitle></div>
            <Table head={["Pieza", "Zonas", "Observación", "Fecha"]}>
              {findings.length === 0 && <EmptyRow colSpan={4}>Este paciente no tiene hallazgos registrados.</EmptyRow>}
              {[...findings].reverse().map((f, i) => (
                <tr key={i}>
                  <td className="min-w-48">
                    <span className="block font-medium">Pieza {f.code}</span>
                    <span className="text-sm text-text-muted">{toothName(f.code)}</span>
                  </td>
                  <td>{areaStringToSurfaces(f.area_selected).map((s) => SURFACE_LABEL[s]).join(", ") || "Ninguna"}</td>
                  <td className="min-w-48">{f.observation || "Sin observación"}</td>
                  <td className="whitespace-nowrap tabular-nums text-text-muted">{formatDate(f.created_at)}</td>
                </tr>
              ))}
            </Table>
          </Card>
        </>
      )}

      {draft && (
        <ToothSurfaceModal
          toothNumber={draft.tooth}
          selectedSurfaces={draft.surfaces}
          observation={draft.observation}
          onCancel={() => setDraft(null)}
          onSave={save}
          onToggleSurface={(s) =>
            setDraft({ ...draft, surfaces: draft.surfaces.includes(s) ? draft.surfaces.filter((x) => x !== s) : [...draft.surfaces, s] })
          }
          onSetSurfaces={(surfaces) => setDraft({ ...draft, surfaces })}
          onObservationChange={(observation) => setDraft({ ...draft, observation })}
        />
      )}
    </div>
  );
}

export default function OdontogramPage() {
  return <Suspense><Odontogram /></Suspense>;
}
