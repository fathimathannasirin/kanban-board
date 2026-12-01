const API = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

function errorMessage(data) {
  if (!data) return "Request failed";
  if (typeof data === "string") return data;
  if (typeof data.detail === "string") return data.detail;
  if (data.error?.message) return data.error.message;
  return Object.entries(data)
    .map(([key, value]) => {
      const text = Array.isArray(value) ? value.join(" ") : String(value);
      return `${key}: ${text}`;
    })
    .join(" ");
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
  } catch {
    throw new Error("Cannot reach the API. Start the Django server on port 8000.");
  }

  if (response.status === 204) return null;

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) throw new Error(errorMessage(data));
  return Array.isArray(data) || data === null ? data : (data.results ?? data);
}

export const COLUMNS = [
  { id: "todo", label: "To do" },
  { id: "in_progress", label: "In progress" },
  { id: "done", label: "Done" },
];

export const api = {
  projects: () => request("/api/projects/"),
  createProject: (body) =>
    request("/api/projects/", { method: "POST", body: JSON.stringify(body) }),
  updateProject: (id, body) =>
    request(`/api/projects/${id}/`, { method: "PATCH", body: JSON.stringify(body) }),
  deleteProject: (id) => request(`/api/projects/${id}/`, { method: "DELETE" }),
  tasks: (projectId) => request(`/api/tasks/?project_id=${projectId}`),
  createTask: (projectId, body) =>
    request(`/api/projects/${projectId}/tasks/`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  updateTask: (id, body) =>
    request(`/api/tasks/${id}/`, { method: "PATCH", body: JSON.stringify(body) }),
  deleteTask: (id) => request(`/api/tasks/${id}/`, { method: "DELETE" }),
};
