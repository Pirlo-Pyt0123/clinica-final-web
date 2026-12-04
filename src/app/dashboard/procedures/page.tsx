"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Procedure } from "@/lib/types";
import { Card, PageHeader, Badge } from "@/components/card";
import { Modal } from "@/components/modal";
import { BILLING_TYPE_LABEL } from "@/lib/labels";
import { ClipboardList } from "lucide-react";

const BILLING_TYPE_OPTIONS: Procedure["billing_type"][] = ["UNIT", "SESSION", "PIECE", "TREATMENT"];

const EMPTY_FORM = { categoryName: "", name: "", description: "", price: 0, billingType: "UNIT" as Procedure["billing_type"] };

export default function ProceduresPage() {
  const [procedures, setProcedures] = useState<Procedure[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const [editing, setEditing] = useState<Procedure | null>(null);
  const [editForm, setEditForm] = useState(EMPTY_FORM);

  function load() {
    setLoading(true);
    api.get<Procedure[]>("/billing/procedures").then(setProcedures).finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.post("/billing/procedures", form);
      setForm(EMPTY_FORM);
      setShowForm(false);
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  function openEdit(p: Procedure) {
    setEditForm({ categoryName: p.category, name: p.name, description: p.description ?? "", price: p.price, billingType: p.billing_type });
    setEditing(p);
  }

  async function handleEditSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setError(null);
    try {
      await api.put(`/billing/procedures/${editing.id}`, editForm);
      setEditing(null);
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function handleDeactivate(p: Procedure) {
    if (!window.confirm(`¿Desactivar "${p.name}"? Ya no se podrá cobrar a pacientes.`)) return;
    setError(null);
    try {
      await api.delete(`/billing/procedures/${p.id}`);
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function handleReactivate(p: Procedure) {
    setError(null);
    try {
      await api.post(`/billing/procedures/${p.id}/reactivate`);
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div>
      <div className="flex items-start justify-between">
        <PageHeader title="Procedimientos" subtitle="Catálogo de tratamientos y precios — lo que se cobra en Facturación." />
        <button
          onClick={() => setShowForm(true)}
          className="rounded-lg bg-primary text-primary-foreground text-sm font-medium px-4 py-2 hover:bg-primary-dark transition-colors"
        >
          Nuevo procedimiento
        </button>
      </div>

      {error && <p className="mb-4 text-sm text-danger">{error}</p>}

      <Card className="p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-surface-muted text-text-muted text-left">
            <tr>
              <th className="px-4 py-3">Procedimiento</th>
              <th className="px-4 py-3">Categoría</th>
              <th className="px-4 py-3">Precio</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td className="px-4 py-3 text-text-muted" colSpan={5}>Cargando...</td>
              </tr>
            )}
            {!loading && procedures.length === 0 && (
              <tr>
                <td className="px-4 py-10 text-center text-text-muted" colSpan={5}>
                  <div className="flex flex-col items-center gap-2">
                    <ClipboardList size={28} className="text-text-soft" />
                    <span>No hay procedimientos registrados.</span>
                  </div>
                </td>
              </tr>
            )}
            {procedures.map((p) => (
              <tr key={p.id} className="border-t border-border align-top hover:bg-surface-muted/50 transition-colors">
                <td className="px-4 py-3">
                  <div className="font-medium">{p.name}</div>
                  <div className="text-xs text-text-muted">{BILLING_TYPE_LABEL[p.billing_type]}</div>
                </td>
                <td className="px-4 py-3 text-text-muted">{p.category}</td>
                <td className="px-4 py-3">{p.price.toFixed(2)} BOB</td>
                <td className="px-4 py-3">
                  <Badge tone={p.status === 1 ? "success" : "danger"}>{p.status === 1 ? "Activo" : "Inactivo"}</Badge>
                </td>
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
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {showForm && (
        <Modal title="Nuevo procedimiento" subtitle="Precio base del catálogo que luego se cobra en Facturación." onClose={() => setShowForm(false)}>
          <form onSubmit={handleCreate} className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-text-muted">Categoría</label>
              <input className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                value={form.categoryName} onChange={(e) => setForm({ ...form, categoryName: e.target.value })} placeholder="Ej. Odontología general" required />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-text-muted">Nombre</label>
              <input className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-text-muted">Descripción</label>
              <input className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-text-muted">Precio (BOB)</label>
                <input type="number" step="0.01" className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                  value={form.price || ""} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} required />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-text-muted">Se cobra...</label>
                <select className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                  value={form.billingType} onChange={(e) => setForm({ ...form, billingType: e.target.value as Procedure["billing_type"] })}>
                  {BILLING_TYPE_OPTIONS.map((t) => <option key={t} value={t}>{BILLING_TYPE_LABEL[t]}</option>)}
                </select>
              </div>
            </div>
            <button type="submit" className="mt-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium px-4 py-2 hover:bg-primary-dark transition-colors">
              Crear procedimiento
            </button>
          </form>
        </Modal>
      )}

      {editing && (
        <Modal title="Editar procedimiento" subtitle={editing.name} onClose={() => setEditing(null)}>
          <form onSubmit={handleEditSubmit} className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-text-muted">Categoría</label>
              <input className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                value={editForm.categoryName} onChange={(e) => setEditForm({ ...editForm, categoryName: e.target.value })} required />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-text-muted">Nombre</label>
              <input className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} required />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-text-muted">Descripción</label>
              <input className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-text-muted">Precio (BOB)</label>
                <input type="number" step="0.01" className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                  value={editForm.price || ""} onChange={(e) => setEditForm({ ...editForm, price: Number(e.target.value) })} required />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-text-muted">Se cobra...</label>
                <select className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                  value={editForm.billingType} onChange={(e) => setEditForm({ ...editForm, billingType: e.target.value as Procedure["billing_type"] })}>
                  {BILLING_TYPE_OPTIONS.map((t) => <option key={t} value={t}>{BILLING_TYPE_LABEL[t]}</option>)}
                </select>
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
