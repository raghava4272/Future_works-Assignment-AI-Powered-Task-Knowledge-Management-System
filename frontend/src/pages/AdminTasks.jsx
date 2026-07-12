import { useState, useEffect } from "react";
import api from "../api/axios";

export default function AdminTasks() {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ title: "", description: "", assigned_to: "" });
  const [statusFilter, setStatusFilter] = useState("");
  const [assignedFilter, setAssignedFilter] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchTasks = async () => {
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (assignedFilter) params.assigned_to = assignedFilter;
      const res = await api.get("/tasks", { params });
      setTasks(res.data);
    } catch {
      // ignore
    }
  };

  // Fetch all users to populate the assign dropdown
  const fetchUsers = async () => {
    try {
      // We derive user list from existing tasks for simplicity;
      // in a richer app you'd have a /users endpoint.
      // For now, use a register call pattern — handled below.
      setUsers([]);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchTasks();
    fetchUsers();
  }, [statusFilter, assignedFilter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    try {
      await api.post("/tasks", {
        title: form.title,
        description: form.description,
        assigned_to: parseInt(form.assigned_to),
      });
      setMessage("Task created and assigned.");
      setForm({ title: "", description: "", assigned_to: "" });
      fetchTasks();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to create task");
    }
  };

  const statusBadge = (s) => (
    <span className={`badge ${s === "completed" ? "badge-success" : "badge-pending"}`}>
      {s}
    </span>
  );

  return (
    <div className="page-content">
      <div className="page-header">
        <h1 className="page-title">Task Management</h1>
        <p className="page-subtitle">Create, assign, and monitor all tasks</p>
      </div>

      <div className="card">
        <h2 className="card-title">Create New Task</h2>
        <form onSubmit={handleCreate} className="task-form">
          <div className="form-row">
            <div className="field-group">
              <label htmlFor="task-title" className="field-label">Title</label>
              <input
                id="task-title"
                className="field-input"
                placeholder="Task title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>
            <div className="field-group">
              <label htmlFor="task-assignee" className="field-label">Assign to User ID</label>
              <input
                id="task-assignee"
                type="number"
                className="field-input"
                placeholder="User ID"
                value={form.assigned_to}
                onChange={(e) => setForm({ ...form, assigned_to: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="field-group">
            <label htmlFor="task-desc" className="field-label">Description</label>
            <textarea
              id="task-desc"
              className="field-input field-textarea"
              placeholder="Optional description..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          {message && <div className="alert alert-success">{message}</div>}
          {error && <div className="alert alert-error">{error}</div>}

          <button id="create-task-submit" type="submit" className="btn btn-primary">
            Create & Assign Task
          </button>
        </form>
      </div>

      <div className="filters-bar">
        <h2 className="section-title">All Tasks</h2>
        <div className="filter-controls">
          <select
            id="filter-status"
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
          </select>
          <input
            id="filter-assigned"
            type="number"
            className="filter-input"
            placeholder="Filter by User ID"
            value={assignedFilter}
            onChange={(e) => setAssignedFilter(e.target.value)}
          />
        </div>
      </div>

      <div className="card">
        {tasks.length === 0 ? (
          <p className="empty-state">No tasks found.</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Status</th>
                <th>Assigned To</th>
                <th>Created By</th>
                <th>Created At</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((t) => (
                <tr key={t.id}>
                  <td className="mono">{t.id}</td>
                  <td>{t.title}</td>
                  <td>{statusBadge(t.status)}</td>
                  <td className="mono">#{t.assigned_to}</td>
                  <td className="mono">#{t.created_by}</td>
                  <td className="muted">{new Date(t.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
