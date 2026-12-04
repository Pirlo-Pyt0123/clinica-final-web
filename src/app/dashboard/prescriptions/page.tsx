"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Patient, PharmacyProduct, Prescription } from "@/lib/types";
import { Card, PageHeader, Badge } from "@/components/card";

export default function PrescriptionsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [products, setProducts] = useState<PharmacyProduct[]>([]);
  const [treatmentRecordId, setTreatmentRecordId] = useState("");
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [item, setItem] = useState({ productId: "", quantity: 1, instructions: "" });

  useEffect(() => {
    api.get<Patient[]>("/patients").then(setPatients);
    api.get<PharmacyProduct[]>("/pharmacy/products").then(setProducts);
  }, []);

  function load(trId: string) {
    setTreatmentRecordId(trId);
    if (!trId) return setPrescriptions([]);
    api.get<Prescription[]>(`/treatment-records/${trId}/prescriptions`).then(setPrescriptions);
  }

  async function handleIssue(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.post("/prescriptions", { treatmentRecordId, items: [item] });
      setItem({ productId: "", quantity: 1, instructions: "" });
      load(treatmentRecordId);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function handleVoid(id: string) {
    try {
      await api.post(`/prescriptions/${id}/void`);
      load(treatmentRecordId);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div>
      <PageHeader title="Recetas" subtitle="Emitir una receta descuenta el stock de farmacia automáticamente (PKG_BILLING → PKG_PHARMACY)." />

      <Card className="mb-6">
        <label className="block text-sm font-medium text-text mb-1">Paciente</label>
        <select className="w-full max-w-sm rounded-lg border border-border px-3 py-2 text-sm"
          value={treatmentRecordId} onChange={(e) => load(e.target.value)}>
          <option value="">Seleccioná un paciente...</option>
          {patients.map((p) => (
            <option key={p.patient_id} value={p.treatment_record_id}>
              {p.names} {p.paternal_surname}
            </option>
          ))}
        </select>
      </Card>

      {treatmentRecordId && (
        <>
          {error && <p className="mb-4 text-sm text-danger">{error}</p>}

          <Card className="mb-6">
            <h2 className="text-sm font-semibold text-text mb-3">Nueva receta</h2>
            <form onSubmit={handleIssue} className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <select className="rounded-lg border border-border px-3 py-2 text-sm col-span-2" required
                value={item.productId} onChange={(e) => setItem({ ...item, productId: e.target.value })}>
                <option value="">Producto...</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} (stock: {p.current_stock})</option>
                ))}
              </select>
              <input type="number" min={1} placeholder="cantidad" className="rounded-lg border border-border px-3 py-2 text-sm" required
                value={item.quantity} onChange={(e) => setItem({ ...item, quantity: Number(e.target.value) })} />
              <input placeholder="indicaciones" className="rounded-lg border border-border px-3 py-2 text-sm"
                value={item.instructions} onChange={(e) => setItem({ ...item, instructions: e.target.value })} required />
              <button type="submit" className="col-span-2 md:col-span-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium px-4 py-2 hover:bg-primary-dark transition-colors">
                Emitir receta
              </button>
            </form>
          </Card>

          <Card className="p-0 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-surface-muted text-text-muted text-left">
                <tr>
                  <th className="px-4 py-3">Producto</th>
                  <th className="px-4 py-3">Cant.</th>
                  <th className="px-4 py-3">Indicaciones</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {prescriptions.map((p) => (
                  <tr key={p.id} className="border-t border-border">
                    <td className="px-4 py-3">{p.product_name}</td>
                    <td className="px-4 py-3">{p.quantity}</td>
                    <td className="px-4 py-3">{p.instructions}</td>
                    <td className="px-4 py-3">
                      <Badge tone={p.status === "ISSUED" ? "success" : "danger"}>{p.status}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      {p.status === "ISSUED" && (
                        <button onClick={() => handleVoid(p.id)} className="text-xs text-danger font-medium">Anular</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </>
      )}
    </div>
  );
}
