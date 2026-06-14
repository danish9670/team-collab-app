import { db } from '../config/db.js';

const onlineUsers = new Map();

const logActivity = (workspaceId, userId, userName, action) => {
  db.activities.push({
    id: Date.now().toString(),
    workspaceId,
    userId,
    userName,
    action,
    createdAt: new Date(),
  });
};

export const initSocket = (io) => {
  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    socket.on('user_online', (userData) => {
      onlineUsers.set(socket.id, userData);
      io.emit('online_users', Array.from(onlineUsers.values()));
      if (userData.workspaceId) {
        logActivity(userData.workspaceId, userData.id, userData.name, 'joined the workspace');
        io.emit('new_activity');
      }
    });

    socket.on('join_workspace', (workspaceId) => {
      socket.join(`workspace_${workspaceId}`);
    });

    socket.on('join_channel', (channelId) => {
      socket.join(channelId);
    });

    socket.on('send_message', (data) => {
      const message = {
        id: Date.now().toString(),
        channelId: data.channelId,
        channelName: data.channelName,
        text: data.text || '',
        fileUrl: data.fileUrl || null,
        fileName: data.fileName || null,
        fileType: data.fileType || null,
        senderId: data.senderId,
        senderName: data.senderName,
        workspaceId: data.workspaceId,
        createdAt: new Date(),
      };
      db.messages.push(message);
      io.to(data.channelId).emit('receive_message', message);
      logActivity(data.workspaceId, data.senderId, data.senderName, `sent a message in #${data.channelName}`);
      io.emit('new_activity');
    });

    socket.on('typing', (data) => {
      socket.to(data.channelId).emit('user_typing', {
        userName: data.userName,
        channelId: data.channelId,
      });
    });

    // WebRTC Screen Share
    socket.on('screen_share_started', (data) => {
      socket.to(`workspace_${data.workspaceId}`).emit('screen_share_started', data);
    });

    socket.on('screen_share_stopped', (data) => {
      socket.to(`workspace_${data.workspaceId}`).emit('screen_share_stopped', data);
    });

    socket.on('webrtc_offer', (data) => {
      socket.to(`workspace_${data.workspaceId}`).emit('webrtc_offer', data);
    });

    socket.on('webrtc_answer', (data) => {
      socket.to(`workspace_${data.workspaceId}`).emit('webrtc_answer', data);
    });

    socket.on('webrtc_ice_candidate', (data) => {
      socket.to(`workspace_${data.workspaceId}`).emit('webrtc_ice_candidate', data);
    });

    socket.on('disconnect', () => {
      const userData = onlineUsers.get(socket.id);
      if (userData?.workspaceId) {
        logActivity(userData.workspaceId, userData.id, userData.name, 'left the workspace');
        io.emit('new_activity');
      }
      onlineUsers.delete(socket.id);
      io.emit('online_users', Array.from(onlineUsers.values()));
      console.log(`User disconnected: ${socket.id}`);
    });
  });
};