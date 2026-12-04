"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { Appointment, Patient, PharmacyProduct } from "@/lib/types";
import { APPOINTMENT_STATUS, errorText, formatDate, formatTime } from "@/lib/format";
import { Badge, Card, CardTitle, EmptyRow, Message, PageHeader, Table } from "@/components/card";

type LowStock = Pick<PharmacyProduct, "id" | "name" | "current_stock" | "minimum_stock">;
interface Summary {
  patients: Patient[];
  upcoming: Appointment[];
  lowStock: LowStock[];
}

const ACTIVE = ["pending", "process", "confirmed"];
const linkClass = "text-[15px] font-semibold text-primary hover:underline";

export default function DashboardHome() {
  const [data, setData] = useState<Summary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api.get<Patient[]>("/patients"),
      api.get<Appointment[]>("/appointments"),
      api.get<LowStock[]>("/pharmacy/products/low-stock"),
    ])
      .then(([patients, appointments, lowStock]) => {
        const now = Date.now();
        const upcoming = appointments
          .filter((a) => ACTIVE.includes(a.status) && new Date(a.end_time).getTime() >= now)
          .sort((a, b) => a.start_time.localeCompare(b.start_time));
        setData({ patients, upcoming, lowStock });
      })
      .catch((err) => setError(errorText(err, "No se pudo cargar el resumen. Revisa la conexión con el servidor.")));
  }, []);

  const figures = [
    { label: "Pacientes registrados", value: data?.patients.length, href: "/dashboard/patients" },
    { label: "Citas por atender", value: data?.upcoming.length, href: "/dashboard/appointments" },
    { label: "Productos con stock bajo", value: data?.lowStock.length, href: "/dashboard/pharmacy" },
  ];

  return (
    <div>
      <PageHeader title="Inicio" subtitle="Las próximas citas y lo que falta reponer en farmacia." />
      <Message tone="error">{error}</Message>

      <Card className="mb-6 grid divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {figures.map((f) => (
          <Link key={f.label} href={f.href} className="group flex items-baseline justify-between gap-3 p-5 sm:block">
            <span className="block text-[15px] text-text-muted group-hover:text-primary">{f.label}</span>
            <span className="block text-3xl font-semibold tabular-nums sm:mt-1">{f.value ?? "–"}</span>
          </Link>
        ))}
      </Card>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Card>
          <div className="flex items-center justify-between gap-4 p-5">
            <CardTitle>Próximas citas</CardTitle>
            <Link href="/dashboard/appointments" className={linkClass}>Agendar cita</Link>
          </div>
          <Table head={["Fecha", "Paciente", "Doctor", "Estado"]}>
            {!data && !error && <EmptyRow colSpan={4}>Cargando citas…</EmptyRow>}
            {data?.upcoming.length === 0 && <EmptyRow colSpan={4}>No hay citas por atender.</EmptyRow>}
            {data?.upcoming.slice(0, 6).map((a) => (
              <tr key={a.id}>
                <td className="whitespace-nowrap tabular-nums">
                  <span className="font-medium">{formatTime(a.start_time)}</span>{" "}
                  <span className="text-text-muted">{formatDate(a.start_time)}</span>
                </td>
                <td className="font-medium">{a.patient_names} {a.patient_surname}</td>
                <td>{a.doctor_names} {a.doctor_surname}</td>
                <td><Badge tone={APPOINTMENT_STATUS[a.status]?.tone}>{APPOINTMENT_STATUS[a.status]?.label ?? a.status}</Badge></td>
              </tr>
            ))}
          </Table>
        </Card>

        <Card>
          <div className="flex items-center justify-between gap-4 p-5">
            <CardTitle>Stock bajo</CardTitle>
            <Link href="/dashboard/pharmacy" className={linkClass}>Ver farmacia</Link>
          </div>
          <ul className="divide-y divide-border border-t border-border">
            {data?.lowStock.length === 0 && <li className="px-5 py-6 text-center text-[15px] text-text-muted">Todo está sobre el mínimo.</li>}
            {data?.lowStock.slice(0, 6).map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-4 px-5 py-3.5 text-[15px]">
                <span className="font-medium">{p.name}</span>
                <span className="whitespace-nowrap tabular-nums text-danger">{p.current_stock} de {p.minimum_stock}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
