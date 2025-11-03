import { IncomingMessage, ServerResponse } from 'http';
import { usersStore } from './store.js';
import { readJsonBody, sendJson } from '../utils/http.js';
import { isValidUserPayload, isValidUuid } from '../utils/validate.js';

async function getAll(_req: IncomingMessage, res: ServerResponse): Promise<void> {
  const users = await usersStore.getAll();
  sendJson(res, 200, users);
}

async function getById(_req: IncomingMessage, res: ServerResponse, id: string): Promise<void> {
  if (!isValidUuid(id)) {
    return sendJson(res, 400, { message: 'Invalid userId (must be UUID v4)' });
  }
  const user = await usersStore.getById(id);
  if (!user) {
    return sendJson(res, 404, { message: 'User not found' });
  }
  sendJson(res, 200, user);
}

async function create(req: IncomingMessage, res: ServerResponse): Promise<void> {
  let payload: unknown;
  try {
    payload = await readJsonBody(req);
  } catch (e) {
    return sendJson(res, 400, { message: 'Invalid JSON body' });
  }
  if (!isValidUserPayload(payload)) {
    return sendJson(res, 400, { message: 'Invalid user payload' });
  }
  const created = await usersStore.create(payload);
  sendJson(res, 201, created);
}

async function update(req: IncomingMessage, res: ServerResponse, id: string): Promise<void> {
  if (!isValidUuid(id)) {
    return sendJson(res, 400, { message: 'Invalid userId (must be UUID v4)' });
  }
  let payload: unknown;
  try {
    payload = await readJsonBody(req);
  } catch (e) {
    return sendJson(res, 400, { message: 'Invalid JSON body' });
  }
  if (!isValidUserPayload(payload)) {
    return sendJson(res, 400, { message: 'Invalid user payload' });
  }
  const updated = await usersStore.update(id, payload);
  if (!updated) {
    return sendJson(res, 404, { message: 'User not found' });
  }
  sendJson(res, 200, updated);
}

async function remove(_req: IncomingMessage, res: ServerResponse, id: string): Promise<void> {
  if (!isValidUuid(id)) {
    return sendJson(res, 400, { message: 'Invalid userId (must be UUID v4)' });
  }
  const existing = await usersStore.getById(id);
  if (!existing) {
    return sendJson(res, 404, { message: 'User not found' });
  }
  await usersStore.remove(id);
  res.statusCode = 204;
  res.end();
}

export const usersController = {
  getAll,
  getById,
  create,
  update,
  remove,
};


