"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Appointment, Doctor, Patient } from "@/lib/types";
import { APPOINTMENT_STATUS, errorText, formatDate, formatTime, fullName } from "@/lib/format";
import { Badge, Button, Card, CardTitle, EmptyRow, Field, Message, PageHeader, RowButton, Table, inputClass } from "@/components/card";
import Dialog from "@/components/dialog";

const EMPTY = { treatmentRecordId: "", doctorId: "", apptDate: "", start: "", end: "", observation: "" };

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [canceling, setCanceling] = useState<Appointment | null>(null);
  const [reason, setReason] = useState("");

  function load() {
    Promise.all([
      api.get<Appointment[]>("/appointments").then(setAppointments),
      api.get<Doctor[]>("/appointments/doctors").then(setDoctors),
      api.get<Patient[]>("/patients").then(setPatients),
    ])
      .catch((err) => setError(errorText(err, "No se pudo cargar la agenda.")))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  const set = (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [key]: e.target.value });

  async function handleSchedule(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (form.end <= form.start) {
      setError("La hora de fin debe ser posterior a la de inicio.");
      return;
    }
    try {
      const { start, end, ...rest } = form;
      await api.post("/appointments", {
        ...rest,
        startTime: `${form.apptDate} ${start}`,
        endTime: `${form.apptDate} ${end}`,
      });
      setForm({ ...form, apptDate: "", start: "", end: "", observation: "" });
      setSuccess("Cita agendada.");
      load();
    } catch (err) {
      setError(errorText(err, "No se pudo agendar. Revisa que el doctor no tenga otra cita en ese horario."));
    }
  }

  async function handleCancel(e: React.FormEvent) {
    e.preventDefault();
    if (!canceling) return;
    setError(null);
    setSuccess(null);
    try {
      await api.post(`/appointments/${canceling.id}/cancel`, { reason });
      setSuccess("Cita cancelada.");
      load();
    } catch (err) {
      setError(errorText(err, "No se pudo cancelar la cita."));
    }
    setCanceling(null);
  }

  return (
    <div>
      <PageHeader title="Citas" subtitle="Un doctor no puede tener dos citas en el mismo horario." />
      <Message tone="error">{error}</Message>
      <Message tone="success">{success}</Message>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Card>
          <div className="p-5"><CardTitle>Agenda</CardTitle></div>
          <Table head={["Fecha", "Paciente", "Doctor", "Estado", "Acciones"]}>
            {loading && <EmptyRow colSpan={5}>Cargando citas…</EmptyRow>}
            {!loading && appointments.length === 0 && <EmptyRow colSpan={5}>No hay citas agendadas.</EmptyRow>}
            {appointments.map((a) => (
              <tr key={a.id}>
                <td className="whitespace-nowrap tabular-nums">
                  <span className="block font-medium">{formatDate(a.start_time)}</span>
                  <span className="text-sm text-text-muted">{formatTime(a.start_time)} a {formatTime(a.end_time)}</span>
                </td>
                <td className="font-medium">{a.patient_names} {a.patient_surname}</td>
                <td>{a.doctor_names} {a.doctor_surname}</td>
                <td><Badge tone={APPOINTMENT_STATUS[a.status]?.tone}>{APPOINTMENT_STATUS[a.status]?.label ?? a.status}</Badge></td>
                <td className="text-right">
                  {a.status !== "canceled" && (
                    <RowButton danger onClick={() => { setReason(""); setCanceling(a); }}>Cancelar</RowButton>
                  )}
                </td>
              </tr>
            ))}
          </Table>
        </Card>

        <Card className="p-5">
          <CardTitle>Nueva cita</CardTitle>
          <form onSubmit={handleSchedule} className="mt-4 grid gap-4">
            <Field label="Paciente">
              <select className={inputClass} required value={form.treatmentRecordId} onChange={set("treatmentRecordId")}>
                <option value="">Selecciona un paciente</option>
                {patients.map((p) => <option key={p.patient_id} value={p.treatment_record_id}>{fullName(p)}</option>)}
              </select>
            </Field>
            <Field label="Doctor">
              <select className={inputClass} required value={form.doctorId} onChange={set("doctorId")}>
                <option value="">Selecciona un doctor</option>
                {doctors.map((d) => <option key={d.id} value={d.id}>{fullName(d)}</option>)}
              </select>
            </Field>
            <Field label="Fecha">
              <input type="date" className={inputClass} required value={form.apptDate} onChange={set("apptDate")} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Inicio">
                <input type="time" className={inputClass} required value={form.start} onChange={set("start")} />
              </Field>
              <Field label="Fin">
                <input type="time" className={inputClass} required value={form.end} onChange={set("end")} />
              </Field>
            </div>
            <Field label="Observación (opcional)">
              <input className={inputClass} value={form.observation} onChange={set("observation")} />
            </Field>
            <Button type="submit">Agendar cita</Button>
          </form>
        </Card>
      </div>

      {canceling && (
        <Dialog
          title="Cancelar cita"
          description={`${canceling.patient_names} ${canceling.patient_surname}, ${formatDate(canceling.start_time)} a las ${formatTime(canceling.start_time)}`}
          onClose={() => setCanceling(null)}
        >
          <form onSubmit={handleCancel}>
            <Field label="Motivo">
              <input className={inputClass} required value={reason} onChange={(e) => setReason(e.target.value)} />
            </Field>
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setCanceling(null)}>Volver</Button>
              <Button variant="danger" type="submit">Cancelar cita</Button>
            </div>
          </form>
        </Dialog>
      )}
    </div>
  );
}
