import { useState, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const MessageInput = ({ onSend, onTyping, channelName }) => {
  const { token } = useAuth();
  const [text, setText] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const handleSend = () => {
    if (!text.trim()) return;
    onSend({ text });
    setText('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await axios.post('/api/upload', formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      onSend({
        text: '',
        fileUrl: res.data.url,
        fileName: res.data.fileName,
        fileType: res.data.fileType,
      });
    } catch (err) {
      console.error('Upload failed:', err);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="px-6 py-4 border-t border-gray-700 bg-gray-800">
      <div className="flex items-center gap-3 bg-gray-700 rounded-xl px-4 py-3">
        {/* File Upload Button */}
        <button
          onClick={() => fileRef.current.click()}
          disabled={uploading}
          className="text-gray-400 hover:text-white transition text-xl"
          title="Attach file"
        >
          {uploading ? '⏳' : '📎'}
        </button>
        <input
          type="file"
          ref={fileRef}
          onChange={handleFileUpload}
          className="hidden"
          accept="image/*,.pdf,.doc,.docx,.txt"
        />

        <input
          type="text"
          placeholder={`Message #${channelName}`}
          className="flex-1 bg-transparent text-white outline-none text-sm placeholder-gray-400"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            onTyping();
          }}
          onKeyDown={handleKeyDown}
        />
        <button
          onClick={handleSend}
          disabled={!text.trim()}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white px-4 py-1.5 rounded-lg text-sm font-semibold transition"
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default MessageInput;