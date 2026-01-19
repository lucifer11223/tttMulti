import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from "cors";
import dotenv from "dotenv";
import { handleSocket } from './utils/SocketHandler.js';

dotenv.config();

const PORT = process.env.PORT || 3000;
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

app.use(cors());
app.use(express.json());

io.on('connection', (socket) => {
    handleSocket(socket, io);
});

app.get('/', (req, res) => {
  res.send('<h1>Hello world</h1>');
});

server.listen(PORT, () => {
    console.log(`listening on *:${PORT}`);
}); 