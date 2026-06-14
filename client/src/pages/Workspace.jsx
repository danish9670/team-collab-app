import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import Sidebar from '../components/Sidebar';
import ChatArea from '../components/ChatArea';
import KanbanBoard from '../components/KanbanBoard';
import ActivityFeed from '../components/ActivityFeed';
import Members from '../components/Members';
import ScreenShare from '../components/ScreenShare';

const Workspace = () => {
  const { id } = useParams();
  const { token } = useAuth();
  const { socket } = useSocket();
  const navigate = useNavigate();
  const [workspace, setWorkspace] = useState(null);
  const [channels, setChannels] = useState([]);
  const [activeChannel, setActiveChannel] = useState(null);
  const [activeTab, setActiveTab] = useState('chat');
  const [showScreenShare, setShowScreenShare] = useState(false);

  useEffect(() => {
    fetchWorkspace();
  }, [id]);

  useEffect(() => {
    if (socket && id) {
      socket.emit('join_workspace', id);
    }
  }, [socket, id]);

  const fetchWorkspace = async () => {
    try {
      const res = await axios.get(`/api/workspaces/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setWorkspace(res.data.workspace);
      setChannels(res.data.channels);
      if (res.data.channels.length > 0) {
        setActiveChannel(res.data.channels[0]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const addChannel = (newChannel) => {
    setChannels([...channels, newChannel]);
  };

  if (!workspace) return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center text-white">
      Loading...
    </div>
  );

  return (
    <div className="h-screen bg-gray-900 flex overflow-hidden">
      <Sidebar
        workspace={workspace}
        channels={channels}
        activeChannel={activeChannel}
        setActiveChannel={setActiveChannel}
        addChannel={addChannel}
        onBack={() => navigate('/dashboard')}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Tabs */}
        <div className="flex border-b border-gray-700 bg-gray-800 justify-between items-center">
          <div className="flex">
            {['chat', 'kanban', 'activity', 'members'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-5 py-3 text-sm font-semibold transition capitalize ${
                  activeTab === tab
                    ? 'text-white border-b-2 border-indigo-500'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {tab === 'chat' && '💬 '}
                {tab === 'kanban' && '📋 '}
                {tab === 'activity' && '📊 '}
                {tab === 'members' && '👥 '}
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
          {/* Screen Share Button */}
          <button
            onClick={() => setShowScreenShare(true)}
            className="mr-4 bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg text-sm font-semibold transition"
          >
            🖥️ Screen Share
          </button>
        </div>

        {/* Content */}
        {activeTab === 'chat' ? (
          activeChannel ? (
            <ChatArea channel={activeChannel} workspaceId={id} />
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              Select a channel to start chatting
            </div>
          )
        ) : activeTab === 'kanban' ? (
          <KanbanBoard workspaceId={id} />
        ) : activeTab === 'activity' ? (
          <ActivityFeed workspaceId={id} />
        ) : (
          <Members workspaceId={id} />
        )}
      </div>

      {/* Screen Share Modal */}
      {showScreenShare && (
        <ScreenShare
          workspaceId={id}
          onClose={() => setShowScreenShare(false)}
        />
      )}
    </div>
  );
};

export default Workspace;