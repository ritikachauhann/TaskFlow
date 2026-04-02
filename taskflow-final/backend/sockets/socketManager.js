let io = null;

const init = (httpServer) => {
  const { Server } = require('socket.io');
  io = new Server(httpServer, { cors: { origin: '*', methods: ['GET','POST'] } });
  const { verifyAccessToken } = require('../utils/jwt');

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];
    if (!token) return next(new Error('Auth required'));
    try {
      const decoded = verifyAccessToken(token);
      socket.userId = decoded.id;
      socket.role   = decoded.role;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`🔌 User ${socket.userId} connected`);
    socket.join(`user_${socket.userId}`);
    socket.on('joinProject',  (id) => socket.join(`project_${id}`));
    socket.on('leaveProject', (id) => socket.leave(`project_${id}`));
    socket.on('joinTask',     (id) => socket.join(`task_${id}`));
    socket.on('leaveTask',    (id) => socket.leave(`task_${id}`));
    socket.on('typing',       ({ taskId }) => socket.to(`task_${taskId}`).emit('userTyping',     { userId: socket.userId }));
    socket.on('stopTyping',   ({ taskId }) => socket.to(`task_${taskId}`).emit('userStopTyping', { userId: socket.userId }));
    socket.on('disconnect',   () => console.log(`🔌 User ${socket.userId} disconnected`));
  });

  return io;
};

const getIO = () => { if (!io) throw new Error('Socket not initialized'); return io; };

module.exports = { init, getIO };
