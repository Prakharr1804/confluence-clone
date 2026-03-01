import { Server } from 'ws';
// Using raw required here because y-websocket doesn't properly export types for utils
const utils = require('y-websocket/bin/utils');

export const setupWebSocket = (server: any) => {
  const wss = new Server({ noServer: true });

  server.on('upgrade', (request: any, socket: any, head: any) => {
    // Check if it's a websocket path
    if (request.url?.startsWith('/ws')) {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    } else {
      socket.destroy();
    }
  });

  wss.on('connection', (conn, req) => {
    // determine document name from URL
    const docName = req.url?.split('/').pop() || 'default-doc';
    utils.setupWSConnection(conn, req, { docName, gc: true });
  });
};
