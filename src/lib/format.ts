const dateFmt = new Intl.DateTimeFormat("es-BO", { day: "numeric", month: "short", year: "numeric" });
const timeFmt = new Intl.DateTimeFormat("es-BO", { hour: "2-digit", minute: "2-digit", hour12: false });

export const formatDate = (iso: string) => dateFmt.format(new Date(iso));
export const formatTime = (iso: string) => timeFmt.format(new Date(iso));
export const formatMoney = (n: number) =>
  `Bs ${n.toLocaleString("es-BO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function fullName(p: { names: string; paternal_surname: string; maternal_surname?: string | null }) {
  return [p.names, p.paternal_surname, p.maternal_surname].filter(Boolean).join(" ");
}

type Tone = "success" | "danger" | "warning" | "neutral" | "info";

export const APPOINTMENT_STATUS: Record<string, { label: string; tone: Tone }> = {
  pending: { label: "Pendiente", tone: "warning" },
  process: { label: "En atención", tone: "info" },
  confirmed: { label: "Confirmada", tone: "info" },
  attended: { label: "Atendida", tone: "success" },
  unattended: { label: "No asistió", tone: "neutral" },
  canceled: { label: "Cancelada", tone: "danger" },
};

export const DOCUMENT_STATUS: Record<"ISSUED" | "VOIDED", { label: string; tone: Tone }> = {
  ISSUED: { label: "Vigente", tone: "success" },
  VOIDED: { label: "Anulado", tone: "danger" },
};

// The API answers business-rule rejections with a generic 500, so each screen
// supplies the most likely reason in plain words.
export function errorText(err: unknown, fallback: string) {
  const message = (err as Error).message;
  return !message || message === "Internal server error" || message === "Failed to fetch" ? fallback : message;
}
