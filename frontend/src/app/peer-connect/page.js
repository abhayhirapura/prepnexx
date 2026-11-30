'use client';

import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { socketUrl } from '@/utils/api';
import { Video, VideoOff, Mic, MicOff, PhoneOff, Share2, Users, Send, Code2, Sparkles, MessageSquare } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function PeerConnectPage() {
  const { user, getToken } = useAuth();
  const [error, setError] = useState(null);
  const initiatorRef = useRef(false);
  const waitingCandidates = useRef([]);
  const [matchStatus, setMatchStatus] = useState('idle'); // idle, searching, matched
  const [topic, setTopic] = useState('Full Stack & DSA Practice');
  const [roomId, setRoomId] = useState('');
  const [partnerName, setPartnerName] = useState('Connecting peer...');
  
  // Media controls
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [code, setCode] = useState('// Collaborative Code Editor\n// Start pair programming together in real-time!\n\nfunction twoSum(nums, target) {\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const complement = target - nums[i];\n    if (map.has(complement)) {\n      return [map.get(complement), i];\n    }\n    map.set(nums[i], i);\n  }\n  return [];\n}\n');

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const socketRef = useRef(null);
  const peerConnectionRef = useRef(null);
  const localStreamRef = useRef(null);

  // WebRTC ICE Servers
  const rtcConfig = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' }
    ]
  };

  useEffect(() => {
    if (!user) return;
    const socket = io(socketUrl(), {
      auth: callback => getToken({ skipCache: true }).then(token => callback({ token })).catch(() => callback({}))
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setError(null);
    });

    socket.on('connect_error', error => setError(error.message || 'Peer signaling is unavailable.'));
    socket.on('peer-left', () => {
      cleanupMedia();
      setMatchStatus('idle');
      setRoomId('');
    });

    socket.on('matchmaking-queued', () => {
      setMatchStatus('searching');
    });

    socket.on('peer-matched', async (data) => {
      setRoomId(data.roomId);
      setPartnerName(data.partnerName);
      setMatchStatus('matched');
      initiatorRef.current = data.initiator;
      await setupWebRTC(data.roomId);
    });

    const applyRemoteDescription = async description => {
      const connection = peerConnectionRef.current;
      await connection.setRemoteDescription(description);
      for (const candidate of waitingCandidates.current.splice(0)) await connection.addIceCandidate(candidate);
    };
    const signal = handler => async data => {
      if (!peerConnectionRef.current) return;
      try {
        await handler(data);
      } catch {
        setError('Unable to establish the peer media connection.');
      }
    };
    socket.on('peers-ready', signal(async ({ roomId }) => {
      if (!initiatorRef.current) return;
      initiatorRef.current = false;
      const pc = peerConnectionRef.current;
      await pc.setLocalDescription(await pc.createOffer());
      socket.emit('webrtc-offer', { roomId, offer: pc.localDescription });
    }));
    socket.on('webrtc-offer', signal(async ({ roomId, offer }) => {
      await applyRemoteDescription(offer);
      const pc = peerConnectionRef.current;
      await pc.setLocalDescription(await pc.createAnswer());
      socket.emit('webrtc-answer', { roomId, answer: pc.localDescription });
    }));
    socket.on('webrtc-answer', signal(({ answer }) => applyRemoteDescription(answer)));
    socket.on('webrtc-ice-candidate', signal(async ({ candidate }) => {
      if (!candidate) return;
      if (peerConnectionRef.current.remoteDescription) await peerConnectionRef.current.addIceCandidate(candidate);
      else waitingCandidates.current.push(candidate);
    }));

    socket.on('code-update', (data) => {
      setCode(data.code);
    });

    socket.on('peer-chat-broadcast', (msg) => {
      setChatMessages(prev => [...prev, msg]);
    });

    return () => {
      socket.disconnect();
      cleanupMedia();
    };
  }, [user?.clerkId, getToken]);

  const cleanupMedia = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
    }
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
      waitingCandidates.current = [];
    }
  };

  const setupWebRTC = async (currentRoomId) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      localStreamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      const pc = new RTCPeerConnection(rtcConfig);
      peerConnectionRef.current = pc;

      // Add local stream tracks to PeerConnection
      stream.getTracks().forEach(track => pc.addTrack(track, stream));

      // Handle incoming remote track
      pc.ontrack = (event) => {
        if (remoteVideoRef.current && event.streams[0]) {
          remoteVideoRef.current.srcObject = event.streams[0];
        }
      };

      // Handle ICE candidates
      pc.onicecandidate = (event) => {
        if (event.candidate && socketRef.current) {
          socketRef.current.emit('webrtc-ice-candidate', {
            roomId: currentRoomId,
            candidate: event.candidate
          });
        }
      };

      socketRef.current?.emit('peer-ready', { roomId: currentRoomId });
    } catch {
      setError('Camera or microphone access is unavailable. Check your browser permissions.');
    }
  };

  const startMatchmaking = () => {
    if (!socketRef.current?.connected) {
      setError('Peer signaling is disconnected. Try again once the connection is available.');
      return;
    }
    setError(null);
    socketRef.current.emit('join-matchmaking', { topic });
  };

  const cancelMatchmaking = () => {
    if (!socketRef.current) return;
    socketRef.current.emit('cancel-matchmaking');
    setMatchStatus('idle');
  };

  const toggleMute = () => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsAudioMuted(!audioTrack.enabled);
      }
    }
  };

  const toggleVideo = () => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoOff(!videoTrack.enabled);
      }
    }
  };

  const handleCodeChange = (e) => {
    const newCode = e.target.value;
    setCode(newCode);
    if (socketRef.current && roomId) {
      socketRef.current.emit('code-change', { roomId, code: newCode, language: 'javascript' });
    }
  };

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!chatInput.trim() || !socketRef.current || !roomId) return;
    socketRef.current.emit('peer-chat-message', {
      roomId,
      message: chatInput.trim()
    });
    setChatInput('');
  };

  const endCall = () => {
    socketRef.current?.emit('leave-room');
    cleanupMedia();
    setMatchStatus('idle');
    setRoomId('');
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white flex items-center gap-3">
          <Users className="w-8 h-8 text-brand-primary" />
          Peer Connect: Real-Time Human Video & Pair Interview
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          1-on-1 mutual peer mock interviews with low-latency WebRTC video streaming, shared code editor, and live chat.
        </p>
      </div>

      {matchStatus === 'idle' && (
        <div className="max-w-xl mx-auto bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 shadow-sm space-y-6 text-center">
          <div className="w-16 h-16 rounded-full bg-brand-primary/10 text-brand-primary flex items-center justify-center mx-auto">
            <Users className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Find a Mock Interview Partner</h2>
            <p className="text-sm text-gray-500 mt-1">
              Select your focus area and enter the matchmaking queue to pair with an active candidate.
            </p>
          </div>

          <div className="text-left">
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Interview Practice Topic
            </label>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            >
              <option value="Full Stack & DSA Practice">Full Stack & DSA Practice</option>
              <option value="System Design & Architecture">System Design & Architecture</option>
              <option value="Behavioral / STAR Method Practice">Behavioral / STAR Method Practice</option>
              <option value="Frontend & React Architecture">Frontend & React Architecture</option>
            </select>
          </div>

          <button
            onClick={startMatchmaking}
            className="w-full py-3 bg-brand-primary text-white rounded-lg font-bold hover:bg-brand-primary/90 transition shadow-sm"
          >
            Join Matchmaking Queue
          </button>
        </div>
      )}

      {matchStatus === 'searching' && (
        <div className="max-w-md mx-auto bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 shadow-sm text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-brand-primary/10 text-brand-primary flex items-center justify-center mx-auto animate-pulse">
            <Sparkles className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Searching for an Available Peer...</h2>
            <p className="text-xs text-gray-500 mt-1">Matching based on: {topic}</p>
          </div>
          <button
            onClick={cancelMatchmaking}
            className="px-6 py-2 border rounded-lg text-sm font-semibold text-gray-700 dark:text-gray-300 dark:border-gray-600 hover:bg-gray-50"
          >
            Cancel Queue
          </button>
        </div>
      )}

      {matchStatus === 'matched' && (
        <div className="space-y-6">
          {/* Top Video Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Local Video */}
            <div className="relative aspect-video bg-gray-900 rounded-xl overflow-hidden border border-gray-800 shadow-md">
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-sm text-white px-2.5 py-1 rounded-md text-xs font-semibold">
                You {isAudioMuted && '(Muted)'}
              </div>
            </div>

            {/* Remote Peer Video */}
            <div className="relative aspect-video bg-gray-900 rounded-xl overflow-hidden border border-gray-800 shadow-md flex items-center justify-center">
              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-sm text-white px-2.5 py-1 rounded-md text-xs font-semibold">
                {partnerName}
              </div>
            </div>
          </div>

          {/* Call Controls Bar */}
          <div className="flex items-center justify-center gap-4 bg-white dark:bg-gray-800 p-3 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm max-w-md mx-auto">
            <button
              onClick={toggleMute}
              className={`p-3 rounded-full border ${isAudioMuted ? 'bg-red-50 text-red-600 border-red-200' : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white'}`}
            >
              {isAudioMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>
            <button
              onClick={toggleVideo}
              className={`p-3 rounded-full border ${isVideoOff ? 'bg-red-50 text-red-600 border-red-200' : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white'}`}
            >
              {isVideoOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
            </button>
            <button
              onClick={endCall}
              className="px-5 py-3 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center gap-2"
            >
              <PhoneOff className="w-4 h-4" />
              End Call
            </button>
          </div>

          {/* Collaborative Workspace: Code Editor & Live Chat */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[480px]">
            {/* Live Synchronized Editor */}
            <div className="lg:col-span-8 bg-gray-900 rounded-xl border border-gray-800 p-4 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between pb-2 border-b border-gray-800">
                <span className="text-xs font-bold text-gray-400 flex items-center gap-1.5">
                  <Code2 className="w-4 h-4 text-brand-primary" />
                  Collaborative Coding Workspace
                </span>
                <span className="text-[11px] text-emerald-400 font-mono">Live Sync Active</span>
              </div>
              <textarea
                value={code}
                onChange={handleCodeChange}
                className="w-full flex-1 mt-3 bg-transparent text-emerald-400 font-mono text-xs focus:outline-none resize-none"
              />
            </div>

            {/* In-Call Chat */}
            <div className="lg:col-span-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 shadow-sm flex flex-col justify-between">
              <div className="pb-2 border-b border-gray-100 dark:border-gray-700 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-brand-primary" />
                <h3 className="text-xs font-bold text-gray-900 dark:text-white">Peer Chat</h3>
              </div>

              <div className="flex-1 overflow-y-auto space-y-2 py-3 text-xs">
                {chatMessages.map((m, i) => (
                  <div key={i} className="bg-gray-100 dark:bg-gray-700 p-2 rounded-lg">
                    <span className="font-bold text-brand-primary">{m.senderName}: </span>
                    <span className="text-gray-800 dark:text-gray-200">{m.message}</span>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSendChat} className="flex gap-2 pt-2 border-t border-gray-100 dark:border-gray-700">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Type message..."
                  className="flex-1 px-3 py-1.5 border rounded-lg text-xs dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                />
                <button type="submit" className="p-2 bg-brand-primary text-white rounded-lg">
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
