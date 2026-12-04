"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { Patient } from "@/lib/types";
import { errorText, fullName } from "@/lib/format";
import { Card, EmptyRow, Field, Message, PageHeader, Table, inputClass } from "@/components/card";

const LINKS = [
  { label: "Odontograma", path: "odontogram" },
  { label: "Recetas", path: "prescriptions" },
  { label: "Certificados", path: "certificates" },
];

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<Patient[]>("/patients")
      .then(setPatients)
      .catch((err) => setError(errorText(err, "No se pudo cargar la lista de pacientes.")))
      .finally(() => setLoading(false));
  }, []);

  const visible = patients.filter((p) => fullName(p).toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <div>
      <PageHeader title="Pacientes" subtitle="Abre el odontograma, las recetas o los certificados de cada paciente." />
      <Message tone="error">{error}</Message>

      <Field label="Buscar por nombre o apellido" className="mb-6 max-w-md">
        <input type="search" className={inputClass} value={search} onChange={(e) => setSearch(e.target.value)} />
      </Field>

      <Card>
        <Table head={["Paciente", "Expediente"]}>
          {loading && <EmptyRow colSpan={2}>Cargando pacientes…</EmptyRow>}
          {!loading && !error && visible.length === 0 && (
            <EmptyRow colSpan={2}>{search ? "Ningún paciente coincide con la búsqueda." : "No hay pacientes registrados."}</EmptyRow>
          )}
          {visible.map((p) => (
            <tr key={p.patient_id}>
              <td className="font-medium">{fullName(p)}</td>
              <td>
                <div className="-mx-3 flex flex-wrap">
                  {LINKS.map((l) => (
                    <Link
                      key={l.path}
                      href={`/dashboard/${l.path}?patient=${p.patient_id}`}
                      className="flex h-9 items-center rounded-lg px-3 text-sm font-semibold text-primary transition-colors hover:bg-primary-light"
                    >
                      {l.label}
                    </Link>
                  ))}
                </div>
              </td>
            </tr>
          ))}
        </Table>
      </Card>
    </div>
  );
}
