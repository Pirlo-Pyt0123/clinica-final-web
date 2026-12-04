export interface Patient {
  patient_id: string;
  treatment_record_id: string;
  names: string;
  paternal_surname: string;
  maternal_surname: string;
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
