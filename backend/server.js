import { createServer } from 'node:http';
import express from 'express';
import multer from 'multer';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { Server } from 'socket.io';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join_chat', (username) => {
    socket.username = username;

    socket.broadcast.emit('receive_message', {
      text: `${username} joined chat`,
      sender: "system",
      type: "join",
      timestamp: new Date().toISOString(),
    });
  });

  socket.on('send_message', (data) => {
    io.emit('receive_message', data);
  });

  socket.on('start_call', ({ caller, offer }) => {
    socket.broadcast.emit('incoming_call', { caller, offer });
  });

  socket.on('answer_call', ({ answer }) => {
    socket.broadcast.emit('call_answered', { answer });
  });

  socket.on('ice_candidate', ({ candidate }) => {
    socket.broadcast.emit('ice_candidate', { candidate });
  });

  socket.on('end_call', () => {
    socket.broadcast.emit('end_call');
  });

  socket.on('disconnect', () => {
    if (socket.username) {
      socket.broadcast.emit('receive_message', {
        text: `${socket.username} left chat`,
        sender: "system",
        type: "join",
        timestamp: new Date().toISOString(),
      });
    }
  });
});

app.use(cors());
app.use(express.json());

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const upload = multer({ dest: uploadsDir });
app.use('/uploads', express.static(uploadsDir));

app.post('/api/documents/upload', upload.single('document'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file' });

  const ext = path.extname(req.file.originalname);
  const fileName = `${req.file.filename}${ext}`;
  const newPath = path.join(uploadsDir, fileName);

  fs.rename(req.file.path, newPath, () => {
    res.json({
      fileId: fileName,
      fileName: req.file.originalname,
      size: req.file.size,
      type: req.file.mimetype, 
    });
  });
});
server.listen(3001, () => {
  console.log("Server running on http://localhost:3001");
});  

