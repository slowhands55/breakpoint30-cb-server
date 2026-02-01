// server.js
const WebSocket = require('ws');

const PORT = process.env.PORT || 8080;
const wss = new WebSocket.Server({ port: PORT });

console.log(`CB Radio server listening on port ${PORT}`);

wss.on('connection', (ws) => {
  console.log('Client connected');

  ws.on('message', (data) => {
    try {
      const msg = JSON.parse(data.toString());

      // Expecting: { channel: 19, handle: "BreakPoint", message: "..." }
      if (
        typeof msg.channel !== 'number' ||
        typeof msg.handle !== 'string' ||
        typeof msg.message !== 'string'
      ) {
        console.log('Invalid message format:', msg);
        return;
      }

      // For now: only channel 19 is active
      if (msg.channel !== 19) {
        console.log('Unsupported channel:', msg.channel);
        return;
      }

      const broadcastPayload = JSON.stringify({
        channel: msg.channel,
        handle: msg.handle,
        message: msg.message,
      });

      // Broadcast to all connected clients
      wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(broadcastPayload);
        }
      });

      console.log(`[${msg.channel}] ${msg.handle}: ${msg.message}`);
    } catch (err) {
      console.error('Error handling message:', err);
    }
  });

  ws.on('close', () => {
    console.log('Client disconnected');
  });
});