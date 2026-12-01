import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "./api";
import { Board } from "./components/Board";
import { Sidebar } from "./components/Sidebar";
import { TaskDialog } from "./components/TaskDialog";

export default function App() {
  const [projects, setProjects] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dialog, setDialog] = useState(null);

  const selected = projects.find((project) => project.id === selectedId) ?? null;

  const loadProjects = useCallback(async () => {
    const list = await api.projects();
    setProjects(list);
    setSelectedId((current) =>
      list.some((project) => project.id === current) ? current : (list[0]?.id ?? null),
    );
    return list;
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    loadProjects()
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [loadProjects]);

  useEffect(() => {
    let cancelled = false;
    setTasks([]);
    if (!selectedId) return undefined;
    api
      .tasks(selectedId)
      .then((list) => {
        if (!cancelled) setTasks(list);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedId]);

  const visibleTasks = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return tasks;
    return tasks.filter((task) =>
      `${task.title} ${task.description ?? ""}`.toLowerCase().includes(query),
    );
  }, [tasks, search]);

  async function createProject(body) {
    setError("");
    const project = await api.createProject(body);
    setProjects((current) => [project, ...current.filter((item) => item.id !== project.id)]);
    setSelectedId(project.id);
  }

  async function saveProject(body) {
    setError("");
    const project = await api.updateProject(selectedId, body);
    setProjects((current) => current.map((item) => (item.id === project.id ? project : item)));
  }

  async function removeProject() {
    if (!selected || !window.confirm(`Delete “${selected.name}” and its tasks?`)) return;
    setError("");
    await api.deleteProject(selected.id);
    setProjects((current) => current.filter((item) => item.id !== selected.id));
    setSelectedId((current) => {
      const remaining = projects.filter((item) => item.id !== selected.id);
      return current === selected.id ? (remaining[0]?.id ?? null) : current;
    });
  }

  async function saveTask(body) {
    setError("");
    if (dialog?.task) {
      const updated = await api.updateTask(dialog.task.id, body);
      setTasks((current) => current.map((task) => (task.id === updated.id ? updated : task)));
    } else {
      const created = await api.createTask(selectedId, body);
      setTasks((current) => [created, ...current]);
    }
    setDialog(null);
  }

  async function removeTask(task) {
    if (!window.confirm(`Delete “${task.title}”?`)) return;
    setError("");
    await api.deleteTask(task.id);
    setTasks((current) => current.filter((item) => item.id !== task.id));
    setDialog(null);
  }

  async function moveTask(task, status) {
    if (task.status === status) return;
    const previous = tasks;
    setTasks((current) =>
      current.map((item) => (item.id === task.id ? { ...item, status } : item)),
    );
    try {
      const updated = await api.updateTask(task.id, { status });
      setTasks((current) => current.map((item) => (item.id === task.id ? updated : item)));
    } catch (err) {
      setTasks(previous);
      setError(err.message);
    }
  }

  return (
    <div className="app">
      <Sidebar
        projects={projects}
        selectedId={selectedId}
        loading={loading}
        onSelect={(id) => {
          setSearch("");
          setTasks([]);
          setSelectedId(id);
        }}
        onCreate={createProject}
        onError={setError}
      />
      <main className="workspace">
        {error && (
          <div className="banner" role="alert">
            <span>{error}</span>
            <button type="button" onClick={() => setError("")}>
              Dismiss
            </button>
          </div>
        )}
        {selected ? (
          <Board
            key={selected.id}
            project={selected}
            tasks={visibleTasks}
            search={search}
            onSearch={setSearch}
            onMove={moveTask}
            onOpen={(task) => setDialog({ task })}
            onCreate={(status) => setDialog({ status })}
            onSaveProject={saveProject}
            onDeleteProject={removeProject}
            onError={setError}
          />
        ) : (
          <section className="empty-board">
            <h1>Start a project</h1>
            <p>Create a project in the sidebar, then add tasks and drag them across the board.</p>
          </section>
        )}
      </main>
      {dialog && (
        <TaskDialog
          task={dialog.task}
          status={dialog.status}
          onClose={() => setDialog(null)}
          onSave={saveTask}
          onDelete={dialog.task ? () => removeTask(dialog.task) : null}
          onError={setError}
        />
      )}
    </div>
  );
}
