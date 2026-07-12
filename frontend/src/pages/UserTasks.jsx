import { useState, useEffect } from "react";
import api from "../api/axios";

export default function UserTasks() {
  const [tasks, setTasks] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [updating, setUpdating] = useState(null);
  const [message, setMessage] = useState("");

  const fetchTasks = async () => {
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      const res = await api.get("/tasks", { params });
      setTasks(res.data);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [statusFilter]);

  const markComplete = async (taskId) => {
    setUpdating(taskId);
    setMessage("");
    try {
      await api.patch(`/tasks/${taskId}/status`, { status: "completed" });
      setMessage("Task marked as completed!");
      fetchTasks();
    } catch (err) {
      setMessage(err.response?.data?.detail || "Update failed");
    } finally {
      setUpdating(null);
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
        <h1 className="page-title">My Tasks</h1>
        <p className="page-subtitle">View and manage your assigned tasks</p>
      </div>

      <div className="filters-bar">
        <h2 className="section-title">Tasks ({tasks.length})</h2>
        <div className="filter-controls">
          <select
            id="user-filter-status"
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      {message && <div className="alert alert-success">{message}</div>}

      <div className="tasks-grid">
        {tasks.length === 0 ? (
          <div className="card"><p className="empty-state">No tasks assigned to you yet.</p></div>
        ) : (
          tasks.map((task) => (
            <div key={task.id} className={`task-card ${task.status === "completed" ? "task-completed" : ""}`}>
              <div className="task-card-header">
                <span className="task-id">#{task.id}</span>
                {statusBadge(task.status)}
              </div>
              <h3 className="task-title">{task.title}</h3>
              {task.description && (
                <p className="task-description">{task.description}</p>
              )}
              <div className="task-meta">
                <span className="muted">Created {new Date(task.created_at).toLocaleDateString()}</span>
              </div>
              {task.status === "pending" && (
                <button
                  id={`complete-task-${task.id}`}
                  className="btn btn-success btn-full"
                  onClick={() => markComplete(task.id)}
                  disabled={updating === task.id}
                >
                  {updating === task.id ? <span className="spinner" /> : "✓ Mark as Complete"}
                </button>
              )}
              {task.status === "completed" && (
                <div className="task-done-label">✓ Completed</div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
