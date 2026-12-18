import assert from 'node:assert/strict';
import 'dotenv/config';
const base = process.env.TEST_API_URL || 'http://localhost:5000/api';
const send = (path, method = 'GET', body) => fetch(base + path, { method, headers: {'Content-Type':'application/json'}, ...(body ? {body: JSON.stringify(body)} : {} ) });
let id;
try {
  assert.equal((await send('/health')).status, 200);
  const payload = { title: 'Smoke test ' + Date.now(), description: 'Temporary automated API test issue.', priority: 'Medium', status: 'Open' };
  const created = await send('/issues', 'POST', payload);
  assert.equal(created.status, 201);
  id = (await created.json())._id;
  assert.ok(id);
  const list = await send('/issues');
  assert.equal(list.status, 200);
  assert.ok((await list.json()).some(i => i._id === id));
  const read = await send('/issues/' + id);
  assert.equal(read.status, 200);
  assert.equal((await read.json()).title, payload.title);
  const updated = await send('/issues/' + id, 'PUT', {...payload, status: 'Resolved'});
  assert.equal(updated.status, 200);
  assert.equal((await updated.json()).status, 'Resolved');
  const reread = await send('/issues/' + id);
  assert.equal((await reread.json()).status, 'Resolved');
  assert.equal((await send('/issues', 'POST', {title: ''})).status, 400);
  assert.equal((await send('/issues/nope')).status, 400);
  assert.equal((await send('/issues/' + id, 'DELETE')).status, 204);
  assert.equal((await send('/issues/' + id)).status, 404);
  id = undefined;
  console.log('PASS: health, create, list, read, update, persistence, validation, invalid ID, delete, missing record.');
} catch (error) {
  console.error('API smoke test failed:', error.message);
  process.exitCode = 1;
} finally {
  if (id) await send('/issues/' + id, 'DELETE').catch(() => {});
}
