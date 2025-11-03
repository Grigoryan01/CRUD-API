import http from 'http';
import server from '../index.js';

function request(method: string, path: string, body?: unknown): Promise<{ status: number; json: any }> {
  const port = Number(process.env.PORT || 4000);
  const payload = body ? JSON.stringify(body) : undefined;
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path,
        method,
        headers: payload
          ? {
              'Content-Type': 'application/json',
              'Content-Length': Buffer.byteLength(payload),
            }
          : undefined,
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (c) => chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)));
        res.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8');
          let json: any = null;
          try {
            json = text ? JSON.parse(text) : null;
          } catch {
            json = text;
          }
          resolve({ status: res.statusCode || 0, json });
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function main(): Promise<void> {
  const port = 5051; // test port
  process.env.PORT = String(port);

  await new Promise<void>((r) => server.listen(port, r));

  try {
    let resp = await request('GET', '/api/users');
    console.log('GET all status', resp.status, 'body', resp.json);
    if (resp.status !== 200 || !Array.isArray(resp.json) || resp.json.length !== 0) {
      throw new Error('GET all failed');
    }

    const newUser = { username: 'Alice', age: 30, hobbies: ['reading'] };
    resp = await request('POST', '/api/users', newUser);
    console.log('POST create status', resp.status, 'body', resp.json);
    if (resp.status !== 201 || !resp.json?.id) throw new Error('POST create failed');
    const userId = resp.json.id as string;

    resp = await request('GET', `/api/users/${userId}`);
    if (resp.status !== 200 || resp.json.id !== userId) throw new Error('GET by id failed');

    const updatedUser = { username: 'Alice2', age: 31, hobbies: ['reading', 'hiking'] };
    resp = await request('PUT', `/api/users/${userId}`, updatedUser);
    if (resp.status !== 200 || resp.json.username !== 'Alice2') throw new Error('PUT update failed');

    resp = await request('DELETE', `/api/users/${userId}`);
    if (resp.status !== 204) throw new Error('DELETE failed');

    resp = await request('GET', `/api/users/${userId}`);
    if (resp.status !== 404) throw new Error('GET deleted did not return 404');

    console.log('All tests passed');
  } catch (e) {
    console.error('Tests failed:', e);
    process.exitCode = 1;
  } finally {
    server.close();
  }
}

main();


