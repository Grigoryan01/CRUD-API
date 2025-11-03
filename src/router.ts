import { IncomingMessage, ServerResponse } from 'http';
import { usersController } from './users/controller.js';

export async function router(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const method = (req.method || 'GET').toUpperCase();
  const url = req.url || '/';

  if (url === '/api/users' && method === 'GET') {
    return usersController.getAll(req, res);
  }

  if (url === '/api/users' && method === 'POST') {
    return usersController.create(req, res);
  }

  if (url.startsWith('/api/users/') && url.split('/').length === 4) {
    const userId = url.split('/')[3];
    if (method === 'GET') return usersController.getById(req, res, userId);
    if (method === 'PUT') return usersController.update(req, res, userId);
    if (method === 'DELETE') return usersController.remove(req, res, userId);
  }

  // Not found
  res.statusCode = 404;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ message: 'Resource not found' }));
}


