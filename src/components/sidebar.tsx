"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Pill, FileText, ClipboardList, LogOut, Users, Calendar, LayoutGrid, House, Menu, X } from "lucide-react";
import { clearToken } from "@/lib/api";
import { BRAND } from "@/consts/brand";
import ToothIcon from "./odontogram/tooth-icon";

const groups = [
  {
    label: "Atención",
    items: [
      { label: "Inicio", href: "/dashboard", icon: House },
      { label: "Pacientes", href: "/dashboard/patients", icon: Users },
      { label: "Citas", href: "/dashboard/appointments", icon: Calendar },
      { label: "Odontograma", href: "/dashboard/odontogram", icon: LayoutGrid },
    ],
  },
  {
    label: "Documentos",
    items: [
      { label: "Recetas", href: "/dashboard/prescriptions", icon: ClipboardList },
      { label: "Certificados", href: "/dashboard/certificates", icon: FileText },
    ],
  },
  {
    label: "Inventario",
    items: [{ label: "Farmacia", href: "/dashboard/pharmacy", icon: Pill }],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  function logout() {
    clearToken();
    router.push("/login");
  }

  return (
    <aside className="sticky top-0 z-40 border-b border-border bg-surface lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r">
      <div className="flex h-16 items-center justify-between px-4 lg:h-20 lg:px-6">
        <Link href="/dashboard" onClick={() => setOpen(false)} className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-lg bg-primary text-white">
            <ToothIcon size={24} />
          </span>
          <span>
            <span className="block text-base font-semibold leading-tight text-text">{BRAND.name}</span>
            <span className="block text-[13px] text-text-muted">{BRAND.tagline}</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="main-nav"
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          className="grid size-11 place-items-center rounded-lg text-text hover:bg-surface-muted lg:hidden"
        >
          {open ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
        </button>
      </div>

      <div
        id="main-nav"
        className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full h-[calc(100dvh-4rem)] flex-col overflow-y-auto bg-surface px-3 pb-4 lg:static lg:flex lg:h-auto lg:flex-1`}
      >
        <nav aria-label="Principal">
          {groups.map((group) => (
            <div key={group.label} className="mt-5 first:mt-2">
              <p className="px-3 pb-1.5 text-[13px] font-medium text-text-soft">{group.label}</p>
              {group.items.map(({ label, href, icon: Icon }) => {
                const isActive = pathname === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setOpen(false)}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex h-11 items-center gap-3 rounded-lg px-3 text-[15px] transition-colors ${
                      isActive
                        ? "bg-primary-light font-semibold text-primary-dark"
                        : "font-medium text-text-muted hover:bg-surface-muted hover:text-text"
                    }`}
                  >
                    <Icon size={20} aria-hidden />
                    {label}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <button
          type="button"
          onClick={logout}
          className="mt-auto flex h-11 shrink-0 items-center gap-3 rounded-lg px-3 text-[15px] font-medium text-text-muted transition-colors hover:bg-surface-muted hover:text-text"
        >
          <LogOut size={20} aria-hidden />
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}
