"use client";

import { useEffect, useState } from "react";
import { api, getRole } from "@/lib/api";
import { Patient, PaymentMethod, Payment, Procedure, Charge } from "@/lib/types";
import { Card, PageHeader, Badge } from "@/components/card";
import { PatientPicker } from "@/components/patient-picker";
import { PAYMENT_TYPE_LABEL } from "@/lib/labels";

const EMPTY_PAYMENT_FORM = { paymentMethodId: "", amount: 0, paymentType: "partial" as Payment["payment_type"] };
const EMPTY_CHARGE_FORM = { procedureId: "", discount: 0, observation: "" };

export default function BillingPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [procedures, setProcedures] = useState<Procedure[]>([]);
  const [treatmentRecordId, setTreatmentRecordId] = useState("");

  const [charges, setCharges] = useState<Charge[]>([]);
  const [totalBilled, setTotalBilled] = useState(0);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [totalPaid, setTotalPaid] = useState(0);

  const [error, setError] = useState<string | null>(null);
  const [canRegisterPayment, setCanRegisterPayment] = useState(false);

  const [paymentForm, setPaymentForm] = useState(EMPTY_PAYMENT_FORM);
  const [chargeForm, setChargeForm] = useState(EMPTY_CHARGE_FORM);

  useEffect(() => {
    api.get<Patient[]>("/patients").then(setPatients);
    api.get<PaymentMethod[]>("/billing/payment-methods").then(setMethods);
    api.get<Procedure[]>("/billing/procedures").then((all) => setProcedures(all.filter((p) => p.status === 1)));
    setCanRegisterPayment(getRole() !== "doctor");
  }, []);

  function load(trId: string) {
    setTreatmentRecordId(trId);
    setError(null);
    if (!trId) {
      setCharges([]);
      setTotalBilled(0);
      setPayments([]);
      setTotalPaid(0);
      return;
    }
    api.get<Charge[]>(`/billing/treatment-records/${trId}/charges`).then(setCharges);
    api.get<{ total: number }>(`/billing/treatment-records/${trId}/total-billed`).then((r) => setTotalBilled(r.total));
    api.get<Payment[]>(`/billing/treatment-records/${trId}/payments`).then(setPayments);
    api.get<{ total: number }>(`/billing/treatment-records/${trId}/total-paid`).then((r) => setTotalPaid(r.total));
  }

  async function handleCharge(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!chargeForm.procedureId) return setError("Seleccioná un procedimiento.");
    try {
      await api.post(`/billing/treatment-records/${treatmentRecordId}/charges`, chargeForm);
      setChargeForm(EMPTY_CHARGE_FORM);
      load(treatmentRecordId);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function handleRemoveCharge(id: string) {
    if (!window.confirm("¿Quitar este procedimiento de la factura?")) return;
    setError(null);
    try {
      await api.delete(`/billing/charges/${id}`);
      load(treatmentRecordId);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function handleCreatePayment(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.post("/billing/payments", { treatmentRecordId, ...paymentForm });
      setPaymentForm(EMPTY_PAYMENT_FORM);
      load(treatmentRecordId);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function handleVoidPayment(id: string) {
    const reason = window.prompt("Motivo de anulación:");
    if (!reason) return;
    try {
      await api.post(`/billing/payments/${id}/void`, { reason });
      load(treatmentRecordId);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  const balance = totalBilled - totalPaid;

  return (
    <div>
      <PageHeader title="Facturación" subtitle="Procedimientos realizados y pagos de cada paciente — PKG_PROCEDURES + PKG_BILLING (Oracle)." />

      <Card className="mb-6">
        <label className="block text-sm font-medium text-text mb-1">Paciente</label>
        <div className="max-w-sm">
          <PatientPicker patients={patients} value={treatmentRecordId} onChange={load} />
        </div>
      </Card>

      {treatmentRecordId && (
        <>
          {error && <p className="mb-4 text-sm text-danger">{error}</p>}

          <div className="grid grid-cols-3 gap-4 mb-6">
            <Card>
              <p className="text-xs font-medium text-text-muted">Total facturado</p>
              <p className="text-2xl font-semibold text-text">{totalBilled.toFixed(2)} BOB</p>
            </Card>
            <Card>
              <p className="text-xs font-medium text-text-muted">Total pagado (válido)</p>
              <p className="text-2xl font-semibold text-text">{totalPaid.toFixed(2)} BOB</p>
            </Card>
            <Card>
              <p className="text-xs font-medium text-text-muted">Saldo pendiente</p>
              <p className={`text-2xl font-semibold ${balance > 0 ? "text-danger" : "text-success"}`}>
                {Math.max(balance, 0).toFixed(2)} BOB
              </p>
              {balance < 0 && (
                <p className="text-xs text-text-muted mt-1">Pagó de más: {Math.abs(balance).toFixed(2)} BOB</p>
              )}
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <Card className="mb-4">
                <h2 className="text-sm font-semibold text-text mb-3">Cobrar procedimiento</h2>
                <form onSubmit={handleCharge} className="flex flex-col gap-3">
                  <select
                    className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                    required
                    value={chargeForm.procedureId}
                    onChange={(e) => setChargeForm({ ...chargeForm, procedureId: e.target.value })}
                  >
                    <option value="">Procedimiento...</option>
                    {procedures.map((p) => (
                      <option key={p.id} value={p.id}>{p.name} — {p.price.toFixed(2)} BOB</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    step="0.01"
                    min={0}
                    placeholder="Descuento (BOB)"
                    className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                    value={chargeForm.discount || ""}
                    onChange={(e) => setChargeForm({ ...chargeForm, discount: Number(e.target.value) })}
                  />
                  <input
                    placeholder="Observación (opcional)"
                    className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                    value={chargeForm.observation}
                    onChange={(e) => setChargeForm({ ...chargeForm, observation: e.target.value })}
                  />
                  <button type="submit" className="rounded-lg bg-primary text-primary-foreground text-sm font-medium px-4 py-2 hover:bg-primary-dark transition-colors">
                    Cobrar
                  </button>
                </form>
              </Card>

              <Card className="p-0 overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-surface-muted text-text-muted text-left">
                    <tr>
                      <th className="px-4 py-3">Procedimiento</th>
                      <th className="px-4 py-3">Total</th>
                      <th className="px-4 py-3"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {charges.length === 0 && (
                      <tr>
                        <td className="px-4 py-10 text-center text-text-muted" colSpan={3}>
                          Este paciente todavía no tiene procedimientos facturados.
                        </td>
                      </tr>
                    )}
                    {charges.map((c) => (
                      <tr key={c.id} className="border-t border-border hover:bg-surface-muted/50 transition-colors">
                        <td className="px-4 py-3">
                          <div className="font-medium">{c.procedure_name}</div>
                          <div className="text-xs text-text-muted">
                            {c.price_original.toFixed(2)} BOB
                            {c.discount > 0 ? ` − ${c.discount.toFixed(2)} desc.` : ""} · {new Date(c.created_at).toLocaleDateString("es-BO")}
                            {c.observation ? ` · ${c.observation}` : ""}
                          </div>
                        </td>
                        <td className="px-4 py-3 font-medium">{c.price_base.toFixed(2)} BOB</td>
                        <td className="px-4 py-3">
                          <button onClick={() => handleRemoveCharge(c.id)} className="text-xs text-danger font-medium hover:underline">
                            Quitar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            </div>

            <div>
              {canRegisterPayment && (
                <Card className="mb-4">
                  <h2 className="text-sm font-semibold text-text mb-3">Registrar pago</h2>
                  <form onSubmit={handleCreatePayment} className="flex flex-col gap-3">
                    <select
                      className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                      required
                      value={paymentForm.paymentMethodId}
                      onChange={(e) => setPaymentForm({ ...paymentForm, paymentMethodId: e.target.value })}
                    >
                      <option value="">Método de pago...</option>
                      {methods.map((m) => (
                        <option key={m.id} value={m.id}>{m.name}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      step="0.01"
                      min={0.01}
                      placeholder="Monto (BOB)"
                      className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                      required
                      value={paymentForm.amount || ""}
                      onChange={(e) => setPaymentForm({ ...paymentForm, amount: Number(e.target.value) })}
                    />
                    <select
                      className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                      value={paymentForm.paymentType}
                      onChange={(e) => setPaymentForm({ ...paymentForm, paymentType: e.target.value as Payment["payment_type"] })}
                    >
                      <option value="advance">Adelanto</option>
                      <option value="partial">Pago parcial</option>
                      <option value="final">Pago final</option>
                    </select>
                    <button type="submit" className="rounded-lg bg-primary text-primary-foreground text-sm font-medium px-4 py-2 hover:bg-primary-dark transition-colors">
                      Registrar pago
                    </button>
                  </form>
                </Card>
              )}

              <Card className="p-0 overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-surface-muted text-text-muted text-left">
                    <tr>
                      <th className="px-4 py-3">Pago</th>
                      <th className="px-4 py-3">Estado</th>
                      <th className="px-4 py-3"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.length === 0 && (
                      <tr>
                        <td className="px-4 py-10 text-center text-text-muted" colSpan={3}>
                          Este paciente todavía no tiene pagos registrados.
                        </td>
                      </tr>
                    )}
                    {payments.map((p) => (
                      <tr key={p.id} className="border-t border-border hover:bg-surface-muted/50 transition-colors">
                        <td className="px-4 py-3">
                          <div className="font-medium">{p.amount.toFixed(2)} BOB</div>
                          <div className="text-xs text-text-muted">
                            {p.payment_method} · {PAYMENT_TYPE_LABEL[p.payment_type]} · {new Date(p.paid_at).toLocaleDateString("es-BO")}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <Badge tone={p.status === "valid" ? "success" : "danger"}>
                            {p.status === "valid" ? "Válido" : "Anulado"}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          {canRegisterPayment && p.status === "valid" && (
                            <button onClick={() => handleVoidPayment(p.id)} className="text-xs text-danger font-medium hover:underline">
                              Anular
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
