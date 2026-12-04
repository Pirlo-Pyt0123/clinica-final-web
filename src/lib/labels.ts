// Backend/Oracle keep their values in English (enums, codes); this maps
// them to the Spanish labels shown to the user.

export const APPOINTMENT_STATUS_LABEL: Record<string, string> = {
  pending: "Pendiente",
  process: "En proceso",
  confirmed: "Confirmada",
  attended: "Atendida",
  unattended: "No asistió",
  canceled: "Cancelada",
};

export const ISSUED_STATUS_LABEL: Record<string, string> = {
  ISSUED: "Emitido",
  VOIDED: "Anulado",
};

export const ROLE_LABEL: Record<string, string> = {
  admin: "Administrador/a",
  doctor: "Doctor/a",
  front_desk: "Recepción",
};

export const PAYMENT_TYPE_LABEL: Record<string, string> = {
  advance: "Adelanto",
  partial: "Pago parcial",
  final: "Pago final",
};

export const PAYMENT_STATUS_LABEL: Record<string, string> = {
  valid: "Válido",
  voided: "Anulado",
};

export const BILLING_TYPE_LABEL: Record<string, string> = {
  UNIT: "Por unidad",
  SESSION: "Por sesión",
  PIECE: "Por pieza dental",
  TREATMENT: "Por tratamiento completo",
};
