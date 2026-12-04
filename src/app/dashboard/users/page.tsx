"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { StaffUser } from "@/lib/types";
import { Card, PageHeader, Badge } from "@/components/card";
import { Modal } from "@/components/modal";
import { ROLE_LABEL } from "@/lib/labels";
import { UserCog } from "lucide-react";

const EMPTY_CREATE_FORM = {
  ci: "",
  names: "",
  paternalSurname: "",
  maternalSurname: "",
  username: "",
  password: "",
  role: "front_desk" as StaffUser["role"],
};

const EMPTY_EDIT_FORM = {
  names: "",
  paternalSurname: "",
  maternalSurname: "",
  email: "",
  phone: "",
  role: "front_desk" as StaffUser["role"],
};

export default function UsersPage() {
  const [users, setUsers] = useState<StaffUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_CREATE_FORM);

  const [editing, setEditing] = useState<StaffUser | null>(null);
  const [editForm, setEditForm] = useState(EMPTY_EDIT_FORM);

  function load() {
    setLoading(true);
    api.get<StaffUser[]>("/users").then(setUsers).finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.post("/users", form);
      setForm(EMPTY_CREATE_FORM);
      setShowForm(false);
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  function openEdit(u: StaffUser) {
    setEditForm({
      names: u.names,
      paternalSurname: u.paternal_surname,
      maternalSurname: u.maternal_surname,
      email: u.email ?? "",
      phone: u.phone ?? "",
      role: u.role,
    });
    setEditing(u);
  }

  async function handleEditSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setError(null);
    try {
      await api.put(`/users/${editing.id}`, editForm);
      setEditing(null);
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function handleDeactivate(u: StaffUser) {
    if (!window.confirm(`¿Desactivar a ${u.names} ${u.paternal_surname}? Ya no podrá iniciar sesión.`)) return;
    setError(null);
    try {
      await api.delete(`/users/${u.id}`);
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function handleReactivate(u: StaffUser) {
    setError(null);
    try {
      await api.post(`/users/${u.id}/reactivate`);
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div>
      <div className="flex items-start justify-between">
        <PageHeader title="Usuarios" subtitle="Cuentas del personal (admin, doctor, recepción)." />
        <button
          onClick={() => setShowForm(true)}
          className="rounded-lg bg-primary text-primary-foreground text-sm font-medium px-4 py-2 hover:bg-primary-dark transition-colors"
        >
          Nuevo usuario
        </button>
      </div>

      {error && <p className="mb-4 text-sm text-danger">{error}</p>}

      <Card className="p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-surface-muted text-text-muted text-left">
            <tr>
              <th className="px-4 py-3">Nombre</th>
              <th className="px-4 py-3">CI</th>
              <th className="px-4 py-3">Usuario</th>
              <th className="px-4 py-3">Rol</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td className="px-4 py-3 text-text-muted" colSpan={6}>Cargando...</td>
              </tr>
            )}
            {!loading && users.length === 0 && (
              <tr>
                <td className="px-4 py-10 text-center text-text-muted" colSpan={6}>
                  <div className="flex flex-col items-center gap-2">
                    <UserCog size={28} className="text-text-soft" />
                    <span>No hay usuarios de staff registrados.</span>
                  </div>
                </td>
              </tr>
            )}
            {users.map((u) => (
              <tr key={u.id} className="border-t border-border hover:bg-surface-muted/50 transition-colors">
                <td className="px-4 py-3 font-medium">
                  {u.names} {u.paternal_surname} {u.maternal_surname}
                </td>
                <td className="px-4 py-3 text-text-muted">{u.ci}</td>
                <td className="px-4 py-3 text-text-muted">{u.username}</td>
                <td className="px-4 py-3">
                  <Badge tone="neutral">{ROLE_LABEL[u.role] ?? u.role}</Badge>
                </td>
                <td className="px-4 py-3">
                  <Badge tone={u.status === 1 ? "success" : "danger"}>{u.status === 1 ? "Activo" : "Inactivo"}</Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(u)} className="rounded-lg border border-border text-xs font-medium px-2.5 py-1.5">
                      Editar
                    </button>
                    {u.status === 1 ? (
                      <button onClick={() => handleDeactivate(u)} className="text-xs text-danger font-medium hover:underline">
                        Desactivar
                      </button>
                    ) : (
                      <button onClick={() => handleReactivate(u)} className="text-xs text-success font-medium hover:underline">
                        Reactivar
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {showForm && (
        <Modal title="Nuevo usuario" subtitle="Crea una cuenta de staff con acceso al sistema." onClose={() => setShowForm(false)}>
          <form onSubmit={handleCreate} className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-text-muted">CI</label>
                <input className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                  value={form.ci} onChange={(e) => setForm({ ...form, ci: e.target.value })} required />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-text-muted">Rol</label>
                <select className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                  value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as StaffUser["role"] })}>
                  <option value="front_desk">Recepción</option>
                  <option value="doctor">Doctor/a</option>
                  <option value="admin">Administrador/a</option>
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
                <label className="text-xs font-medium text-text-muted">Usuario</label>
                <input className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                  value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-text-muted">Contraseña</label>
                <input type="password" className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                  value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
              </div>
            </div>
            <button type="submit" className="mt-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium px-4 py-2 hover:bg-primary-dark transition-colors">
              Crear usuario
            </button>
          </form>
        </Modal>
      )}

      {editing && (
        <Modal title="Editar usuario" subtitle={editing.username} onClose={() => setEditing(null)}>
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
                <label className="text-xs font-medium text-text-muted">Email</label>
                <input type="email" className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                  value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-text-muted">Teléfono</label>
                <input className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                  value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} />
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-text-muted">Rol</label>
              <select className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                value={editForm.role} onChange={(e) => setEditForm({ ...editForm, role: e.target.value as StaffUser["role"] })}>
                <option value="front_desk">Recepción</option>
                <option value="doctor">Doctor/a</option>
                <option value="admin">Administrador/a</option>
              </select>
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
