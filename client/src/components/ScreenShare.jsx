import { useState, useEffect, useRef } from 'react';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';

const ScreenShare = ({ workspaceId, onClose }) => {
  const { socket } = useSocket();
  const { user } = useAuth();
  const [sharing, setSharing] = useState(false);
  const [viewers, setViewers] = useState([]);
  const [incomingShare, setIncomingShare] = useState(null);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const peerRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    if (!socket) return;

    socket.on('screen_share_started', (data) => {
      if (data.userId !== user.id) {
        setIncomingShare(data);
      }
    });

    socket.on('screen_share_stopped', () => {
      setIncomingShare(null);
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = null;
      }
    });

    socket.on('webrtc_offer', async (data) => {
      if (data.userId === user.id) return;
      const peer = createPeer(false);
      peerRef.current = peer;
      await peer.setRemoteDescription(new RTCSessionDescription(data.offer));
      const answer = await peer.createAnswer();
      await peer.setLocalDescription(answer);
      socket.emit('webrtc_answer', {
        answer,
        workspaceId,
        userId: user.id,
      });
    });

    socket.on('webrtc_answer', async (data) => {
      if (peerRef.current) {
        await peerRef.current.setRemoteDescription(new RTCSessionDescription(data.answer));
      }
    });

    socket.on('webrtc_ice_candidate', async (data) => {
      if (peerRef.current && data.userId !== user.id) {
        await peerRef.current.addIceCandidate(new RTCIceCandidate(data.candidate));
      }
    });

    return () => {
      socket.off('screen_share_started');
      socket.off('screen_share_stopped');
      socket.off('webrtc_offer');
      socket.off('webrtc_answer');
      socket.off('webrtc_ice_candidate');
    };
  }, [socket]);

  const createPeer = (initiator) => {
    const peer = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
    });

    peer.onicecandidate = (e) => {
      if (e.candidate) {
        socket.emit('webrtc_ice_candidate', {
          candidate: e.candidate,
          workspaceId,
          userId: user.id,
        });
      }
    };

    peer.ontrack = (e) => {
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = e.streams[0];
      }
    };

    return peer;
  };

  const startScreenShare = async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true,
      });

      streamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      const peer = createPeer(true);
      peerRef.current = peer;

      stream.getTracks().forEach(track => peer.addTrack(track, stream));

      const offer = await peer.createOffer();
      await peer.setLocalDescription(offer);

      socket.emit('webrtc_offer', { offer, workspaceId, userId: user.id });
      socket.emit('screen_share_started', {
        workspaceId,
        userId: user.id,
        userName: user.name,
      });

      setSharing(true);

      stream.getVideoTracks()[0].onended = () => {
        stopScreenShare();
      };
    } catch (err) {
      console.error('Screen share error:', err);
    }
  };

  const stopScreenShare = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    if (peerRef.current) {
      peerRef.current.close();
    }
    socket.emit('screen_share_stopped', { workspaceId, userId: user.id });
    setSharing(false);
    if (localVideoRef.current) localVideoRef.current.srcObject = null;
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-xl w-full max-w-4xl p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-white text-xl font-bold">🖥️ Screen Share</h2>
          <button
            onClick={() => { stopScreenShare(); onClose(); }}
            className="text-gray-400 hover:text-white text-2xl"
          >
            ×
          </button>
        </div>

        {/* Incoming share notification */}
        {incomingShare && !sharing && (
          <div className="bg-indigo-900 border border-indigo-500 p-3 rounded-lg mb-4 text-white text-sm">
            📺 <strong>{incomingShare.userName}</strong> is sharing their screen
          </div>
        )}

        {/* Video areas */}
        <div className="grid grid-cols-1 gap-4">
          {sharing && (
            <div>
              <p className="text-gray-400 text-xs mb-2">Your screen (sharing)</p>
              <video
                ref={localVideoRef}
                autoPlay
                muted
                className="w-full rounded-lg bg-black border border-gray-700"
              />
            </div>
          )}

          {incomingShare && (
            <div>
              <p className="text-gray-400 text-xs mb-2">
                {incomingShare.userName}'s screen
              </p>
              <video
                ref={remoteVideoRef}
                autoPlay
                className="w-full rounded-lg bg-black border border-gray-700"
              />
            </div>
          )}

          {!sharing && !incomingShare && (
            <div className="text-center py-16 text-gray-500">
              <p className="text-4xl mb-4">🖥️</p>
              <p>No one is sharing their screen</p>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="flex justify-center mt-6">
          {!sharing ? (
            <button
              onClick={startScreenShare}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl font-semibold transition"
            >
              🖥️ Start Sharing
            </button>
          ) : (
            <button
              onClick={stopScreenShare}
              className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-xl font-semibold transition"
            >
              ⏹️ Stop Sharing
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ScreenShare;