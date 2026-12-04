"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Certificate, Patient } from "@/lib/types";
import { Card, PageHeader, Badge } from "@/components/card";

export default function CertificatesPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [treatmentRecordId, setTreatmentRecordId] = useState("");
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({ certificateType: "", content: "" });

  useEffect(() => {
    api.get<Patient[]>("/patients").then(setPatients);
  }, []);

  function load(trId: string) {
    setTreatmentRecordId(trId);
    if (!trId) return setCertificates([]);
    api.get<Certificate[]>(`/treatment-records/${trId}/certificates`).then(setCertificates);
  }

  async function handleIssue(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.post("/certificates", { treatmentRecordId, ...form });
      setForm({ certificateType: "", content: "" });
      load(treatmentRecordId);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function handleVoid(id: string) {
    try {
      await api.post(`/certificates/${id}/void`);
      load(treatmentRecordId);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div>
      <PageHeader title="Certificados" subtitle="Emisión y anulación — PKG_BILLING." />

      <Card className="mb-6">
        <label className="block text-sm font-medium text-text mb-1">Paciente</label>
        <select className="w-full max-w-sm rounded-lg border border-border px-3 py-2 text-sm"
          value={treatmentRecordId} onChange={(e) => load(e.target.value)}>
          <option value="">Seleccioná un paciente...</option>
          {patients.map((p) => (
            <option key={p.patient_id} value={p.treatment_record_id}>
              {p.names} {p.paternal_surname}
            </option>
          ))}
        </select>
      </Card>

      {treatmentRecordId && (
        <>
          {error && <p className="mb-4 text-sm text-danger">{error}</p>}

          <Card className="mb-6">
            <h2 className="text-sm font-semibold text-text mb-3">Nuevo certificado</h2>
            <form onSubmit={handleIssue} className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input placeholder="Tipo (ej: Asistencia)" className="rounded-lg border border-border px-3 py-2 text-sm" required
                value={form.certificateType} onChange={(e) => setForm({ ...form, certificateType: e.target.value })} />
              <input placeholder="Contenido" className="rounded-lg border border-border px-3 py-2 text-sm col-span-2" required
                value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
              <button type="submit" className="rounded-lg bg-primary text-primary-foreground text-sm font-medium px-4 py-2 hover:bg-primary-dark transition-colors">
                Emitir
              </button>
            </form>
          </Card>

          <Card className="p-0 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-surface-muted text-text-muted text-left">
                <tr>
                  <th className="px-4 py-3">Tipo</th>
                  <th className="px-4 py-3">Contenido</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {certificates.map((c) => (
                  <tr key={c.id} className="border-t border-border">
                    <td className="px-4 py-3">{c.certificate_type}</td>
                    <td className="px-4 py-3">{c.content}</td>
                    <td className="px-4 py-3">
                      <Badge tone={c.status === "ISSUED" ? "success" : "danger"}>{c.status}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      {c.status === "ISSUED" && (
                        <button onClick={() => handleVoid(c.id)} className="text-xs text-danger font-medium">Anular</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </>
      )}
    </div>
  );
}
