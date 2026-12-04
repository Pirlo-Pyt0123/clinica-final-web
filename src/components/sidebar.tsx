"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Pill, FileText, Stethoscope, LogOut, Users, Calendar, Smile, Receipt, UserCog, ClipboardList, BarChart3 } from "lucide-react";
import { clearRole, clearToken, getRole, Role } from "@/lib/api";
import { ROLE_LABEL } from "@/lib/labels";

const items: { label: string; href: string; icon: typeof Users; roles: Role[] }[] = [
  { label: "Pacientes", href: "/dashboard/patients", icon: Users, roles: ["admin", "doctor", "front_desk"] },
  { label: "Citas", href: "/dashboard/appointments", icon: Calendar, roles: ["admin", "doctor", "front_desk"] },
  { label: "Odontograma", href: "/dashboard/odontogram", icon: Smile, roles: ["admin", "doctor"] },
  { label: "Farmacia", href: "/dashboard/pharmacy", icon: Pill, roles: ["admin", "front_desk"] },
  { label: "Facturación", href: "/dashboard/billing", icon: Receipt, roles: ["admin", "front_desk"] },
  { label: "Procedimientos", href: "/dashboard/procedures", icon: ClipboardList, roles: ["admin"] },
  { label: "Recetas", href: "/dashboard/prescriptions", icon: Stethoscope, roles: ["admin", "doctor"] },
  { label: "Certificados", href: "/dashboard/certificates", icon: FileText, roles: ["admin", "doctor"] },
  { label: "Usuarios", href: "/dashboard/users", icon: UserCog, roles: ["admin"] },
  { label: "Reportes", href: "/dashboard/reports", icon: BarChart3, roles: ["admin"] },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [role, setLocalRole] = useState<Role | null>(null);

  useEffect(() => {
    setLocalRole(getRole());
  }, []);

  function logout() {
    clearToken();
    clearRole();
    router.push("/login");
  }

  const visibleItems = items.filter((item) => !role || item.roles.includes(role));

  return (
    <aside className="fixed inset-y-4 left-4 z-40 flex w-64 flex-col rounded-2xl bg-primary py-6 shadow-sm">
      <div className="flex flex-col items-center gap-2 border-b border-border-on-primary px-6 pb-6">
        <div className="rounded-xl bg-white p-1.5 shadow-sm">
          <Image src="/logo.jpg" alt="Logo" width={40} height={40} className="h-10 w-10 rounded-lg object-cover" />
        </div>
        <p className="text-xl font-semibold text-white drop-shadow-sm">ClinicaFinalBD</p>
        <p className="tracking-[0.2em] text-[10px] font-light text-white/80">
          GESTIÓN ODONTOLÓGICA
        </p>
        {role && (
          <span className="mt-1 rounded-full bg-white/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-white/90">
            {ROLE_LABEL[role] ?? role}
          </span>
        )}
      </div>

      <nav className="flex flex-col gap-1 px-3 pt-4">
        {visibleItems.map(({ label, href, icon: Icon }) => {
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
