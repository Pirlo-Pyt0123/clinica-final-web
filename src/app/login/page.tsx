"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, setToken } from "@/lib/api";
import { BRAND } from "@/consts/brand";
import { Button, Field, Message, inputClass } from "@/components/card";
import { ODONTOGRAM_ROWS } from "@/consts/odontogram-rows";
import SurfaceDiagram from "@/components/odontogram/surface-diagram";
import ToothIcon from "@/components/odontogram/tooth-icon";

const R = ODONTOGRAM_ROWS;
const CHART = [
  [...R.upperPermanentRight, ...R.upperPermanentLeft],
  [...R.upperTemporaryRight, ...R.upperTemporaryLeft],
  [...R.lowerTemporaryRight, ...R.lowerTemporaryLeft],
  [...R.lowerPermanentRight, ...R.lowerPermanentLeft],
];

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { token } = await api.post<{ token: string }>("/auth/login", { username, password });
      setToken(token);
      router.push("/dashboard");
    } catch (err) {
      setError(
        (err as Error).message === "Failed to fetch"
          ? "No hay conexión con el servidor. Revisa que el backend esté encendido."
          : "Usuario o contraseña incorrectos.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-surface lg:grid-cols-2">
      <div className="flex items-center justify-center px-6 py-12">
        <form onSubmit={handleSubmit} className="w-full max-w-sm">
          <span className="mb-8 grid size-12 place-items-center rounded-lg bg-primary text-white">
            <ToothIcon size={28} />
          </span>
          <h1 className="text-3xl font-semibold tracking-tight">{BRAND.name}</h1>
          <p className="mb-8 mt-2 text-base text-text-muted">Ingresa con tu cuenta del personal de la clínica.</p>

          <Message tone="error">{error}</Message>

          <Field label="Usuario" className="mb-5">
            <input value={username} onChange={(e) => setUsername(e.target.value)} className={inputClass} autoComplete="username" autoCapitalize="none" required />
          </Field>
          <Field label="Contraseña" className="mb-7">
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} autoComplete="current-password" required />
          </Field>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Ingresando…" : "Ingresar"}
          </Button>
        </form>
      </div>

      <div aria-hidden className="hidden flex-col justify-center gap-8 bg-primary-dark px-10 lg:flex">
        {CHART.map((row, i) => (
          <div key={i} className="grid grid-cols-[repeat(16,minmax(0,1fr))] gap-1.5">
            {row.map((n, j) => (
              <div key={n} className={`text-center text-[13px] font-medium tabular-nums text-white/80 ${j === 0 && row.length === 10 ? "col-start-4" : ""}`}>
                {n}
                <SurfaceDiagram selected={[]} className="mt-1.5 w-full" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </main>
  );
}
