import { useCallback, useEffect, useState } from "react";
import { api } from "./api.js";
import PatientForm from "./components/PatientForm.jsx";
import ConfirmDialog from "./components/ConfirmDialog.jsx";

const NO_FILTERS = { search: "", ward: "", department: "", doctor: "", status: "" };

const fmtDate = (iso) =>
  new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

export default function App() {
  const [options, setOptions] = useState(null);
  const [patients, setPatients] = useState([]);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [formFor, setFormFor] = useState(null); // null | "new" | patient
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);

  const notify = (text, type = "ok") => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3000);
  };

  // load dropdown options once
  useEffect(() => {
    api.options().then(setOptions).catch((e) => setLoadError(e.message));
  }, []);

  // debounce the search box
  useEffect(() => {
    const t = setTimeout(() => setFilters((f) => ({ ...f, search })), 300);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setPatients(await api.list(filters));
      setLoadError("");
    } catch (e) {
      setLoadError(e.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const setFilter = (k) => (e) => setFilters((f) => ({ ...f, [k]: e.target.value }));
  const hasFilters = Object.values(filters).some(Boolean) || search;
  const clearFilters = () => { setSearch(""); setFilters(NO_FILTERS); };

  async function save(data) {
    if (formFor === "new") {
      await api.create(data);
      notify("Patient added");
    } else {
      await api.update(formFor.id, data);
      notify("Changes saved");
    }
    setFormFor(null);
    load();
  }

  async function discharge(p) {
    try {
      await api.discharge(p.id);
      notify(`${p.name} discharged`);
      load();
    } catch (e) { notify(e.message, "err"); }
  }

  async function confirmDelete() {
    setDeleting(true);
    try {
      await api.remove(toDelete.id);
      notify("Patient deleted");
      setToDelete(null);
      load();
    } catch (e) { notify(e.message, "err"); }
    setDeleting(false);
  }

  const admitted = patients.filter((p) => p.status === "Admitted").length;

  return (
    <div className="page">
      <header className="top">
        <div>
          <h1>Patient admissions</h1>
          <p className="muted">{patients.length} shown · {admitted} currently admitted</p>
        </div>
        <button className="btn primary" onClick={() => setFormFor("new")} disabled={!options}>Add patient</button>
      </header>

      <section className="filters" aria-label="Search and filters">
        <input type="search" className="search" placeholder="Search by patient name" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search by name" />
        {options && (
          <>
            <select value={filters.ward} onChange={setFilter("ward")} aria-label="Filter by ward">
              <option value="">All wards</option>
              {options.wards.map((o) => <option key={o}>{o}</option>)}
            </select>
            <select value={filters.department} onChange={setFilter("department")} aria-label="Filter by department">
              <option value="">All departments</option>
              {options.departments.map((o) => <option key={o}>{o}</option>)}
            </select>
            <select value={filters.doctor} onChange={setFilter("doctor")} aria-label="Filter by doctor">
              <option value="">All doctors</option>
              {options.doctors.map((o) => <option key={o}>{o}</option>)}
            </select>
            <select value={filters.status} onChange={setFilter("status")} aria-label="Filter by status">
              <option value="">Any status</option>
              {options.statuses.map((o) => <option key={o}>{o}</option>)}
            </select>
          </>
        )}
        {hasFilters && <button className="btn ghost" onClick={clearFilters}>Clear</button>}
      </section>

      {loadError && <div className="banner" role="alert">{loadError} <button className="link" onClick={load}>Retry</button></div>}

      {loading && !patients.length ? (
        <p className="empty">Loading patients…</p>
      ) : patients.length === 0 && !loadError ? (
        <div className="empty">
          <p>{hasFilters ? "No patients match these filters." : "No patients admitted yet."}</p>
          {!hasFilters && options && <button className="btn primary" onClick={() => setFormFor("new")}>Add the first patient</button>}
        </div>
      ) : (
        <div className="table-wrap" aria-busy={loading}>
          <table>
            <thead>
              <tr>
                <th>Name</th><th>Age</th><th>Gender</th><th>Ward</th><th>Department</th>
                <th>Doctor</th><th>Admitted</th><th>Status</th><th className="act-col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((p) => (
                <tr key={p.id}>
                  <td data-label="Name" className="name">{p.name}</td>
                  <td data-label="Age">{p.age}</td>
                  <td data-label="Gender">{p.gender}</td>
                  <td data-label="Ward">{p.ward}</td>
                  <td data-label="Department">{p.department}</td>
                  <td data-label="Doctor">{p.doctor}</td>
                  <td data-label="Admitted">{fmtDate(p.admission_date)}</td>
                  <td data-label="Status"><span className={`pill ${p.status.toLowerCase()}`}>{p.status}</span></td>
                  <td className="row-actions">
                    {p.status === "Admitted" && <button className="btn small" onClick={() => discharge(p)}>Discharge</button>}
                    <button className="btn small" onClick={() => setFormFor(p)}>Edit</button>
                    <button className="btn small danger-text" onClick={() => setToDelete(p)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {formFor && options && (
        <PatientForm patient={formFor === "new" ? null : formFor} options={options} onSave={save} onClose={() => setFormFor(null)} />
      )}
      {toDelete && (
        <ConfirmDialog
          title="Delete patient?"
          message={`${toDelete.name}'s record will be permanently removed. This can't be undone.`}
          confirmLabel="Delete patient"
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
          busy={deleting}
        />
      )}
      {toast && <div className={`toast ${toast.type}`} role="status">{toast.text}</div>}
    </div>
  );
}
