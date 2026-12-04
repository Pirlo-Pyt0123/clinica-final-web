"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { Patient, PharmacyProduct, Prescription } from "@/lib/types";
import { DOCUMENT_STATUS, errorText, formatDate } from "@/lib/format";
import { Badge, Button, Card, CardTitle, EmptyRow, Field, Message, PageHeader, RowButton, Table, inputClass } from "@/components/card";
import Dialog from "@/components/dialog";
import PatientPicker from "@/components/patient-picker";

const EMPTY = { productId: "", quantity: "1", instructions: "" };

function Prescriptions() {
  const initialPatient = useSearchParams().get("patient") ?? "";
  const [patients, setPatients] = useState<Patient[]>([]);
  const [products, setProducts] = useState<PharmacyProduct[]>([]);
  const [patientId, setPatientId] = useState(initialPatient);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [item, setItem] = useState(EMPTY);
  const [voiding, setVoiding] = useState<Prescription | null>(null);

  const recordId = patients.find((p) => p.patient_id === patientId)?.treatment_record_id ?? "";
  const product = products.find((p) => p.id === item.productId);

  const loadProducts = () => api.get<PharmacyProduct[]>("/pharmacy/products").then(setProducts);
  const loadPrescriptions = (id: string) => api.get<Prescription[]>(`/treatment-records/${id}/prescriptions`).then(setPrescriptions);

  useEffect(() => {
    Promise.all([api.get<Patient[]>("/patients").then(setPatients), loadProducts()]).catch((err) =>
      setError(errorText(err, "No se pudieron cargar los datos.")),
    );
  }, []);

  useEffect(() => {
    if (!recordId) return;
    loadPrescriptions(recordId).catch((err) => setError(errorText(err, "No se pudieron cargar las recetas.")));
  }, [recordId]);

  function selectPatient(id: string) {
    setPrescriptions([]);
    setError(null);
    setSuccess(null);
    setPatientId(id);
  }

  async function run(action: () => Promise<unknown>, done: string, failed: string) {
    setError(null);
    setSuccess(null);
    try {
      await action();
      setSuccess(done);
      await Promise.all([loadPrescriptions(recordId), loadProducts()]);
    } catch (err) {
      setError(errorText(err, failed));
    }
  }

  function handleIssue(e: React.FormEvent) {
    e.preventDefault();
    run(
      async () => {
        await api.post("/prescriptions", { treatmentRecordId: recordId, items: [{ ...item, quantity: Number(item.quantity) }] });
        setItem(EMPTY);
      },
      "Receta emitida. El stock de farmacia ya se descontó.",
      "No se pudo emitir la receta. Revisa que haya stock suficiente.",
    );
  }

  function handleVoid() {
    const target = voiding;
    setVoiding(null);
    if (target) run(() => api.post(`/prescriptions/${target.id}/void`), "Receta anulada.", "No se pudo anular la receta.");
  }

  return (
    <div>
      <PageHeader title="Recetas" subtitle="Al emitir una receta, los productos se descuentan de farmacia." />
      <PatientPicker patients={patients} value={patientId} onChange={selectPatient} />
      <Message tone="error">{error}</Message>
      <Message tone="success">{success}</Message>

      {recordId && (
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          <Card>
            <div className="p-5"><CardTitle>Recetas del paciente</CardTitle></div>
            <Table head={["Producto", "Cantidad", "Indicaciones", "Estado", "Acciones"]}>
              {prescriptions.length === 0 && <EmptyRow colSpan={5}>Este paciente no tiene recetas.</EmptyRow>}
              {prescriptions.map((p) => (
                <tr key={`${p.id}-${p.product_id}`}>
                  <td>
                    <span className="block font-medium">{p.product_name}</span>
                    <span className="whitespace-nowrap text-sm text-text-muted">{formatDate(p.issued_at)}</span>
                  </td>
                  <td className="tabular-nums">{p.quantity}</td>
                  <td className="min-w-48">{p.instructions}</td>
                  <td><Badge tone={DOCUMENT_STATUS[p.status].tone}>{p.status === "ISSUED" ? "Vigente" : "Anulada"}</Badge></td>
                  <td className="text-right">
                    {p.status === "ISSUED" && <RowButton danger onClick={() => setVoiding(p)}>Anular</RowButton>}
                  </td>
                </tr>
              ))}
            </Table>
          </Card>

          <Card className="p-5">
            <CardTitle>Nueva receta</CardTitle>
            <form onSubmit={handleIssue} className="mt-4 grid gap-4">
              <Field label="Producto" hint={product && `Disponible: ${product.current_stock}`}>
                <select className={inputClass} required value={item.productId} onChange={(e) => setItem({ ...item, productId: e.target.value })}>
                  <option value="">Selecciona un producto</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id} disabled={p.current_stock === 0}>
                      {p.name}{p.current_stock === 0 ? " (sin stock)" : ""}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Cantidad">
                <input type="number" min={1} max={product?.current_stock} className={inputClass} required value={item.quantity} onChange={(e) => setItem({ ...item, quantity: e.target.value })} />
              </Field>
              <Field label="Indicaciones" hint="Por ejemplo: 1 tableta cada 8 horas por 2 días">
                <textarea rows={3} maxLength={255} className={`${inputClass} h-auto py-2`} required value={item.instructions} onChange={(e) => setItem({ ...item, instructions: e.target.value })} />
              </Field>
              <Button type="submit">Emitir receta</Button>
            </form>
          </Card>
        </div>
      )}

      {voiding && (
        <Dialog title="Anular receta" description={`${voiding.product_name}, emitida el ${formatDate(voiding.issued_at)}. No se puede deshacer.`} onClose={() => setVoiding(null)}>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setVoiding(null)}>Volver</Button>
            <Button variant="danger" onClick={handleVoid}>Anular receta</Button>
          </div>
        </Dialog>
      )}
    </div>
  );
}

export default function PrescriptionsPage() {
  return <Suspense><Prescriptions /></Suspense>;
}
