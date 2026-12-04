"use client";

import { useEffect, useState } from "react";
import { api, getRole } from "@/lib/api";
import { Patient } from "@/lib/types";
import { Card, PageHeader, Badge } from "@/components/card";
import { Modal } from "@/components/modal";
import { Search, Users } from "lucide-react";

const EMPTY_FORM = {
  ci: "",
  names: "",
  paternalSurname: "",
  maternalSurname: "",
  birthDate: "",
  sex: "F" as "M" | "F",
  address: "",
  phone: "",
};

const EMPTY_EDIT_FORM = {
  names: "",
  paternalSurname: "",
  maternalSurname: "",
  birthDate: "",
  sex: "F" as "M" | "F",
  address: "",
  phone: "",
};

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [canRegister, setCanRegister] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const [editing, setEditing] = useState<Patient | null>(null);
  const [editForm, setEditForm] = useState(EMPTY_EDIT_FORM);
  const [search, setSearch] = useState("");

  const normalizedSearch = search.trim().toLowerCase();
  const visiblePatients = normalizedSearch
    ? patients.filter((p) =>
        `${p.names} ${p.paternal_surname} ${p.maternal_surname} ${p.ci ?? ""}`
          .toLowerCase()
          .includes(normalizedSearch),
      )
    : patients;

  function load() {
    setLoading(true);
    api.get<Patient[]>("/patients").then(setPatients).finally(() => setLoading(false));
  }

  useEffect(load, []);

  useEffect(() => {
    setCanRegister(getRole() !== "doctor");
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.post("/patients", form);
      setForm(EMPTY_FORM);
      setShowForm(false);
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  function openEdit(p: Patient) {
    setEditForm({
      names: p.names,
      paternalSurname: p.paternal_surname,
      maternalSurname: p.maternal_surname,
      birthDate: p.birth_date ?? "",
      sex: p.sex,
      address: p.address ?? "",
      phone: p.phone ?? "",
    });
    setEditing(p);
  }

  async function handleEditSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setError(null);
    try {
      await api.put(`/patients/${editing.patient_id}`, editForm);
      setEditing(null);
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function handleDeactivate(p: Patient) {
    if (!window.confirm(`¿Desactivar a ${p.names} ${p.paternal_surname}?`)) return;
    setError(null);
    try {
      await api.delete(`/patients/${p.patient_id}`);
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function handleReactivate(p: Patient) {
    setError(null);
    try {
      await api.post(`/patients/${p.patient_id}/reactivate`);
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div>
      <div className="flex items-start justify-between">
        <PageHeader title="Pacientes" subtitle="Pacientes registrados en la clínica." />
        {canRegister && (
          <button
            onClick={() => setShowForm(true)}
            className="rounded-lg bg-primary text-primary-foreground text-sm font-medium px-4 py-2 hover:bg-primary-dark transition-colors"
          >
            Nuevo paciente
          </button>
        )}
      </div>

      {error && <p className="mb-4 text-sm text-danger">{error}</p>}

      <div className="relative mb-4 max-w-sm">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
        <input
          className="w-full rounded-lg border border-border pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
          placeholder="Buscar por nombre o CI..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <Card className="p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-surface-muted text-text-muted text-left">
            <tr>
              <th className="px-4 py-3">Paciente</th>
              <th className="px-4 py-3">CI</th>
              <th className="px-4 py-3">Teléfono</th>
              <th className="px-4 py-3">Sexo</th>
              <th className="px-4 py-3">Estado</th>
              {canRegister && <th className="px-4 py-3">Acciones</th>}
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td className="px-4 py-3 text-text-muted" colSpan={6}>
                  Cargando...
                </td>
              </tr>
            )}
            {!loading && visiblePatients.length === 0 && (
              <tr>
                <td className="px-4 py-10 text-center text-text-muted" colSpan={6}>
                  <div className="flex flex-col items-center gap-2">
                    <Users size={28} className="text-text-soft" />
                    <span>{search ? "Ningún paciente coincide con la búsqueda." : "No hay pacientes registrados."}</span>
                  </div>
                </td>
              </tr>
            )}
            {visiblePatients.map((p) => (
              <tr key={p.patient_id} className="border-t border-border hover:bg-surface-muted/50 transition-colors">
                <td className="px-4 py-3 font-medium">
                  {p.names} {p.paternal_surname} {p.maternal_surname}
                </td>
                <td className="px-4 py-3 text-text-muted">{p.ci || "—"}</td>
                <td className="px-4 py-3 text-text-muted">{p.phone || "—"}</td>
                <td className="px-4 py-3">
                  <Badge tone="neutral">{p.sex === "M" ? "Masculino" : "Femenino"}</Badge>
                </td>
                <td className="px-4 py-3">
                  <Badge tone={p.status === 1 ? "success" : "danger"}>{p.status === 1 ? "Activo" : "Inactivo"}</Badge>
                </td>
                {canRegister && (
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(p)} className="rounded-lg border border-border text-xs font-medium px-2.5 py-1.5">
                        Editar
                      </button>
                      {p.status === 1 ? (
                        <button onClick={() => handleDeactivate(p)} className="text-xs text-danger font-medium hover:underline">
                          Desactivar
                        </button>
                      ) : (
                        <button onClick={() => handleReactivate(p)} className="text-xs text-success font-medium hover:underline">
                          Reactivar
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {showForm && (
        <Modal title="Nuevo paciente" subtitle="Crea el usuario, el expediente y el odontograma del paciente." onClose={() => setShowForm(false)}>
          <form onSubmit={handleCreate} className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-text-muted">CI</label>
                <input className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                  value={form.ci} onChange={(e) => setForm({ ...form, ci: e.target.value })} required />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-text-muted">Sexo</label>
                <select className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                  value={form.sex} onChange={(e) => setForm({ ...form, sex: e.target.value as "M" | "F" })}>
                  <option value="F">Femenino</option>
                  <option value="M">Masculino</option>
                </select>
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-text-muted">Nombres</label>
              <input className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                value={form.names} onChange={(e) => setForm({ ...form, names: e.target.value })} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-text-muted">Apellido paterno</label>
                <input className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                  value={form.paternalSurname} onChange={(e) => setForm({ ...form, paternalSurname: e.target.value })} required />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-text-muted">Apellido materno</label>
                <input className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                  value={form.maternalSurname} onChange={(e) => setForm({ ...form, maternalSurname: e.target.value })} required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-text-muted">Fecha de nacimiento</label>
                <input type="date" className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                  value={form.birthDate} onChange={(e) => setForm({ ...form, birthDate: e.target.value })} required />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-text-muted">Teléfono</label>
                <input className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                  value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-text-muted">Dirección</label>
              <input className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
            <button type="submit" className="mt-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium px-4 py-2 hover:bg-primary-dark transition-colors">
              Registrar paciente
            </button>
          </form>
        </Modal>
      )}

      {editing && (
        <Modal title="Editar paciente" subtitle={`${editing.names} ${editing.paternal_surname}`} onClose={() => setEditing(null)}>
          <form onSubmit={handleEditSubmit} className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-text-muted">Nombres</label>
              <input className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                value={editForm.names} onChange={(e) => setEditForm({ ...editForm, names: e.target.value })} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-text-muted">Apellido paterno</label>
                <input className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                  value={editForm.paternalSurname} onChange={(e) => setEditForm({ ...editForm, paternalSurname: e.target.value })} required />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-text-muted">Apellido materno</label>
                <input className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                  value={editForm.maternalSurname} onChange={(e) => setEditForm({ ...editForm, maternalSurname: e.target.value })} required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-text-muted">Fecha de nacimiento</label>
                <input type="date" className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                  value={editForm.birthDate} onChange={(e) => setEditForm({ ...editForm, birthDate: e.target.value })} required />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-text-muted">Sexo</label>
                <select className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                  value={editForm.sex} onChange={(e) => setEditForm({ ...editForm, sex: e.target.value as "M" | "F" })}>
                  <option value="F">Femenino</option>
                  <option value="M">Masculino</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-text-muted">Teléfono</label>
                <input className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                  value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-text-muted">Dirección</label>
                <input className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                  value={editForm.address} onChange={(e) => setEditForm({ ...editForm, address: e.target.value })} />
              </div>
            </div>
            <button type="submit" className="mt-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium px-4 py-2 hover:bg-primary-dark transition-colors">
              Guardar cambios
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}
