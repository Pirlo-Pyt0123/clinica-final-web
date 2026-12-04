# clinica-final-web

Frontend (Next.js + Tailwind) para ClinicaFinalBD. Interfaz de gestión de la
clínica dental: pacientes, citas, odontograma, farmacia, recetas y
certificados.

Repo hermano del backend: [clinica-final-backend](https://github.com/Pirlo-Pyt0123/clinica-final-backend)
(ahí están el PL/SQL y la API — este repo solo consume `NEXT_PUBLIC_API_URL`).

## Requisitos

- Node 20+, pnpm
- El backend corriendo (ver repo de arriba)

## Levantarlo

```bash
pnpm install
pnpm approve-builds sharp   # solo la primera vez (opcional, es para next/image)
pnpm dev
```

Por defecto apunta a `http://localhost:3001/api` (ver `.env.local`). Si el
backend corre en otro host/puerto, cambiá `NEXT_PUBLIC_API_URL` ahí.

Abrí `http://localhost:3000` → te manda a `/login`.
Usuario de prueba (lo crea el seed del backend): `ana.mendez` / `Secret123`.

## Pantallas

- **Pacientes** — lista con su `treatment_record_id`.
- **Citas** — agenda, valida cruce de horario contra `PKG_APPOINTMENTS`.
- **Odontograma** — grilla visual de las 52 piezas (FDI), modal por zona del
  diente, historial de hallazgos.
- **Farmacia** — inventario, entrada/salida de stock, alerta de stock bajo.
- **Recetas** — emitir receta descuenta stock de farmacia automáticamente.
- **Certificados** — emisión y anulación.
