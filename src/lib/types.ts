export interface Patient {
  patient_id: string;
  treatment_record_id: string;
  names: string;
  paternal_surname: string;
  maternal_surname: string;
  ci: string | null;
  phone: string | null;
  sex: "M" | "F";
  status: number;
  address: string | null;
  birth_date: string | null;
}

export interface PharmacyProduct {
  id: string;
  name: string;
  lab: string | null;
  unit_measure: string;
  current_stock: number;
  minimum_stock: number;
  price: number;
  status: number;
}

export interface Prescription {
  id: string;
  status: "ISSUED" | "VOIDED";
  issued_at: string;
  product_id: string;
  product_name: string;
  quantity: number;
  instructions: string;
}

export interface Certificate {
  id: string;
  certificate_type: string;
  content: string;
  status: "ISSUED" | "VOIDED";
  issued_at: string;
}

export interface Doctor {
  id: string;
  names: string;
  paternal_surname: string;
  maternal_surname: string;
}

export interface Appointment {
  id: string;
  appt_date: string;
  start_time: string;
  end_time: string;
  status: string;
  observation: string | null;
  doctor_id: string;
  doctor_names: string;
  doctor_surname: string;
  treatment_record_id: string;
  patient_names: string;
  patient_surname: string;
}

export interface Tooth {
  id: string;
  code: string;
  name: string;
}

export interface OdontogramFinding {
  code: string;
  name: string;
  area_selected: string | null;
  observation: string | null;
  created_at: string;
}

export interface OdontogramHistoryPage {
  data: OdontogramFinding[];
  total: number;
  page: number;
  pageSize: number;
}

export interface PaymentMethod {
  id: string;
  name: string;
}

export interface StaffUser {
  id: string;
  ci: string;
  names: string;
  paternal_surname: string;
  maternal_surname: string;
  username: string;
  email: string | null;
  phone: string | null;
  status: number;
  role: "admin" | "doctor" | "front_desk";
}

export interface Procedure {
  id: string;
  category: string;
  name: string;
  description: string | null;
  price: number;
  billing_type: "UNIT" | "SESSION" | "PIECE" | "TREATMENT";
  status: number;
}

export interface Charge {
  id: string;
  category: string;
  procedure_name: string;
  price_original: number;
  discount: number;
  price_base: number;
  observation: string | null;
  created_at: string;
}

export interface IncomeRow {
  day: string;
  payment_method: string;
  income: number;
}

export interface ExpenseRow {
  day: string;
  product: string;
  quantity: number;
  unit_price: number;
  expense: number;
}

export interface PeriodBalance {
  from_date: string;
  to_date: string;
  income: number;
  expenses: number;
  balance: number;
}

export interface Payment {
  id: string;
  payment_method: string;
  amount: number;
  payment_type: "advance" | "partial" | "final";
  status: "valid" | "voided";
  voided_reason: string | null;
  paid_at: string;
}
