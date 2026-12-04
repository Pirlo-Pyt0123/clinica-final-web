"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Appointment, Doctor, Patient } from "@/lib/types";
import { Card, PageHeader, Badge } from "@/components/card";

const STATUS_TONE: Record<string, "success" | "danger" | "warning" | "neutral"> = {
  confirmed: "neutral",
  attended: "success",
  canceled: "danger",
  unattended: "danger",
  pending: "warning",
  process: "warning",
};

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    treatmentRecordId: "",
    doctorId: "",
    apptDate: "",
    startTime: "",
    endTime: "",
    observation: "",
  });

  function load() {
    api.get<Appointment[]>("/appointments").then(setAppointments);
    api.get<Doctor[]>("/appointments/doctors").then(setDoctors);
    api.get<Patient[]>("/patients").then(setPatients);
  }

  useEffect(load, []);

  async function handleSchedule(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.post("/appointments", form);
      setForm({ ...form, apptDate: "", startTime: "", endTime: "", observation: "" });
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function cancel(id: string) {
    const reason = window.prompt("Motivo de la cancelación:");
    if (!reason) return;
    try {
      await api.post(`/appointments/${id}/cancel`, { reason });
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div>
      <PageHeader title="Citas" subtitle="Agenda — PKG_APPOINTMENTS valida cruces de horario en Oracle." />
      {error && <p className="mb-4 text-sm text-danger">{error}</p>}

      <Card className="mb-6">
        <h2 className="text-sm font-semibold text-text mb-3">Agendar nueva cita</h2>
        <form onSubmit={handleSchedule} className="grid grid-cols-2 md:grid-cols-6 gap-3">
          <select className="rounded-lg border border-border px-3 py-2 text-sm col-span-2" required
            value={form.treatmentRecordId} onChange={(e) => setForm({ ...form, treatmentRecordId: e.target.value })}>
            <option value="">Paciente...</option>
            {patients.map((p) => (
              <option key={p.patient_id} value={p.treatment_record_id}>
                {p.names} {p.paternal_surname}
              </option>
            ))}
          </select>
          <select className="rounded-lg border border-border px-3 py-2 text-sm col-span-2" required
            value={form.doctorId} onChange={(e) => setForm({ ...form, doctorId: e.target.value })}>
            <option value="">Doctor...</option>
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.names} {d.paternal_surname}
              </option>
            ))}
          </select>
          <input type="date" className="rounded-lg border border-border px-3 py-2 text-sm" required
            value={form.apptDate} onChange={(e) => setForm({ ...form, apptDate: e.target.value })} />
          <input placeholder="hora inicio (YYYY-MM-DD HH:mm)" className="rounded-lg border border-border px-3 py-2 text-sm" required
            value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
          <input placeholder="hora fin (YYYY-MM-DD HH:mm)" className="rounded-lg border border-border px-3 py-2 text-sm" required
            value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} />
          <input placeholder="observación" className="rounded-lg border border-border px-3 py-2 text-sm"
            value={form.observation} onChange={(e) => setForm({ ...form, observation: e.target.value })} />
          <button type="submit" className="rounded-lg bg-primary text-primary-foreground text-sm font-medium px-4 py-2 hover:bg-primary-dark transition-colors">
            Agendar
          </button>
        </form>
      </Card>

      <Card className="p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-surface-muted text-text-muted text-left">
            <tr>
              <th className="px-4 py-3">Paciente</th>
              <th className="px-4 py-3">Doctor</th>
              <th className="px-4 py-3">Horario</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((a) => (
              <tr key={a.id} className="border-t border-border">
                <td className="px-4 py-3">{a.patient_names} {a.patient_surname}</td>
                <td className="px-4 py-3">{a.doctor_names} {a.doctor_surname}</td>
                <td className="px-4 py-3 text-xs text-text-muted">
                  {new Date(a.start_time).toLocaleString()} – {new Date(a.end_time).toLocaleTimeString()}
                </td>
                <td className="px-4 py-3"><Badge tone={STATUS_TONE[a.status] || "neutral"}>{a.status}</Badge></td>
                <td className="px-4 py-3">
                  {a.status !== "canceled" && (
                    <button onClick={() => cancel(a.id)} className="text-xs text-danger font-medium">Cancelar</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
