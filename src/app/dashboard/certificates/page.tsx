"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { Certificate, Patient } from "@/lib/types";
import { DOCUMENT_STATUS, errorText, formatDate } from "@/lib/format";
import { Badge, Button, Card, CardTitle, EmptyRow, Field, Message, PageHeader, RowButton, Table, inputClass } from "@/components/card";
import Dialog from "@/components/dialog";
import PatientPicker from "@/components/patient-picker";

const EMPTY = { certificateType: "", content: "" };

function Certificates() {
  const initialPatient = useSearchParams().get("patient") ?? "";
  const [patients, setPatients] = useState<Patient[]>([]);
  const [patientId, setPatientId] = useState(initialPatient);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [voiding, setVoiding] = useState<Certificate | null>(null);

  const recordId = patients.find((p) => p.patient_id === patientId)?.treatment_record_id ?? "";
  const loadCertificates = (id: string) => api.get<Certificate[]>(`/treatment-records/${id}/certificates`).then(setCertificates);

  useEffect(() => {
    api.get<Patient[]>("/patients").then(setPatients).catch((err) => setError(errorText(err, "No se pudieron cargar los pacientes.")));
  }, []);

  useEffect(() => {
    if (!recordId) return;
    loadCertificates(recordId).catch((err) => setError(errorText(err, "No se pudieron cargar los certificados.")));
  }, [recordId]);

  function selectPatient(id: string) {
    setCertificates([]);
    setError(null);
    setSuccess(null);
    setPatientId(id);
  }

  async function run(action: () => Promise<unknown>, done: string, failed: string) {
    setError(null);
    setSuccess(null);
    try {
      await action();
      setSuccess(done);
      await loadCertificates(recordId);
    } catch (err) {
      setError(errorText(err, failed));
    }
  }

  function handleIssue(e: React.FormEvent) {
    e.preventDefault();
    run(
      async () => {
        await api.post("/certificates", { treatmentRecordId: recordId, ...form });
        setForm(EMPTY);
      },
      "Certificado emitido.",
      "No se pudo emitir el certificado.",
    );
  }

  function handleVoid() {
    const target = voiding;
    setVoiding(null);
    if (target) run(() => api.post(`/certificates/${target.id}/void`), "Certificado anulado.", "No se pudo anular el certificado.");
  }

  return (
    <div>
      <PageHeader title="Certificados" subtitle="Emite certificados para un paciente y anula los que ya no valen." />
      <PatientPicker patients={patients} value={patientId} onChange={selectPatient} />
      <Message tone="error">{error}</Message>
      <Message tone="success">{success}</Message>

      {recordId && (
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          <Card>
            <div className="p-5"><CardTitle>Certificados del paciente</CardTitle></div>
            <Table head={["Tipo", "Contenido", "Estado", "Acciones"]}>
              {certificates.length === 0 && <EmptyRow colSpan={4}>Este paciente no tiene certificados.</EmptyRow>}
              {certificates.map((c) => (
                <tr key={c.id}>
                  <td>
                    <span className="block font-medium">{c.certificate_type}</span>
                    <span className="whitespace-nowrap text-sm text-text-muted">{formatDate(c.issued_at)}</span>
                  </td>
                  <td className="min-w-56">{c.content}</td>
                  <td><Badge tone={DOCUMENT_STATUS[c.status].tone}>{DOCUMENT_STATUS[c.status].label}</Badge></td>
                  <td className="text-right">
                    {c.status === "ISSUED" && <RowButton danger onClick={() => setVoiding(c)}>Anular</RowButton>}
                  </td>
                </tr>
              ))}
            </Table>
          </Card>

          <Card className="p-5">
            <CardTitle>Nuevo certificado</CardTitle>
            <form onSubmit={handleIssue} className="mt-4 grid gap-4">
              <Field label="Tipo" hint="Por ejemplo: asistencia, reposo">
                <input className={inputClass} required value={form.certificateType} onChange={(e) => setForm({ ...form, certificateType: e.target.value })} />
              </Field>
              <Field label="Contenido">
                <textarea rows={6} className={`${inputClass} h-auto py-2`} required value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
              </Field>
              <Button type="submit">Emitir certificado</Button>
            </form>
          </Card>
        </div>
      )}

      {voiding && (
        <Dialog title="Anular certificado" description={`${voiding.certificate_type}, emitido el ${formatDate(voiding.issued_at)}. No se puede deshacer.`} onClose={() => setVoiding(null)}>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setVoiding(null)}>Volver</Button>
            <Button variant="danger" onClick={handleVoid}>Anular certificado</Button>
          </div>
        </Dialog>
      )}
    </div>
  );
}

export default function CertificatesPage() {
  return <Suspense><Certificates /></Suspense>;
}
