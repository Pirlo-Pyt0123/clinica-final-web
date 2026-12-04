import type { Metadata } from "next";
import { BRAND } from "@/consts/brand";
import "./globals.css";

export const metadata: Metadata = {
  title: `${BRAND.name}: gestión de clínica dental`,
  description: "Pacientes, citas, odontogramas, recetas, certificados y farmacia de la clínica.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
