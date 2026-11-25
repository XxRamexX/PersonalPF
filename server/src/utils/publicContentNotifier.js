const clients = new Set();

export const addClient = (res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    Connection: 'keep-alive',
    'Cache-Control': 'no-cache',
  });
  res.write('\n');
  clients.add(res);

  res.on('close', () => {
    clients.delete(res);
  });
};

export const broadcast = (event) => {
  const payload = `data: ${JSON.stringify(event)}\n\n`;
  for (const res of clients) {
    try {
      res.write(payload);
    } catch (error) {
      clients.delete(res);
      console.error('Unable to notify public content client:', error);
    }
  }
};

export default { addClient, broadcast };
