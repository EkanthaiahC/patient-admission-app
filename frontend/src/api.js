const BASE = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    throw { message: "Cannot reach the server. Check your connection and try again." };
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw { message: data.error || "Request failed.", fieldErrors: data.errors || {} };
  }
  return data;
}

export const api = {
  options: () => request("/api/options"),
  list: (filters) => {
    const q = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => v && q.set(k, v));
    return request(`/api/patients?${q.toString()}`);
  },
  create: (body) => request("/api/patients", { method: "POST", body: JSON.stringify(body) }),
  update: (id, body) => request(`/api/patients/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  discharge: (id) => request(`/api/patients/${id}/discharge`, { method: "PATCH" }),
  remove: (id) => request(`/api/patients/${id}`, { method: "DELETE" }),
};
