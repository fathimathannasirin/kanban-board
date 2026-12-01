import { useState } from "react";

export function Sidebar({ projects, selectedId, loading, onSelect, onCreate, onError }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    setSaving(true);
    try {
      await onCreate({ name: trimmed, description: description.trim() });
      setName("");
      setDescription("");
    } catch (err) {
      onError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="mark" aria-hidden="true" />
        <div>
          <p className="eyebrow">Studio board</p>
          <h1>Kanban</h1>
        </div>
      </div>

      <form className="project-form" onSubmit={submit}>
        <label>
          New project
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Project name"
            maxLength={200}
          />
        </label>
        <label>
          Description
          <input
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Optional"
          />
        </label>
        <button type="submit" disabled={saving || !name.trim()}>
          {saving ? "Creating…" : "Create project"}
        </button>
      </form>

      <nav className="project-list" aria-label="Projects">
        {loading && <p className="muted">Loading projects…</p>}
        {!loading && projects.length === 0 && <p className="muted">No projects yet.</p>}
        {projects.map((project) => (
          <button
            key={project.id}
            type="button"
            className={project.id === selectedId ? "project active" : "project"}
            onClick={() => onSelect(project.id)}
          >
            <strong>{project.name}</strong>
            {project.description && <span>{project.description}</span>}
          </button>
        ))}
      </nav>
    </aside>
  );
}
