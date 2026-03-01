import WebSocket from 'ws';
import http from 'http';
import { app } from '../app';
import { setupWebSocket } from '../websocket';

let server: http.Server;
let ws: WebSocket;

beforeAll((done) => {
  server = http.createServer(app);
  setupWebSocket(server);
  server.listen(3002, done);
});

afterAll((done) => {
  server.close(done);
});

describe('WebSocket Collaboration Server', () => {
  it('should connect to a specific document room', (done) => {
    ws = new WebSocket('ws://localhost:3002/ws/test-doc');

    ws.on('open', () => {
      expect(ws.readyState).toEqual(WebSocket.OPEN);
      ws.close();
      done();
    });
  });
});
