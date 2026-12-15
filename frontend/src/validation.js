export const todayStr = () => {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
};

const NAME_RE = /^[A-Za-z]+(?: [A-Za-z]+)*$/;

export function validatePatient(f, options) {
  const e = {};
  const name = (f.name || "").trim().replace(/\s+/g, " ");
  if (!name) e.name = "Name is required.";
  else if (!NAME_RE.test(name)) e.name = "Name must contain letters only.";

  if (f.age === "" || f.age === null || f.age === undefined) e.age = "Age is required.";
  else if (!/^\d+$/.test(String(f.age))) e.age = "Age must be a whole number.";
  else if (Number(f.age) < 0 || Number(f.age) > 120) e.age = "Age must be between 0 and 120.";

  const selects = [
    ["gender", "genders"],
    ["ward", "wards"],
    ["department", "departments"],
    ["doctor", "doctors"],
  ];
  selects.forEach(([k, listKey]) => {
    if (!f[k]) e[k] = `${k[0].toUpperCase() + k.slice(1)} is required.`;
    else if (!options[listKey].includes(f[k])) e[k] = `Select a valid ${k} from the list.`;
  });

  if (!f.admission_date) e.admission_date = "Admission date is required.";
  else if (f.admission_date > todayStr()) e.admission_date = "Admission date cannot be in the future.";

  return e;
}
