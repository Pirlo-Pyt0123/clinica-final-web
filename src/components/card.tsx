import { AlertCircle, CheckCircle2 } from "lucide-react";

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-xl border border-border bg-surface ${className}`}>{children}</section>;
}

export function CardTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="text-base font-semibold text-text">{children}</h2>;
}

export function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="mb-8">
      <h1 className="text-3xl font-semibold tracking-tight text-text">{title}</h1>
      {subtitle && <p className="mt-2 max-w-prose text-base text-text-muted">{subtitle}</p>}
    </header>
  );
}

const TONES = {
  success: "bg-success-bg text-success",
  danger: "bg-danger-bg text-danger",
  warning: "bg-warning-bg text-warning",
  info: "bg-primary-light text-primary-dark",
  neutral: "bg-surface-muted text-text-muted",
};

export function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: keyof typeof TONES }) {
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-md px-2 py-0.5 text-[13px] font-medium ${TONES[tone]}`}>
      {children}
    </span>
  );
}

const BUTTONS = {
  primary: "bg-primary text-primary-foreground hover:bg-primary-dark",
  secondary: "border border-border bg-surface text-text hover:border-border-hover hover:bg-surface-muted",
  danger: "bg-danger text-white hover:brightness-90",
};

export function Button({
  variant = "primary",
  className = "",
  type = "button",
  ...props
}: React.ComponentProps<"button"> & { variant?: keyof typeof BUTTONS }) {
  return (
    <button
      type={type}
      className={`inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 text-[15px] font-semibold transition active:translate-y-px disabled:opacity-50 ${BUTTONS[variant]} ${className}`}
      {...props}
    />
  );
}

/** Small action inside a table row. */
export function RowButton({ danger, className = "", ...props }: React.ComponentProps<"button"> & { danger?: boolean }) {
  return (
    <button
      type="button"
      className={`h-9 whitespace-nowrap rounded-lg px-3 text-sm font-semibold transition-colors ${
        danger ? "text-danger hover:bg-danger-bg" : "text-primary hover:bg-primary-light"
      } ${className}`}
      {...props}
    />
  );
}

export const inputClass =
  "h-11 w-full rounded-lg border border-border-hover bg-surface px-3 text-base text-text transition-colors hover:border-text-soft focus:border-primary";

/** Label wrapping its control, so every field has a visible, linked name. */
export function Field({ label, hint, children, className = "" }: { label: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-sm font-medium text-text">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-sm text-text-muted">{hint}</span>}
    </label>
  );
}

export function Message({ tone, children }: { tone: "error" | "success"; children: React.ReactNode }) {
  if (!children) return null;
  const Icon = tone === "error" ? AlertCircle : CheckCircle2;
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`mb-6 flex items-start gap-2.5 rounded-lg px-4 py-3 text-[15px] ${
        tone === "error" ? "bg-danger-bg text-danger" : "bg-success-bg text-success"
      }`}
    >
      <Icon size={20} className="mt-px shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}

export function Table({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div className="relative overflow-x-auto">
      <table className="w-full text-[15px] [&_td]:px-5 [&_td]:py-3.5 [&_th]:px-5 [&_th]:py-3">
        <thead className="border-b border-border text-left text-sm text-text-muted">
          <tr>
            {head.map((h) => (
              <th key={h} scope="col" className="whitespace-nowrap font-medium">
                {h === "Acciones" ? <span className="sr-only">{h}</span> : h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">{children}</tbody>
      </table>
    </div>
  );
}

export function EmptyRow({ colSpan, children }: { colSpan: number; children: React.ReactNode }) {
  return (
    <tr>
      <td colSpan={colSpan} className="text-text-muted">
        <span className="block py-6 text-center">{children}</span>
      </td>
    </tr>
  );
}
