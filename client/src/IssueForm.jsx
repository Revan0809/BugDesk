import React, { useState } from 'react';
export const statuses = ['Open', 'In Progress', 'Resolved'];
export const priorities = ['Low', 'Medium', 'High', 'Critical'];
const blank = { title: '', description: '', status: 'Open', priority: 'Medium' };

function trim(value) {
  return value?.trim() ?? '';
}

export default function IssueForm({ issue, onSave, onCancel }) {
  const [form, setForm] = useState(issue ? { title: issue.title, description: issue.description, priority: issue.priority, status: issue.status } : blank);
  const [error, setError] = useState('');
  const [fields, setFields] = useState({});
  const [saving, setSaving] = useState(false);
  const change = e => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setFields({});
    const trimmedTitle = trim(form.title);
    const trimmedDesc = trim(form.description);
    const errors = {};
    if (trimmedTitle.length < 3 || trimmedTitle.length > 100) errors.title = 'Must be 3–100 characters.';
    if (trimmedDesc.length < 5 || trimmedDesc.length > 1000) errors.description = 'Must be 5–1000 characters.';
    if (Object.keys(errors).length > 0) {
      setError('Check the issue fields.');
      setFields(errors);
      setSaving(false);
      return;
    }
    try { await onSave({ ...form, title: trimmedTitle, description: trimmedDesc }); }
    catch (err) { setError(err.message); setFields(err.fields || {}); }
    finally { setSaving(false); }
  }
  return <section className="form-panel" aria-label={issue ? 'Edit issue' : 'Report an issue'}>
    <header className="panel-header"><h2>{issue ? 'Edit issue' : 'Report an issue'}</h2><button className="secondary" onClick={onCancel} disabled={saving}>Close</button></header>
    <form onSubmit={submit}>
      <label>Issue title<input name="title" autoFocus value={form.title} onChange={change} required minLength={3} maxLength={100} placeholder="e.g. Login button not responding"/></label>
      {fields.title && <p className="field-error">{fields.title}</p>}
      <label>Description<textarea name="description" rows={5} value={form.description} onChange={change} required minLength={5} maxLength={1000} placeholder="Describe the problem and how to reproduce it."/></label>
      {fields.description && <p className="field-error">{fields.description}</p>}
      <div className="form-columns">
        <label>Priority<select name="priority" value={form.priority} onChange={change}>{priorities.map(p => <option key={p}>{p}</option>)}</select></label>
        <label>Status<select name="status" value={form.status} onChange={change}>{statuses.map(s => <option key={s}>{s}</option>)}</select></label>
      </div>
      {error && <p role="alert" className="error">{error}</p>}
      <div className="form-actions"><button type="button" className="secondary" onClick={onCancel} disabled={saving}>Cancel</button><button type="submit" className="primary" disabled={saving}>{saving ? 'Saving…' : issue ? 'Save changes' : 'Create issue'}</button></div>
    </form>
  </section>;
}
