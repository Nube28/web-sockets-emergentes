const express = require('express');
const app = express();
const http = require('node:http');
const server = http.createServer(app);
const { Server } = require('socket.io');

const io = new Server(server);

const path = require('path');

app.use(express.static(path.join(__dirname, '../cliente')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/index.html'));
});

const comandos = {
  chiste: () => {
    const chistes = [
      '¿Por qué el programador confunde Halloween y Navidad? Porque OCT 31 === DEC 25.',
      '— Oye, ¿cuál es tu plato favorito? — Pues el hondo.',
      '¿Cómo saludan los químicos? Ácido un placer.'
    ];
    return chistes[Math.floor(Math.random() * chistes.length)];
  },

  roll: (args) => {
    const caras = parseInt(args[0] || '6', 10);
    if (isNaN(caras) || caras < 1) return 'Uso: /roll [caras] (ej: /roll 20)';
    const n = Math.floor(Math.random() * caras) + 1;
    return `🎲 Resultado: ${n} (1-${caras})`;
  },

  shrug: () => '¯\\_(ツ)_/¯',

  eco: (args) => args.join(' ') || 'Nada que ecoear.',
};

function manejarComando(raw) {
  const parts = raw.slice(1).trim().split(/\s+/);
  const cmd = parts.shift().toLowerCase();
  const handler = comandos[cmd];
  if (!handler) return `Comando desconocido: /${cmd}`;
  try {
    return handler(parts);
  } catch (e) {
    console.error('Error ejecutando comando', e);
    return 'Error ejecutando comando.';
  }
}

io.on('connection', (socket) => {
  console.log('Usuario conectado');

  socket.on('chat message', (msg) => {
    console.log('Mensaje recibido:', msg);

    if (typeof msg === 'string' && msg.startsWith('/')) {
      const respuesta = manejarComando(msg);
      io.emit('chat message', { from: 'server', text: respuesta, system: true });
      return;
    }

    io.emit('chat message', { from: socket.id, text: msg});
  });

  socket.on('disconnect', () => {
    console.log('Usuario desconectado');
  });
});

server.listen(3000, () => {
  console.log('Escuchando en el puerto 3000');
});