"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { PharmacyProduct } from "@/lib/types";
import { Card, PageHeader, Badge } from "@/components/card";

export default function PharmacyPage() {
  const [products, setProducts] = useState<PharmacyProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [newProduct, setNewProduct] = useState({ name: "", lab: "", unitMeasure: "unit", minimumStock: 10, price: 0 });
  const [move, setMove] = useState<Record<string, { quantity: number; reason: string }>>({});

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
      setNewProduct({ name: "", lab: "", unitMeasure: "unit", minimumStock: 10, price: 0 });
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function handleMove(productId: string, direction: "in" | "out") {
    setError(null);
    const data = move[productId] || { quantity: 0, reason: "" };
    try {
      await api.post(`/pharmacy/products/${productId}/stock-${direction}`, data);
      setMove((m) => ({ ...m, [productId]: { quantity: 0, reason: "" } }));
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
          <input className="rounded-lg border border-border px-3 py-2 text-sm" placeholder="Nombre"
            value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} required />
          <input className="rounded-lg border border-border px-3 py-2 text-sm" placeholder="Laboratorio"
            value={newProduct.lab} onChange={(e) => setNewProduct({ ...newProduct, lab: e.target.value })} />
          <input className="rounded-lg border border-border px-3 py-2 text-sm" placeholder="Unidad (tableta, ml...)"
            value={newProduct.unitMeasure} onChange={(e) => setNewProduct({ ...newProduct, unitMeasure: e.target.value })} required />
          <input type="number" className="rounded-lg border border-border px-3 py-2 text-sm" placeholder="Stock mínimo"
            value={newProduct.minimumStock} onChange={(e) => setNewProduct({ ...newProduct, minimumStock: Number(e.target.value) })} />
          <input type="number" step="0.01" className="rounded-lg border border-border px-3 py-2 text-sm" placeholder="Precio"
            value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: Number(e.target.value) })} />
          <button type="submit" className="col-span-2 md:col-span-1 rounded-lg bg-primary text-primary-foreground text-sm font-medium px-4 py-2 hover:bg-primary-dark transition-colors">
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
              <th className="px-4 py-3">Mover stock</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td className="px-4 py-3 text-text-muted" colSpan={4}>Cargando...</td></tr>}
            {!loading && products.map((p) => {
              const low = p.current_stock <= p.minimum_stock;
              const m = move[p.id] || { quantity: 0, reason: "" };
              return (
                <tr key={p.id} className="border-t border-border align-top">
                  <td className="px-4 py-3">
                    <div className="font-medium">{p.name}</div>
                    <div className="text-xs text-text-muted">{p.lab} · {p.unit_measure}</div>
                  </td>
                  <td className="px-4 py-3">
                    {p.current_stock}{" "}
                    {low ? <Badge tone="danger">bajo (mín. {p.minimum_stock})</Badge> : <Badge tone="success">ok</Badge>}
                  </td>
                  <td className="px-4 py-3">{p.price} BOB</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2 items-center">
                      <input type="number" placeholder="cant." className="w-20 rounded-lg border border-border px-2 py-1.5 text-xs"
                        value={m.quantity || ""} onChange={(e) => setMove((x) => ({ ...x, [p.id]: { ...m, quantity: Number(e.target.value) } }))} />
                      <input placeholder="motivo" className="w-32 rounded-lg border border-border px-2 py-1.5 text-xs"
                        value={m.reason} onChange={(e) => setMove((x) => ({ ...x, [p.id]: { ...m, reason: e.target.value } }))} />
                      <button onClick={() => handleMove(p.id, "in")} className="rounded-lg bg-success-bg text-success text-xs font-medium px-2.5 py-1.5">
                        + Entrada
                      </button>
                      <button onClick={() => handleMove(p.id, "out")} className="rounded-lg bg-danger-bg text-danger text-xs font-medium px-2.5 py-1.5">
                        − Salida
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
