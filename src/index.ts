import 'dotenv/config';
import { createServer } from 'http';
import { router } from './router.js';

const port = Number(process.env.PORT || 4000);

const server = createServer(async (req, res) => {
  try {
    await router(req, res);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal Server Error';
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ message: `Server error: ${message}` }));
  }
});

server.listen(port, () => {
  console.log(`Server running on port ${port}`);
});

export default server;


