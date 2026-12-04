"use client";

import { useEffect, useState } from "react";
import { api, getRole } from "@/lib/api";
import { Appointment, Doctor, Patient } from "@/lib/types";
import { Card, PageHeader, Badge } from "@/components/card";
import { PatientPicker } from "@/components/patient-picker";
import { APPOINTMENT_STATUS_LABEL } from "@/lib/labels";
import { CalendarX2 } from "lucide-react";

const STATUS_TONE: Record<string, "success" | "danger" | "warning" | "neutral"> = {
  confirmed: "neutral",
  attended: "success",
  canceled: "danger",
  unattended: "danger",
  pending: "warning",
  process: "warning",
};

// Horario fijo de atención: 08:00 a 19:00, turnos de una hora.
const TIME_SLOTS = Array.from({ length: 11 }, (_, i) => `${String(8 + i).padStart(2, "0")}:00`);

function nextHourSlot(slot: string): string {
  const hour = Number(slot.split(":")[0]) + 1;
  return `${String(hour).padStart(2, "0")}:00`;
}

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [canSchedule, setCanSchedule] = useState(false);

  useEffect(() => {
    setCanSchedule(getRole() !== "doctor");
  }, []);

  const [form, setForm] = useState({
    treatmentRecordId: "",
    doctorId: "",
    apptDate: "",
    slot: "",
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
    if (!form.treatmentRecordId) return setError("Seleccioná un paciente.");
    try {
      await api.post("/appointments", {
        treatmentRecordId: form.treatmentRecordId,
        doctorId: form.doctorId,
        apptDate: form.apptDate,
        startTime: `${form.apptDate} ${form.slot}`,
        endTime: `${form.apptDate} ${nextHourSlot(form.slot)}`,
        observation: form.observation,
      });
      setForm({ ...form, apptDate: "", slot: "", observation: "" });
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function changeStatus(id: string, status: string) {
    setError(null);
    try {
      await api.post(`/appointments/${id}/status`, { status });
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

      {canSchedule && (
      <Card className="mb-6">
        <h2 className="text-sm font-semibold text-text mb-3">Agendar nueva cita</h2>
        <form onSubmit={handleSchedule} className="grid grid-cols-2 md:grid-cols-6 gap-3">
          <div className="col-span-2">
            <PatientPicker patients={patients} value={form.treatmentRecordId} onChange={(id) => setForm({ ...form, treatmentRecordId: id })} />
          </div>
          <select
            className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors col-span-2"
            required
            value={form.doctorId}
            onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
          >
            <option value="">Doctor...</option>
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.names} {d.paternal_surname}
              </option>
            ))}
          </select>
          <input
            type="date"
            className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
            required
            value={form.apptDate}
            onChange={(e) => setForm({ ...form, apptDate: e.target.value })}
          />
          <select
            className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
            required
            value={form.slot}
            onChange={(e) => setForm({ ...form, slot: e.target.value })}
          >
            <option value="">Horario...</option>
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot} - {nextHourSlot(slot)}
              </option>
            ))}
          </select>
          <input
            placeholder="Observación"
            className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
            value={form.observation}
            onChange={(e) => setForm({ ...form, observation: e.target.value })}
          />
          <button
            type="submit"
            className="rounded-lg bg-primary text-primary-foreground text-sm font-medium px-4 py-2 hover:bg-primary-dark transition-colors"
          >
            Agendar
          </button>
        </form>
      </Card>
      )}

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
            {appointments.length === 0 && (
              <tr>
                <td className="px-4 py-10 text-center text-text-muted" colSpan={5}>
                  <div className="flex flex-col items-center gap-2">
                    <CalendarX2 size={28} className="text-text-soft" />
                    <span>Todavía no hay citas agendadas.</span>
                  </div>
                </td>
              </tr>
            )}
            {appointments.map((a) => (
              <tr key={a.id} className="border-t border-border hover:bg-surface-muted/50 transition-colors">
                <td className="px-4 py-3">{a.patient_names} {a.patient_surname}</td>
                <td className="px-4 py-3">{a.doctor_names} {a.doctor_surname}</td>
                <td className="px-4 py-3 text-xs text-text-muted">
                  {new Date(a.start_time).toLocaleDateString()}{" "}
                  {new Date(a.start_time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  {" – "}
                  {new Date(a.end_time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </td>
                <td className="px-4 py-3">
                  {a.status === "canceled" ? (
                    <Badge tone="danger">{APPOINTMENT_STATUS_LABEL[a.status]}</Badge>
                  ) : (
                    <select
                      value={a.status}
                      onChange={(e) => changeStatus(a.id, e.target.value)}
                      className={`rounded-full border-0 px-2.5 py-1 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/30 ${
                        STATUS_TONE[a.status] === "success"
                          ? "bg-success-bg text-success"
                          : STATUS_TONE[a.status] === "warning"
                            ? "bg-warning-bg text-warning"
                            : "bg-surface-muted text-text-muted"
                      }`}
                    >
                      {Object.entries(APPOINTMENT_STATUS_LABEL)
                        .filter(([value]) => value !== "canceled")
                        .map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                    </select>
                  )}
                </td>
                <td className="px-4 py-3">
                  {a.status !== "canceled" && (
                    <button onClick={() => cancel(a.id)} className="text-xs text-danger font-medium hover:underline">
                      Cancelar
                    </button>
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
