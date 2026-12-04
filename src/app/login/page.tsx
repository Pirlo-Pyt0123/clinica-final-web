"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Eye, EyeOff } from "lucide-react";
import { api, Role, setRole, setToken } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { token, role } = await api.post<{ token: string; role: Role }>("/auth/login", { username, password });
      setToken(token);
      setRole(role);
      router.push("/dashboard");
    } catch {
      setError("Usuario o contraseña incorrectos.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen relative overflow-hidden bg-primary flex items-center justify-center py-10 px-4">
      <div className="absolute -top-28 -left-28 w-72 h-72 rounded-full bg-white/10" />
      <div className="absolute -top-16 -right-16 w-96 h-96 rounded-full bg-white/10" />

      <div className="relative z-10 flex flex-col md:flex-row w-full max-w-4xl mx-auto items-center justify-center md:justify-between gap-8 md:gap-12 md:px-12">
        <div className="flex flex-col items-center gap-4">
          <div className="rounded-3xl bg-white p-6 shadow-2xl">
            <Image
              src="/logo.jpg"
              alt="Logo Clínica Dental"
              width={200}
              height={200}
              className="h-32 w-32 md:h-44 md:w-44 rounded-2xl object-cover"
              priority
            />
          </div>
          <p className="text-2xl md:text-3xl font-bold text-white drop-shadow">ClinicaFinalBD</p>
          <p className="tracking-widest text-xs font-light text-white/80">
            SISTEMA DE GESTIÓN ODONTOLÓGICA
          </p>
        </div>

        <div className="rounded-2xl p-8 md:p-10 w-full max-w-sm shrink-0 backdrop-blur-md bg-white/15 border border-white/25 shadow-2xl">
          <h1 className="text-2xl text-center font-bold text-white mb-6">¡Bienvenido!</h1>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-white/90">Usuario</label>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="px-4 py-2.5 border border-white/30 rounded-lg text-sm bg-white/20 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent"
                placeholder="ana.mendez"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-white/90">Contraseña</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2.5 border border-white/30 rounded-lg text-sm bg-white/20 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent pr-10"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
                  aria-label="Mostrar contraseña"
                >
                  {showPassword ? (
                    <EyeOff size={16} className="text-white/60" />
                  ) : (
                    <Eye size={16} className="text-white/60" />
                  )}
                </button>
              </div>
            </div>

            {error && <p className="text-sm text-amber-200">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-white/90 hover:bg-white text-primary py-3 rounded-lg font-semibold transition-colors disabled:opacity-60"
            >
              {loading ? "Ingresando..." : "Iniciar sesión"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
