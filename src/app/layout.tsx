import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ClinicaFinalBD",
  description: "Oracle PL/SQL demo app for the Clínica Dental case study",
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
