import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user, token, logout } = useAuth();
  const [workspaces, setWorkspaces] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });
  const navigate = useNavigate();

  useEffect(() => {
    fetchWorkspaces();
  }, []);

  const fetchWorkspaces = async () => {
    try {
      const res = await axios.get('/api/workspaces', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setWorkspaces(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const createWorkspace = async () => {
    try {
      const res = await axios.post('/api/workspaces', form, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setWorkspaces([...workspaces, res.data.workspace]);
      setShowCreate(false);
      setForm({ name: '', description: '' });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Navbar */}
      <div className="bg-gray-800 px-6 py-4 flex justify-between items-center border-b border-gray-700">
        <h1 className="text-xl font-bold text-indigo-400">TeamCollab</h1>
        <div className="flex items-center gap-4">
          <span className="text-gray-300">Hey, {user?.name} 👋</span>
          <button onClick={logout} className="text-sm text-red-400 hover:underline">Logout</button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-10">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold">Your Workspaces</h2>
          <button
            onClick={() => setShowCreate(true)}
            className="bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-lg text-sm font-semibold transition"
          >
            + New Workspace
          </button>
        </div>

        {/* Create Modal */}
        {showCreate && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
            <div className="bg-gray-800 p-6 rounded-xl w-full max-w-md">
              <h3 className="text-xl font-bold mb-4">Create Workspace</h3>
              <input
                type="text"
                placeholder="Workspace name"
                className="w-full bg-gray-700 text-white px-4 py-3 rounded-lg outline-none mb-3"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <input
                type="text"
                placeholder="Description (optional)"
                className="w-full bg-gray-700 text-white px-4 py-3 rounded-lg outline-none mb-4"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
              <div className="flex gap-3">
                <button
                  onClick={createWorkspace}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 py-2 rounded-lg font-semibold transition"
                >
                  Create
                </button>
                <button
                  onClick={() => setShowCreate(false)}
                  className="flex-1 bg-gray-700 hover:bg-gray-600 py-2 rounded-lg font-semibold transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Workspace List */}
        {workspaces.length === 0 ? (
          <div className="text-center text-gray-500 mt-20">
            <p className="text-xl">No workspaces yet</p>
            <p className="text-sm mt-2">Create one to get started!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {workspaces.map((ws) => (
              <div
                key={ws.id}
                onClick={() => navigate(`/workspace/${ws.id}`)}
                className="bg-gray-800 p-6 rounded-xl cursor-pointer hover:bg-gray-700 transition border border-gray-700 hover:border-indigo-500"
              >
                <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center text-xl font-bold mb-4">
                  {ws.name.charAt(0).toUpperCase()}
                </div>
                <h3 className="text-lg font-semibold">{ws.name}</h3>
                <p className="text-gray-400 text-sm mt-1">{ws.description || 'No description'}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;