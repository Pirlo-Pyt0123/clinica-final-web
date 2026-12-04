"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { PharmacyProduct } from "@/lib/types";
import { errorText, formatMoney } from "@/lib/format";
import { Badge, Button, Card, CardTitle, EmptyRow, Field, Message, PageHeader, RowButton, Table, inputClass } from "@/components/card";
import Dialog from "@/components/dialog";

const EMPTY = { name: "", lab: "", unitMeasure: "", minimumStock: "10", price: "" };

export default function PharmacyPage() {
  const [products, setProducts] = useState<PharmacyProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [move, setMove] = useState<{ product: PharmacyProduct; direction: "in" | "out" } | null>(null);
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");

  function load() {
    api
      .get<PharmacyProduct[]>("/pharmacy/products")
      .then(setProducts)
      .catch((err) => setError(errorText(err, "No se pudo cargar el inventario.")))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  const set = (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [key]: e.target.value });

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      await api.post("/pharmacy/products", { ...form, minimumStock: Number(form.minimumStock), price: Number(form.price) });
      setSuccess(`${form.name} se agregó al inventario.`);
      setForm(EMPTY);
      load();
    } catch (err) {
      setError(errorText(err, "No se pudo registrar el producto."));
    }
  }

  function openMove(product: PharmacyProduct, direction: "in" | "out") {
    setQuantity("");
    setReason("");
    setMove({ product, direction });
  }

  async function handleMove(e: React.FormEvent) {
    e.preventDefault();
    if (!move) return;
    setError(null);
    setSuccess(null);
    try {
      await api.post(`/pharmacy/products/${move.product.id}/stock-${move.direction}`, { quantity: Number(quantity), reason });
      setSuccess(`${move.direction === "in" ? "Entrada" : "Salida"} registrada: ${quantity} de ${move.product.name}.`);
      load();
    } catch (err) {
      setError(errorText(err, "No se pudo registrar el movimiento. Revisa que haya stock suficiente."));
    }
    setMove(null);
  }

  return (
    <div>
      <PageHeader title="Farmacia" subtitle="Inventario de productos. Las recetas descuentan el stock al emitirse." />
      <Message tone="error">{error}</Message>
      <Message tone="success">{success}</Message>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Card>
          <div className="p-5"><CardTitle>Inventario</CardTitle></div>
          <Table head={["Producto", "Stock", "Precio", "Acciones"]}>
            {loading && <EmptyRow colSpan={4}>Cargando productos…</EmptyRow>}
            {!loading && products.length === 0 && <EmptyRow colSpan={4}>No hay productos registrados.</EmptyRow>}
            {products.map((p) => (
              <tr key={p.id}>
                <td>
                  <span className="block font-medium">{p.name}</span>
                  <span className="text-sm text-text-muted">{[p.lab, p.unit_measure].filter(Boolean).join(", ")}</span>
                </td>
                <td className="whitespace-nowrap tabular-nums">
                  <span className="mr-2 font-medium">{p.current_stock}</span>
                  {p.current_stock <= p.minimum_stock && <Badge tone="danger">Bajo, mín. {p.minimum_stock}</Badge>}
                </td>
                <td className="whitespace-nowrap tabular-nums">{formatMoney(p.price)}</td>
                <td className="whitespace-nowrap text-right">
                  <RowButton onClick={() => openMove(p, "in")}>Entrada</RowButton>
                  <RowButton onClick={() => openMove(p, "out")} disabled={p.current_stock === 0} className="disabled:opacity-40">Salida</RowButton>
                </td>
              </tr>
            ))}
          </Table>
        </Card>

        <Card className="p-5">
          <CardTitle>Nuevo producto</CardTitle>
          <form onSubmit={handleCreate} className="mt-4 grid gap-4">
            <Field label="Nombre">
              <input className={inputClass} required value={form.name} onChange={set("name")} />
            </Field>
            <Field label="Laboratorio (opcional)">
              <input className={inputClass} value={form.lab} onChange={set("lab")} />
            </Field>
            <Field label="Unidad" hint="Por ejemplo: tableta, frasco, ml">
              <input className={inputClass} required value={form.unitMeasure} onChange={set("unitMeasure")} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Stock mínimo">
                <input type="number" min={0} className={inputClass} required value={form.minimumStock} onChange={set("minimumStock")} />
              </Field>
              <Field label="Precio (Bs)">
                <input type="number" min={0.01} step="0.01" className={inputClass} required value={form.price} onChange={set("price")} />
              </Field>
            </div>
            <Button type="submit">Registrar producto</Button>
          </form>
        </Card>
      </div>

      {move && (
        <Dialog
          title={move.direction === "in" ? "Entrada de stock" : "Salida de stock"}
          description={`${move.product.name}. Stock actual: ${move.product.current_stock}`}
          onClose={() => setMove(null)}
        >
          <form onSubmit={handleMove} className="grid gap-4">
            <Field label="Cantidad">
              <input type="number" min={1} max={move.direction === "out" ? move.product.current_stock : undefined} className={inputClass} required value={quantity} onChange={(e) => setQuantity(e.target.value)} />
            </Field>
            <Field label="Motivo">
              <input className={inputClass} required value={reason} onChange={(e) => setReason(e.target.value)} />
            </Field>
            <div className="mt-2 flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setMove(null)}>Cancelar</Button>
              <Button type="submit">Registrar {move.direction === "in" ? "entrada" : "salida"}</Button>
            </div>
          </form>
        </Dialog>
      )}
    </div>
  );
}
