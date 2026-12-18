const base = import.meta.env.VITE_API_URL || '/api';
async function request(path, options = {}) {
  const res = await fetch(base + path, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers }
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const error = new Error(data?.message || `Request failed (${res.status}).`);
    error.fields = data?.errors || {};
    throw error;
  }
  if (data === null) throw new Error('Unexpected server response.');
  return data;
}
export const api = {
  list: () => request('/issues'),
  create: issue => request('/issues', { method: 'POST', body: JSON.stringify(issue) }),
  update: (id, issue) => request('/issues/' + id, { method: 'PUT', body: JSON.stringify(issue) }),
  remove: id => request('/issues/' + id, { method: 'DELETE' })
};
