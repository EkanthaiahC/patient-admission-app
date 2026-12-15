import { useState } from "react";
import { validatePatient, todayStr } from "../validation.js";

const EMPTY = { name: "", age: "", gender: "", ward: "", department: "", doctor: "", admission_date: todayStr(), status: "Admitted" };

function Field({ label, error, children }) {
  return (
    <label className={`field ${error ? "has-error" : ""}`}>
      <span className="label">{label}</span>
      {children}
      {error && <span className="error" role="alert">{error}</span>}
    </label>
  );
}

export default function PatientForm({ patient, options, onSave, onClose }) {
  const [form, setForm] = useState(patient ? { ...patient } : EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [serverMsg, setServerMsg] = useState("");

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const select = (k, list, placeholder) => (
    <select value={form[k]} onChange={set(k)}>
      <option value="">{placeholder}</option>
      {list.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );

  async function submit(e) {
    e.preventDefault();
    setServerMsg("");
    const v = validatePatient(form, options);
    if (Object.keys(v).length) return setErrors(v);
    setSaving(true);
    try {
      await onSave({ ...form, name: form.name.trim().replace(/\s+/g, " "), age: Number(form.age) });
    } catch (err) {
      setErrors(err.fieldErrors || {});
      setServerMsg(err.message);
      setSaving(false);
    }
  }

  return (
    <div className="overlay" role="presentation">
      <form className="dialog" onSubmit={submit} noValidate aria-modal="true" role="dialog" aria-labelledby="pf-title">
        <h2 id="pf-title">{patient ? "Edit patient" : "Add patient"}</h2>
        {serverMsg && <div className="banner" role="alert">{serverMsg}</div>}
        <div className="grid">
          <Field label="Name" error={errors.name}>
            <input value={form.name} onChange={set("name")} placeholder="e.g. Meera Nair" autoFocus />
          </Field>
          <Field label="Age" error={errors.age}>
            <input type="number" inputMode="numeric" min="0" max="120" value={form.age} onChange={set("age")} placeholder="0–120" />
          </Field>
          <Field label="Gender" error={errors.gender}>{select("gender", options.genders, "Select gender")}</Field>
          <Field label="Admission date" error={errors.admission_date}>
            <input type="date" max={todayStr()} value={form.admission_date} onChange={set("admission_date")} />
          </Field>
          <Field label="Ward" error={errors.ward}>{select("ward", options.wards, "Select ward")}</Field>
          <Field label="Department" error={errors.department}>{select("department", options.departments, "Select department")}</Field>
          <Field label="Doctor" error={errors.doctor}>{select("doctor", options.doctors, "Select doctor")}</Field>
          <Field label="Status" error={errors.status}>
            <select value={form.status} onChange={set("status")}>
              {options.statuses.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
        </div>
        <div className="actions">
          <button type="button" className="btn ghost" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" className="btn primary" disabled={saving}>
            {saving ? "Saving…" : patient ? "Save changes" : "Add patient"}
          </button>
        </div>
      </form>
    </div>
  );
}
