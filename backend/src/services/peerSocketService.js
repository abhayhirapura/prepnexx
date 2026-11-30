const { randomUUID } = require('node:crypto');
const { authenticateSession } = require('../middlewares/authMiddleware');

function initPeerSignaling(io) {
  const queue = new Map();

  io.use(async (socket, next) => {
    try {
      const user = await authenticateSession(socket.handshake.auth?.token);
      socket.data.peer = { id: user.clerkId, name: user.name };
      next();
    } catch (error) {
      const failure = new Error(error.message);
      failure.data = { code: error.code };
      next(failure);
    }
  });

  io.on('connection', socket => {
    const peer = socket.data.peer;
    const clearQueue = () => {
      if (queue.get(peer.id)?.id === socket.id) queue.delete(peer.id);
    };

    socket.on('join-matchmaking', async (payload) => {
      if (socket.data.roomId) return;
      clearQueue();
      const partner = [...queue.values()].find(candidate =>
        candidate.connected && candidate.data.peer.id !== peer.id && !candidate.data.roomId);
      if (!partner) {
        queue.set(peer.id, socket);
        socket.emit('matchmaking-queued');
        return;
      }

      queue.delete(partner.data.peer.id);
      const roomId = randomUUID();
      const topic = typeof payload?.topic === 'string' ? payload.topic.slice(0, 120) : 'General Technical Interview';
      socket.data.roomId = partner.data.roomId = roomId;
      await Promise.all([socket.join(roomId), partner.join(roomId)]);
      socket.emit('peer-matched', { roomId, initiator: false, partnerName: partner.data.peer.name, topic });
      partner.emit('peer-matched', { roomId, initiator: true, partnerName: peer.name, topic });
    });

    socket.on('cancel-matchmaking', clearQueue);

    const isMember = payload => payload?.roomId && payload.roomId === socket.data.roomId && socket.rooms.has(payload.roomId);
    const signals = [
      ['webrtc-offer', 'webrtc-offer', 'offer'],
      ['webrtc-answer', 'webrtc-answer', 'answer'],
      ['webrtc-ice-candidate', 'webrtc-ice-candidate', 'candidate'],
      ['code-change', 'code-update', 'code']
    ];
    for (const [incoming, outgoing, key] of signals) {
      socket.on(incoming, payload => {
        if (!isMember(payload)) return;
        socket.to(payload.roomId).emit(outgoing, { roomId: payload.roomId, [key]: payload[key] });
      });
    }

    socket.on('peer-ready', payload => {
      if (!isMember(payload)) return;
      socket.data.ready = true;
      const members = io.sockets.adapter.rooms.get(payload.roomId);
      if (members?.size === 2 && [...members].every(id => io.sockets.sockets.get(id)?.data.ready)) {
        io.to(payload.roomId).emit('peers-ready', { roomId: payload.roomId });
      }
    });

    socket.on('peer-chat-message', payload => {
      if (!isMember(payload) || typeof payload.message !== 'string' || !payload.message.trim()) return;
      io.to(payload.roomId).emit('peer-chat-broadcast', {
        senderName: peer.name, message: payload.message.trim().slice(0, 2000), timestamp: new Date()
      });
    });

    const leave = () => {
      clearQueue();
      const roomId = socket.data.roomId;
      if (!roomId) return;
      for (const id of io.sockets.adapter.rooms.get(roomId) || []) {
        const member = io.sockets.sockets.get(id);
        if (!member) continue;
        member.data.roomId = null;
        member.data.ready = false;
        member.leave(roomId);
        member.emit('peer-left');
      }
    };
    socket.on('leave-room', leave);
    socket.on('disconnecting', leave);
  });
}

module.exports = { initPeerSignaling };
