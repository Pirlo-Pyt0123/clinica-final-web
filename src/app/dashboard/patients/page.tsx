"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Patient } from "@/lib/types";
import { Card, PageHeader } from "@/components/card";

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<Patient[]>("/patients").then(setPatients).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageHeader
        title="Pacientes"
        subtitle="El treatment_record_id de cada paciente es el que usás para emitir recetas y certificados."
      />
      <Card className="p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-surface-muted text-text-muted text-left">
            <tr>
              <th className="px-4 py-3">Paciente</th>
              <th className="px-4 py-3">Treatment Record ID</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td className="px-4 py-3 text-text-muted" colSpan={2}>Cargando...</td></tr>
            )}
            {!loading && patients.length === 0 && (
              <tr><td className="px-4 py-3 text-text-muted" colSpan={2}>No hay pacientes registrados.</td></tr>
            )}
            {patients.map((p) => (
              <tr key={p.patient_id} className="border-t border-border">
                <td className="px-4 py-3">
                  {p.names} {p.paternal_surname} {p.maternal_surname}
                </td>
                <td className="px-4 py-3 font-mono text-xs text-text-muted">
                  {p.treatment_record_id}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
