import { Patient } from "@/lib/types";
import { fullName } from "@/lib/format";
import { Field, inputClass } from "./card";

export default function PatientPicker({ patients, value, onChange }: {
  patients: Patient[];
  value: string;
  onChange: (patientId: string) => void;
}) {
  return (
    <Field label="Paciente" className="mb-6 max-w-md">
      <select className={inputClass} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Selecciona un paciente</option>
        {patients.map((p) => (
          <option key={p.patient_id} value={p.patient_id}>{fullName(p)}</option>
        ))}
      </select>
    </Field>
  );
}
