import test from 'node:test';
import assert from 'node:assert/strict';
import { validateIssue } from '../src/validation.js';
const base = { title: '  Login bug  ', description: '  Cannot sign in.  ', priority: 'High', status: 'Open' };

test('valid input is trimmed and accepted', () => {
  const result = validateIssue(base);
  assert.equal(result.valid, true);
  assert.equal(result.value.title, 'Login bug');
  assert.equal(result.value.description, 'Cannot sign in.');
});
test('missing fields are rejected', () => {
  const result = validateIssue({});
  assert.equal(result.valid, false);
  assert.ok(result.errors.title && result.errors.description);
});
test('invalid priority and status are rejected', () => {
  const result = validateIssue({ ...base, priority: 'Urgent', status: 'Done' });
  assert.ok(result.errors.priority && result.errors.status);
});
test('overlong text is rejected', () => {
  const result = validateIssue({ ...base, title: 'a'.repeat(101), description: 'a'.repeat(1001) });
  assert.ok(result.errors.title && result.errors.description);
});
test('non-string fields and unexpected body are rejected', () => {
  assert.equal(validateIssue({ ...base, title: 1 }).valid, false);
  assert.equal(validateIssue(null).valid, false);
  assert.equal(validateIssue([]).valid, false);
});
test('omitted priority and status get defaults; extra fields are ignored', () => {
  const result = validateIssue({ title: 'Bug', description: 'Something broke.', extra: 'bad' });
  assert.deepEqual(result.value, { title: 'Bug', description: 'Something broke.', priority: 'Medium', status: 'Open' });
});
