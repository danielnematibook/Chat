import { createServer } from 'http';
import { Server } from 'socket.io';

const PORT = process.env.PORT || 5000;
const CLIENT_URLS = ["http://localhost:5173", "http://localhost:5174", "http://localhost:5175"];

const httpServer = createServer();
const io = new Server(httpServer, {
  cors: {
    origin: CLIENT_URLS,
    methods: ["GET", "POST"],
    credentials: true
  },
  transports: ['websocket']
});

io.on('connection', (socket) => {
  console.log(`[CONNECTION] User connected: ${socket.id}`);

  socket.on('send_message', (data) => {
    console.log(`[MESSAGE RECEIVED] from ${socket.id}:`, data.text);
    socket.broadcast.emit('receive_message', data);
    console.log(`[MESSAGE BROADCASTED]`);
  });
  
  socket.on('edit_message', ({ messageId, newText }) => {
    console.log(`[MESSAGE EDITED] ID ${messageId} to "${newText}"`);
    io.emit('message_updated', { messageId, newText });
  });

  socket.on('typing', () => {
    socket.broadcast.emit('typing');
  });

  socket.on('message_read', (data) => {
    console.log(`[MESSAGE READ] by ${socket.id} for message ${data.messageId}`);
    io.to(data.to).emit('message_read', { messageId: data.messageId });
  });

  socket.on('disconnect', () => {
    console.log(`[DISCONNECT] User disconnected: ${socket.id}`);
  });
});

httpServer.listen(PORT, () => {
  console.log(`Server is listening on http://localhost:${PORT}`);
});