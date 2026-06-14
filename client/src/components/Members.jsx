import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

const Members = ({ workspaceId }) => {
  const { token, user } = useAuth();
  const { onlineUsers } = useSocket();
  const [members, setMembers] = useState([]);
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMembers();
  }, [workspaceId]);

  const fetchMembers = async () => {
    try {
      const res = await axios.get(`/api/members/${workspaceId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMembers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const inviteMember = async () => {
    if (!email.trim()) return;
    setMessage('');
    setError('');
    try {
      const res = await axios.post(`/api/members/${workspaceId}/invite`, { email }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessage(res.data.message);
      setEmail('');
      fetchMembers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to invite');
    }
  };

  const removeMember = async (memberId) => {
    try {
      await axios.delete(`/api/members/${workspaceId}/remove/${memberId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMembers(members.filter(m => m.id !== memberId));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to remove');
    }
  };

  const isOnline = (userId) => onlineUsers.some(u => u.id === userId);

  return (
    <div className="p-6 h-full overflow-y-auto">
      <h2 className="text-white text-xl font-bold mb-6">👥 Members</h2>

      {/* Invite */}
      <div className="bg-gray-800 p-4 rounded-xl mb-6 border border-gray-700">
        <h3 className="text-white font-semibold mb-3">Invite Member</h3>
        <div className="flex gap-3">
          <input
            type="email"
            placeholder="Enter email address"
            className="flex-1 bg-gray-700 text-white px-4 py-2 rounded-lg outline-none text-sm"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && inviteMember()}
          />
          <button
            onClick={inviteMember}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition"
          >
            Invite
          </button>
        </div>
        {message && <p className="text-green-400 text-xs mt-2">{message}</p>}
        {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
      </div>

      {/* Members List */}
      <div className="space-y-3">
        {members.map((member) => (
          <div key={member.id} className="flex items-center justify-between bg-gray-800 p-4 rounded-xl border border-gray-700">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white font-bold">
                  {member.name?.charAt(0).toUpperCase()}
                </div>
                <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-gray-800 ${isOnline(member.id) ? 'bg-green-400' : 'bg-gray-500'}`} />
              </div>
              <div>
                <p className="text-white font-semibold text-sm">{member.name}</p>
                <p className="text-gray-400 text-xs">{member.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className={`text-xs px-2 py-1 rounded-full ${isOnline(member.id) ? 'bg-green-900 text-green-400' : 'bg-gray-700 text-gray-400'}`}>
                {isOnline(member.id) ? 'Online' : 'Offline'}
              </span>
              {member.id !== user?.id && (
                <button
                  onClick={() => removeMember(member.id)}
                  className="text-red-400 text-xs hover:underline"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Members;