"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { PharmacyProduct } from "@/lib/types";
import { Card, PageHeader, Badge } from "@/components/card";
import { Modal } from "@/components/modal";

const UNIT_OPTIONS = [
  { value: "tableta", label: "Tableta" },
  { value: "capsula", label: "Cápsula" },
  { value: "ml", label: "Mililitro (ml)" },
  { value: "frasco", label: "Frasco" },
  { value: "ampolla", label: "Ampolla" },
  { value: "caja", label: "Caja" },
  { value: "unidad", label: "Unidad" },
];

const EMPTY_PRODUCT = { name: "", lab: "", unitMeasure: "tableta", minimumStock: 10, price: 0 };

export default function PharmacyPage() {
  const [products, setProducts] = useState<PharmacyProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [newProduct, setNewProduct] = useState(EMPTY_PRODUCT);
  const [editing, setEditing] = useState<PharmacyProduct | null>(null);
  const [editForm, setEditForm] = useState(EMPTY_PRODUCT);
  const [movingId, setMovingId] = useState<string | null>(null);
  const [moveForm, setMoveForm] = useState({ quantity: 0, reason: "" });

  function load() {
    setLoading(true);
    api.get<PharmacyProduct[]>("/pharmacy/products").then(setProducts).finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.post("/pharmacy/products", newProduct);
      setNewProduct(EMPTY_PRODUCT);
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  function openEdit(p: PharmacyProduct) {
    setEditForm({ name: p.name, lab: p.lab ?? "", unitMeasure: p.unit_measure, minimumStock: p.minimum_stock, price: p.price });
    setEditing(p);
  }

  async function handleEditSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setError(null);
    try {
      await api.put(`/pharmacy/products/${editing.id}`, editForm);
      setEditing(null);
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  function openMove(productId: string) {
    setMoveForm({ quantity: 0, reason: "" });
    setMovingId(productId);
  }

  async function handleMove(direction: "in" | "out") {
    if (!movingId) return;
    setError(null);
    try {
      await api.post(`/pharmacy/products/${movingId}/stock-${direction}`, moveForm);
      setMovingId(null);
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div>
      <PageHeader title="Farmacia" subtitle="Inventario — registrado en PKG_PHARMACY (Oracle)." />

      {error && <p className="mb-4 text-sm text-danger">{error}</p>}

      <Card className="mb-6">
        <h2 className="text-sm font-semibold text-text mb-3">Nuevo producto</h2>
        <form onSubmit={handleCreate} className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-text-muted">Nombre</label>
            <input className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
              value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} required />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-text-muted">Laboratorio</label>
            <input className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
              value={newProduct.lab} onChange={(e) => setNewProduct({ ...newProduct, lab: e.target.value })} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-text-muted">Unidad de medida</label>
            <select className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
              value={newProduct.unitMeasure} onChange={(e) => setNewProduct({ ...newProduct, unitMeasure: e.target.value })} required>
              {UNIT_OPTIONS.map((u) => <option key={u.value} value={u.value}>{u.label}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-text-muted">Stock mínimo</label>
            <input type="number" className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
              value={newProduct.minimumStock} onChange={(e) => setNewProduct({ ...newProduct, minimumStock: Number(e.target.value) })} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-text-muted">Precio (BOB)</label>
            <input type="number" step="0.01" className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
              value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: Number(e.target.value) })} />
          </div>
          <button type="submit" className="col-span-2 md:col-span-1 self-end rounded-lg bg-primary text-primary-foreground text-sm font-medium px-4 py-2 hover:bg-primary-dark transition-colors">
            Registrar
          </button>
        </form>
      </Card>

      <Card className="p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-surface-muted text-text-muted text-left">
            <tr>
              <th className="px-4 py-3">Producto</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Precio</th>
              <th className="px-4 py-3">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td className="px-4 py-3 text-text-muted" colSpan={4}>Cargando...</td></tr>}
            {!loading && products.map((p) => {
              const low = p.current_stock <= p.minimum_stock;
              return (
                <tr key={p.id} className="border-t border-border align-top hover:bg-surface-muted/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-medium">{p.name}</div>
                    <div className="text-xs text-text-muted">{p.lab} · {p.unit_measure}</div>
                  </td>
                  <td className="px-4 py-3">
                    {p.current_stock}{" "}
                    {low ? <Badge tone="danger">Stock bajo (mín. {p.minimum_stock})</Badge> : <Badge tone="success">Normal</Badge>}
                  </td>
                  <td className="px-4 py-3">{p.price} BOB</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(p)} className="rounded-lg border border-border text-xs font-medium px-2.5 py-1.5">
                        Editar
                      </button>
                      <button onClick={() => openMove(p.id)} className="rounded-lg border border-border text-xs font-medium px-2.5 py-1.5">
                        Mover stock
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>

      {editing && (
        <Modal title="Editar producto" subtitle={editing.name} onClose={() => setEditing(null)}>
          <form onSubmit={handleEditSubmit} className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-text-muted">Nombre</label>
              <input className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} required />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-text-muted">Laboratorio</label>
              <input className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                value={editForm.lab} onChange={(e) => setEditForm({ ...editForm, lab: e.target.value })} />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-text-muted">Unidad de medida</label>
              <select className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                value={editForm.unitMeasure} onChange={(e) => setEditForm({ ...editForm, unitMeasure: e.target.value })} required>
                {UNIT_OPTIONS.map((u) => <option key={u.value} value={u.value}>{u.label}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-text-muted">Stock mínimo</label>
                <input type="number" className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                  value={editForm.minimumStock} onChange={(e) => setEditForm({ ...editForm, minimumStock: Number(e.target.value) })} />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-text-muted">Precio (BOB)</label>
                <input type="number" step="0.01" className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                  value={editForm.price} onChange={(e) => setEditForm({ ...editForm, price: Number(e.target.value) })} />
              </div>
            </div>
            <button type="submit" className="mt-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium px-4 py-2 hover:bg-primary-dark transition-colors">
              Guardar cambios
            </button>
          </form>
        </Modal>
      )}

      {movingId && (
        <Modal title="Mover stock" onClose={() => setMovingId(null)}>
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-text-muted">Cantidad</label>
              <input type="number" className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                value={moveForm.quantity || ""} onChange={(e) => setMoveForm({ ...moveForm, quantity: Number(e.target.value) })} />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-text-muted">Motivo</label>
              <input className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                value={moveForm.reason} onChange={(e) => setMoveForm({ ...moveForm, reason: e.target.value })} />
            </div>
            <div className="flex gap-2 mt-2">
              <button onClick={() => handleMove("in")} className="flex-1 rounded-lg bg-success-bg text-success text-sm font-medium px-4 py-2">
                + Entrada
              </button>
              <button onClick={() => handleMove("out")} className="flex-1 rounded-lg bg-danger-bg text-danger text-sm font-medium px-4 py-2">
                − Salida
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
