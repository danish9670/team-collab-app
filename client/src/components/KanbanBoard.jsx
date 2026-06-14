import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const COLUMNS = [
  { id: 'todo', label: 'To Do', color: 'bg-gray-600' },
  { id: 'inprogress', label: 'In Progress', color: 'bg-yellow-600' },
  { id: 'done', label: 'Done', color: 'bg-green-600' },
];

const KanbanBoard = ({ workspaceId }) => {
  const { token } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', status: 'todo' });
  const [dragging, setDragging] = useState(null);

  useEffect(() => {
    fetchTasks();
  }, [workspaceId]);

  const fetchTasks = async () => {
    try {
      const res = await axios.get(`/api/tasks/${workspaceId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTasks(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const createTask = async () => {
    if (!form.title.trim()) return;
    try {
      const res = await axios.post('/api/tasks', { ...form, workspaceId }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTasks([...tasks, res.data]);
      setForm({ title: '', description: '', status: 'todo' });
      setShowCreate(false);
    } catch (err) {
      console.error(err);
    }
  };

  const updateStatus = async (taskId, newStatus) => {
    try {
      const res = await axios.patch(`/api/tasks/${taskId}`, { status: newStatus }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTasks(tasks.map(t => t.id === taskId ? res.data : t));
    } catch (err) {
      console.error(err);
    }
  };

  const deleteTask = async (taskId) => {
    try {
      await axios.delete(`/api/tasks/${taskId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTasks(tasks.filter(t => t.id !== taskId));
    } catch (err) {
      console.error(err);
    }
  };

  const handleDragStart = (task) => setDragging(task);

  const handleDrop = (status) => {
    if (dragging && dragging.status !== status) {
      updateStatus(dragging.id, status);
    }
    setDragging(null);
  };

  return (
    <div className="p-6 h-full overflow-y-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-white text-xl font-bold">Kanban Board</h2>
        <button
          onClick={() => setShowCreate(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition"
        >
          + Add Task
        </button>
      </div>

      {/* Create Task Modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-6 rounded-xl w-full max-w-md">
            <h3 className="text-white text-lg font-bold mb-4">New Task</h3>
            <input
              type="text"
              placeholder="Task title"
              className="w-full bg-gray-700 text-white px-4 py-3 rounded-lg outline-none mb-3"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <textarea
              placeholder="Description (optional)"
              className="w-full bg-gray-700 text-white px-4 py-3 rounded-lg outline-none mb-3 resize-none"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <select
              className="w-full bg-gray-700 text-white px-4 py-3 rounded-lg outline-none mb-4"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="todo">To Do</option>
              <option value="inprogress">In Progress</option>
              <option value="done">Done</option>
            </select>
            <div className="flex gap-3">
              <button onClick={createTask} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg font-semibold transition">
                Create
              </button>
              <button onClick={() => setShowCreate(false)} className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2 rounded-lg font-semibold transition">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Kanban Columns */}
      <div className="grid grid-cols-3 gap-4">
        {COLUMNS.map((col) => (
          <div
            key={col.id}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => handleDrop(col.id)}
            className="bg-gray-800 rounded-xl p-4 min-h-64"
          >
            <div className={`${col.color} text-white text-xs font-bold px-3 py-1 rounded-full inline-block mb-4`}>
              {col.label}
            </div>
            <div className="space-y-3">
              {tasks.filter(t => t.status === col.id).map((task) => (
                <div
                  key={task.id}
                  draggable
                  onDragStart={() => handleDragStart(task)}
                  className="bg-gray-700 p-3 rounded-lg cursor-grab active:cursor-grabbing border border-gray-600 hover:border-indigo-500 transition"
                >
                  <p className="text-white text-sm font-semibold">{task.title}</p>
                  {task.description && (
                    <p className="text-gray-400 text-xs mt-1">{task.description}</p>
                  )}
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-gray-500 text-xs">{task.createdByName}</span>
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="text-red-400 text-xs hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default KanbanBoard;