"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Pill, FileText, Stethoscope, LogOut, Users, Calendar, Smile } from "lucide-react";
import { clearToken } from "@/lib/api";

const items = [
  { label: "Pacientes", href: "/dashboard/patients", icon: Users },
  { label: "Citas", href: "/dashboard/appointments", icon: Calendar },
  { label: "Odontograma", href: "/dashboard/odontogram", icon: Smile },
  { label: "Farmacia", href: "/dashboard/pharmacy", icon: Pill },
  { label: "Recetas", href: "/dashboard/prescriptions", icon: Stethoscope },
  { label: "Certificados", href: "/dashboard/certificates", icon: FileText },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  function logout() {
    clearToken();
    router.push("/login");
  }

  return (
    <aside className="fixed inset-y-4 left-4 z-40 flex w-64 flex-col rounded-2xl bg-primary py-6 shadow-sm">
      <div className="flex flex-col items-center gap-1.5 border-b border-border-on-primary px-6 pb-6">
        <p className="text-xl font-semibold text-white drop-shadow-sm">ClinicaFinalBD</p>
        <p className="tracking-[0.3em] text-[10px] font-light text-white/80">
          ORACLE PL/SQL · SIS306
        </p>
      </div>

      <nav className="flex flex-col gap-1 px-3 pt-4">
        {items.map(({ label, href, icon: Icon }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-xl border-l-2 px-4 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "border-white bg-white/15 text-white"
                  : "border-transparent text-white/70 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </nav>

      <button
        onClick={logout}
        className="mt-auto flex items-center gap-3 rounded-xl px-4 py-2.5 mx-3 text-sm font-medium text-white/70 hover:bg-white/10 hover:text-white transition-colors"
      >
        <LogOut size={18} />
        Salir
      </button>
    </aside>
  );
}
