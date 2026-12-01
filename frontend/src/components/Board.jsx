import { useState } from "react";
import { COLUMNS } from "../api";

export function Board({
  project,
  tasks,
  search,
  onSearch,
  onMove,
  onOpen,
  onCreate,
  onSaveProject,
  onDeleteProject,
  onError,
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(project.name);
  const [description, setDescription] = useState(project.description ?? "");

  function beginEdit() {
    setName(project.name);
    setDescription(project.description ?? "");
    setEditing(true);
  }

  async function save(event) {
    event.preventDefault();
    try {
      await onSaveProject({ name: name.trim(), description: description.trim() });
      setEditing(false);
    } catch (err) {
      onError(err.message);
    }
  }

  return (
    <section className="board">
      <header className="board-header">
        {editing ? (
          <form className="rename" onSubmit={save}>
            <input value={name} onChange={(event) => setName(event.target.value)} required maxLength={200} />
            <input
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Description"
            />
            <div className="row-actions">
              <button type="submit" disabled={!name.trim()}>
                Save
              </button>
              <button type="button" className="ghost" onClick={() => setEditing(false)}>
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div>
            <h2>{project.name}</h2>
            <p>{project.description || "No description yet."}</p>
          </div>
        )}
        <div className="header-actions">
          <input
            className="search"
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            placeholder="Search tasks"
            aria-label="Search tasks"
          />
          {!editing && (
            <>
              <button type="button" className="ghost" onClick={beginEdit}>
                Edit project
              </button>
              <button type="button" className="danger" onClick={onDeleteProject}>
                Delete
              </button>
              <button type="button" onClick={() => onCreate("todo")}>
                New task
              </button>
            </>
          )}
        </div>
      </header>

      <div className="columns">
        {COLUMNS.map((column) => (
          <Column
            key={column.id}
            column={column}
            tasks={tasks.filter((task) => task.status === column.id)}
            onDrop={(id) => {
              const task = tasks.find((item) => item.id === id);
              if (task) onMove(task, column.id);
            }}
            onOpen={onOpen}
            onCreate={() => onCreate(column.id)}
          />
        ))}
      </div>
    </section>
  );
}

function Column({ column, tasks, onDrop, onOpen, onCreate }) {
  const [over, setOver] = useState(false);

  function drop(event) {
    event.preventDefault();
    setOver(false);
    const id = Number(event.dataTransfer.getData("text/plain"));
    if (id) onDrop(id);
  }

  return (
    <section
      className={over ? "column over" : "column"}
      onDragOver={(event) => {
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={drop}
    >
      <header>
        <h3>{column.label}</h3>
        <span>{tasks.length}</span>
        <button type="button" className="icon" onClick={onCreate} aria-label={`Add task to ${column.label}`}>
          +
        </button>
      </header>
      <div className="cards">
        {tasks.length === 0 && <p className="drop-hint">Drop a task here</p>}
        {tasks.map((task) => (
          <article
            key={task.id}
            className="card"
            draggable
            onDragStart={(event) => {
              event.dataTransfer.setData("text/plain", String(task.id));
              event.dataTransfer.effectAllowed = "move";
            }}
            onClick={() => onOpen(task)}
          >
            <h4>{task.title}</h4>
            {task.description && <p>{task.description}</p>}
          </article>
        ))}
      </div>
    </section>
  );
}
