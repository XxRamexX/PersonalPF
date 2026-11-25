const clients = new Set();

const headers = {
  'Content-Type': 'text/event-stream',
  Connection: 'keep-alive',
  'Cache-Control': 'no-cache',
};

export const addClient = (res) => {
  res.writeHead(200, headers);
  res.write('\n');
  clients.add(res);

  // When client closes connection, remove it
  reqOnClose(res);
};

const reqOnClose = (res) => {
  res.on('close', () => {
    clients.delete(res);
  });
};

export const broadcast = (event) => {
  const payload = `data: ${JSON.stringify(event)}\n\n`;
  for (const res of clients) {
    try {
      res.write(payload);
    } catch (e) {
      clients.delete(res);
    }
  }
};

export default { addClient, broadcast };
