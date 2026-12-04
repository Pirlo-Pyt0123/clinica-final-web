"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Doctor, ExpenseRow, IncomeRow, PeriodBalance } from "@/lib/types";
import { Card, PageHeader } from "@/components/card";
import { FileDown } from "lucide-react";

function firstDayOfMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
}

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function ReportsPage() {
  const [start, setStart] = useState(firstDayOfMonth());
  const [end, setEnd] = useState(today());
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [doctorId, setDoctorId] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [income, setIncome] = useState<IncomeRow[]>([]);
  const [expenses, setExpenses] = useState<ExpenseRow[]>([]);
  const [balance, setBalance] = useState<PeriodBalance | null>(null);
  const [doctorTotal, setDoctorTotal] = useState<number | null>(null);

  useEffect(() => {
    api.get<Doctor[]>("/appointments/doctors").then(setDoctors);
  }, []);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [incomeRes, expensesRes, balanceRes] = await Promise.all([
        api.get<IncomeRow[]>(`/reports/income-by-day?start=${start}&end=${end}`),
        api.get<ExpenseRow[]>(`/reports/pharmacy-expenses?start=${start}&end=${end}`),
        api.get<PeriodBalance>(`/reports/period-balance?start=${start}&end=${end}`),
      ]);
      setIncome(incomeRes);
      setExpenses(expensesRes);
      setBalance(balanceRes);
      if (doctorId) {
        const r = await api.get<{ total: number }>(`/reports/doctor-billing?doctorId=${doctorId}&start=${start}&end=${end}`);
        setDoctorTotal(r.total);
      } else {
        setDoctorTotal(null);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const selectedDoctor = doctors.find((d) => d.id === doctorId);

  return (
    <div>
      <PageHeader title="Reportes" subtitle="Reportes financieros de ingresos y egresos — PKG_REPORTS (Oracle)." />

      <Card className="mb-6">
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-text-muted">Desde</label>
            <input type="date" className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
              value={start} onChange={(e) => setStart(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-text-muted">Hasta</label>
            <input type="date" className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
              value={end} onChange={(e) => setEnd(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-text-muted">Doctor/a (opcional)</label>
            <select className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
              value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
              <option value="">Todos</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>{d.names} {d.paternal_surname}</option>
              ))}
            </select>
          </div>
          <button onClick={load} disabled={loading} className="rounded-lg bg-primary text-primary-foreground text-sm font-medium px-4 py-2 hover:bg-primary-dark transition-colors disabled:opacity-60">
            {loading ? "Cargando..." : "Buscar"}
          </button>
          <button onClick={() => window.print()} className="flex items-center gap-2 rounded-lg border border-border text-sm font-medium px-4 py-2 hover:bg-surface-muted transition-colors">
            <FileDown size={16} />
            Exportar PDF
          </button>
        </div>
        {error && <p className="mt-3 text-sm text-danger">{error}</p>}
      </Card>

      <div id="print-area">
        <h2 className="hidden print:block text-xl font-semibold mb-1">Reporte financiero — ClínicaFinalBD</h2>
        <p className="hidden print:block text-sm text-text-muted mb-4">
          Período: {start} a {end}{selectedDoctor ? ` · Doctor/a: ${selectedDoctor.names} ${selectedDoctor.paternal_surname}` : ""}
        </p>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <Card>
            <p className="text-xs font-medium text-text-muted">Ingresos del período</p>
            <p className="text-2xl font-semibold text-success">{(balance?.income ?? 0).toFixed(2)} BOB</p>
          </Card>
          <Card>
            <p className="text-xs font-medium text-text-muted">Egresos del período</p>
            <p className="text-2xl font-semibold text-danger">{(balance?.expenses ?? 0).toFixed(2)} BOB</p>
          </Card>
          <Card>
            <p className="text-xs font-medium text-text-muted">Balance</p>
            <p className="text-2xl font-semibold text-text">{(balance?.balance ?? 0).toFixed(2)} BOB</p>
          </Card>
        </div>

        {doctorId && (
          <Card className="mb-6">
            <p className="text-xs font-medium text-text-muted">Total facturado por {selectedDoctor?.names} {selectedDoctor?.paternal_surname}</p>
            <p className="text-2xl font-semibold text-text">{(doctorTotal ?? 0).toFixed(2)} BOB</p>
          </Card>
        )}

        <h3 className="text-sm font-semibold text-text mb-3">Ingresos por día</h3>
        <Card className="p-0 overflow-hidden mb-6">
          <table className="w-full text-sm">
            <thead className="bg-surface-muted text-text-muted text-left">
              <tr>
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Método de pago</th>
                <th className="px-4 py-3">Ingreso</th>
              </tr>
            </thead>
            <tbody>
              {income.length === 0 && (
                <tr><td className="px-4 py-10 text-center text-text-muted" colSpan={3}>Sin ingresos en este período.</td></tr>
              )}
              {income.map((r, i) => (
                <tr key={i} className="border-t border-border">
                  <td className="px-4 py-3 text-text-muted">{new Date(r.day).toLocaleDateString("es-BO")}</td>
                  <td className="px-4 py-3">{r.payment_method}</td>
                  <td className="px-4 py-3 font-medium">{r.income.toFixed(2)} BOB</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <h3 className="text-sm font-semibold text-text mb-3">Egresos de farmacia (compras de stock)</h3>
        <Card className="p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-surface-muted text-text-muted text-left">
              <tr>
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Producto</th>
                <th className="px-4 py-3">Cantidad</th>
                <th className="px-4 py-3">Precio unit.</th>
                <th className="px-4 py-3">Gasto</th>
              </tr>
            </thead>
            <tbody>
              {expenses.length === 0 && (
                <tr><td className="px-4 py-10 text-center text-text-muted" colSpan={5}>Sin egresos en este período.</td></tr>
              )}
              {expenses.map((r, i) => (
                <tr key={i} className="border-t border-border">
                  <td className="px-4 py-3 text-text-muted">{new Date(r.day).toLocaleDateString("es-BO")}</td>
                  <td className="px-4 py-3">{r.product}</td>
                  <td className="px-4 py-3">{r.quantity}</td>
                  <td className="px-4 py-3 text-text-muted">{r.unit_price.toFixed(2)} BOB</td>
                  <td className="px-4 py-3 font-medium">{r.expense.toFixed(2)} BOB</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    </div>
  );
}
