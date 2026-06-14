import { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

const Sidebar = ({ workspace, channels, activeChannel, setActiveChannel, addChannel, onBack }) => {
  const { token, user, logout } = useAuth();
  const { onlineUsers } = useSocket();
  const [showCreate, setShowCreate] = useState(false);
  const [channelName, setChannelName] = useState('');

  const isOnline = (userId) => onlineUsers.some(u => u.id === userId);

  const createChannel = async () => {
    if (!channelName.trim()) return;
    try {
      const res = await axios.post('/api/channels', {
        name: channelName,
        workspaceId: workspace.id,
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      addChannel(res.data);
      setChannelName('');
      setShowCreate(false);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="w-64 bg-gray-800 h-full flex flex-col border-r border-gray-700">
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        <button onClick={onBack} className="text-gray-400 hover:text-white text-sm mb-2">
          ← Back
        </button>
        <h2 className="text-white font-bold text-lg truncate">{workspace.name}</h2>
      </div>

      {/* Channels */}
      <div className="flex-1 overflow-y-auto p-3">
        <div className="flex justify-between items-center mb-2">
          <span className="text-gray-400 text-xs uppercase font-semibold tracking-wider">Channels</span>
          <button
            onClick={() => setShowCreate(true)}
            className="text-gray-400 hover:text-white text-lg leading-none"
          >
            +
          </button>
        </div>

        {channels.map((ch) => (
          <div
            key={ch.id}
            onClick={() => setActiveChannel(ch)}
            className={`px-3 py-2 rounded-lg cursor-pointer text-sm mb-1 transition ${
              activeChannel?.id === ch.id
                ? 'bg-indigo-600 text-white'
                : 'text-gray-300 hover:bg-gray-700'
            }`}
          >
            # {ch.name}
          </div>
        ))}

        {showCreate && (
          <div className="mt-3 bg-gray-700 p-3 rounded-lg">
            <input
              type="text"
              placeholder="Channel name"
              className="w-full bg-gray-600 text-white px-3 py-2 rounded-lg text-sm outline-none mb-2"
              value={channelName}
              onChange={(e) => setChannelName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && createChannel()}
            />
            <div className="flex gap-2">
              <button
                onClick={createChannel}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-1 rounded text-sm transition"
              >
                Create
              </button>
              <button
                onClick={() => setShowCreate(false)}
                className="flex-1 bg-gray-600 hover:bg-gray-500 text-white py-1 rounded text-sm transition"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* User Footer */}
      <div className="p-4 border-t border-gray-700 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="relative">
            <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-sm font-bold text-white">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-gray-800 ${isOnline(user?.id) ? 'bg-green-400' : 'bg-gray-500'}`} />
          </div>
          <span className="text-gray-300 text-sm truncate">{user?.name}</span>
        </div>
        <button onClick={logout} className="text-red-400 text-xs hover:underline">Out</button>
      </div>
    </div>
  );
};

export default Sidebar;