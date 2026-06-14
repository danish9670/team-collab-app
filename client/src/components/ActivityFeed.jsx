import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

const ActivityFeed = ({ workspaceId }) => {
  const { token } = useAuth();
  const { socket } = useSocket();
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    fetchActivities();

    if (socket) {
      socket.on('new_activity', () => {
        fetchActivities();
      });
    }

    return () => {
      if (socket) socket.off('new_activity');
    };
  }, [workspaceId, socket]);

  const fetchActivities = async () => {
    try {
      const res = await axios.get(`/api/activities/${workspaceId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setActivities(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const getIcon = (action) => {
    if (action.includes('message')) return '💬';
    if (action.includes('joined')) return '🟢';
    if (action.includes('left')) return '🔴';
    if (action.includes('channel')) return '#';
    if (action.includes('task')) return '📋';
    return '📌';
  };

  const timeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  return (
    <div className="p-6 h-full overflow-y-auto">
      <h2 className="text-white text-xl font-bold mb-6">📊 Activity Feed</h2>

      {activities.length === 0 ? (
        <div className="text-center text-gray-500 mt-20">
          <p>No activity yet</p>
          <p className="text-sm mt-1">Start chatting or creating tasks!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {activities.map((activity) => (
            <div key={activity.id} className="flex items-start gap-3 bg-gray-800 p-4 rounded-xl border border-gray-700">
              <div className="w-9 h-9 bg-indigo-600 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0">
                {activity.userName?.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <p className="text-white text-sm">
                  <span className="font-semibold">{activity.userName}</span>
                  {' '}
                  <span className="text-gray-300">{activity.action}</span>
                  {' '}
                  <span className="text-lg">{getIcon(activity.action)}</span>
                </p>
                <p className="text-gray-500 text-xs mt-1">{timeAgo(activity.createdAt)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ActivityFeed;