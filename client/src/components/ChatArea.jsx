import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import MessageInput from './MessageInput';

const ChatArea = ({ channel, workspaceId }) => {
  const { token, user } = useAuth();
  const { socket } = useSocket();
  const [messages, setMessages] = useState([]);
  const [typing, setTyping] = useState('');
  const [search, setSearch] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const bottomRef = useRef(null);

  const requestNotificationPermission = async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
  };

  const showNotification = (msg) => {
    if ('Notification' in window && Notification.permission === 'granted' && document.hidden) {
      new Notification(`${msg.senderName} in #${channel.name}`, {
        body: msg.text || '📎 Sent a file',
        icon: '/vite.svg',
      });
    }
  };

  useEffect(() => {
    requestNotificationPermission();
    fetchMessages();

    if (socket) {
      socket.emit('join_channel', channel.id);

      socket.on('receive_message', (msg) => {
        setMessages((prev) => [...prev, msg]);
        showNotification(msg);
      });

      socket.on('user_typing', (data) => {
        if (data.channelId === channel.id) {
          setTyping(`${data.userName} is typing...`);
          setTimeout(() => setTyping(''), 2000);
        }
      });
    }

    return () => {
      if (socket) {
        socket.off('receive_message');
        socket.off('user_typing');
      }
    };
  }, [channel, socket]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const res = await axios.get(`/api/messages/${channel.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessages(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const sendMessage = (data) => {
    if (!socket) return;
    if (!data.text?.trim() && !data.fileUrl) return;
    socket.emit('send_message', {
      channelId: channel.id,
      channelName: channel.name,
      text: data.text || '',
      fileUrl: data.fileUrl || null,
      fileName: data.fileName || null,
      fileType: data.fileType || null,
      senderId: user.id,
      senderName: user.name,
      workspaceId: workspaceId,
    });
  };

  const handleTyping = () => {
    if (!socket) return;
    socket.emit('typing', {
      channelId: channel.id,
      userName: user.name,
    });
  };

  const filteredMessages = search.trim()
    ? messages.filter(m =>
        m.text?.toLowerCase().includes(search.toLowerCase()) ||
        m.senderName.toLowerCase().includes(search.toLowerCase())
      )
    : messages;

  const highlightText = (text, query) => {
    if (!query.trim()) return text;
    const parts = text.split(new RegExp(`(${query})`, 'gi'));
    return parts.map((part, i) =>
      part.toLowerCase() === query.toLowerCase()
        ? <mark key={i} className="bg-yellow-400 text-black rounded px-0.5">{part}</mark>
        : part
    );
  };

  const renderFile = (msg) => {
    if (!msg.fileUrl) return null;
    const isImage = msg.fileType?.startsWith('image/');

    if (isImage) {
      return (
        <img
          src={msg.fileUrl}
          alt={msg.fileName}
          className="mt-2 max-w-xs rounded-lg border border-gray-600 cursor-pointer"
          onClick={() => window.open(msg.fileUrl, '_blank')}
        />
      );
    }

    return (
      <a
        href={msg.fileUrl}
        target="_blank"
        rel="noreferrer"
        className="mt-2 flex items-center gap-2 bg-gray-700 px-3 py-2 rounded-lg text-indigo-400 hover:text-indigo-300 text-sm transition"
      >
        📎 {msg.fileName}
      </a>
    );
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-700 bg-gray-800 flex justify-between items-center">
        <h3 className="text-white font-semibold"># {channel.name}</h3>
        <button
          onClick={() => { setShowSearch(!showSearch); setSearch(''); }}
          className="text-gray-400 hover:text-white text-sm transition"
        >
          🔍 Search
        </button>
      </div>

      {/* Search Bar */}
      {showSearch && (
        <div className="px-6 py-3 bg-gray-800 border-b border-gray-700">
          <input
            type="text"
            placeholder="Search messages..."
            className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg outline-none text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoFocus
          />
          {search && (
            <p className="text-gray-400 text-xs mt-1">
              {filteredMessages.length} result(s) found
            </p>
          )}
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {filteredMessages.length === 0 ? (
          <div className="text-center text-gray-500 mt-20">
            <p>{search ? 'No messages found' : 'No messages yet. Say hello! 👋'}</p>
          </div>
        ) : (
          filteredMessages.map((msg) => (
            <div key={msg.id} className="flex items-start gap-3">
              <div className="w-9 h-9 bg-indigo-600 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0">
                {msg.senderName?.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-white font-semibold text-sm">{msg.senderName}</span>
                  <span className="text-gray-500 text-xs">
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                {msg.text && (
                  <p className="text-gray-300 text-sm">{highlightText(msg.text, search)}</p>
                )}
                {renderFile(msg)}
              </div>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {/* Typing indicator */}
      {typing && (
        <div className="px-6 py-1 text-gray-400 text-xs italic">{typing}</div>
      )}

      {/* Input */}
      <MessageInput onSend={sendMessage} onTyping={handleTyping} channelName={channel.name} />
    </div>
  );
};

export default ChatArea;