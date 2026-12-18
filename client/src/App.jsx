import React, { useEffect, useState } from 'react';
import { api } from './api';
import IssueForm, { priorities, statuses } from './IssueForm';

const slug = value => value.toLowerCase().replaceAll(' ', '-');
const formatDate = value => new Date(value).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

export default function App() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All');
  const [priority, setPriority] = useState('All');
  const [sort, setSort] = useState('newest');
  const [editor, setEditor] = useState(null);
  const [deleting, setDeleting] = useState(null);
  async function load() {
    setLoading(true);
    setError('');
    try { setIssues(await api.list()); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  const search = query.trim().toLowerCase();
  const visible = issues
    .filter(issue =>
      (status === 'All' || issue.status === status) &&
      (priority === 'All' || issue.priority === priority) &&
      (issue.title.toLowerCase().includes(search) || issue.description.toLowerCase().includes(search))
    )
    .sort((a, b) => {
      if (sort === 'newest') return b.createdAt - a.createdAt;
      if (sort === 'oldest') return a.createdAt - b.createdAt;
      if (sort === 'priority-high') {
        return (a.priority === 'High' || a.priority === 'Critical') && (b.priority === 'Low' || b.priority === 'Medium') ? -1 : 
               (a.priority === 'Low' || a.priority === 'Medium') && (b.priority === 'High' || b.priority === 'Critical') ? 1 : 0;
      }
      if (sort === 'priority-low') {
        return (a.priority === 'Low' || a.priority === 'Medium') && (b.priority === 'High' || b.priority === 'Critical') ? -1 : 
               (a.priority === 'High' || a.priority === 'Critical') && (b.priority === 'Low' || b.priority === 'Medium') ? 1 : 0;
      }
      return 0;
    });
  async function save(form) {
    const existing = editor.issue;
    const issue = existing ? await api.update(existing._id, form) : await api.create(form);
    setIssues(current => existing ? current.map(i => i._id === issue._id ? issue : i) : [issue, ...current]);
    setEditor(null);
    setNotice(existing ? 'Issue updated.' : 'Issue created.');
  }
  async function remove(issue) {
    if (!window.confirm(`Delete "${issue.title}"? This cannot be undone.`)) return;
    setDeleting(issue._id);
    setError('');
    setNotice('');
    try {
      await api.remove(issue._id);
      setIssues(current => current.filter(i => i._id !== issue._id));
      setNotice('Issue deleted.');
    } catch (err) { setError(err.message); }
    finally { setDeleting(null); }
  }
  const metrics = [{ label: 'Total issues', count: issues.length, className: 'total' }, ...statuses.map(s => ({ label: s, count: issues.filter(i => i.status === s).length, className: slug(s) }))];
  return <>
    <nav className="topbar"><div className="nav-inner"><span className="brand-mark">B</span><span className="brand">BugDesk</span><span className="nav-label">Issue tracker</span></div></nav>
    <main>
      <header className="page-header"><div><h1>Issues</h1><p>Report bugs, track progress and resolve problems.</p></div><button className="primary" disabled={loading || !!editor || !!deleting || !!error} onClick={() => {setNotice(''); setEditor({issue: null});}}>+ New issue</button></header>
      {error && <div className="error" role="alert">{error} <button className="secondary" disabled={loading} onClick={load}>Retry</button></div>}
      {notice && <p className="notice" role="status">{notice}</p>}
      <section className="metrics" aria-label="Issue counts">
        {metrics.map(m => <div key={m.label} className={'metric ' + m.className}><span>{m.label}</span><strong>{loading || error ? '—' : m.count}</strong></div>)}
      </section>
      {editor && <IssueForm key={editor.issue?._id || 'new'} issue={editor.issue} onSave={save} onCancel={() => setEditor(null)}/>}
      <section className="issues-panel">
        <header className="panel-header"><h2>All issues</h2><span className="muted">{visible.length} of {issues.length}</span></header>
        <div className="filters">
          <label className="search-label">Search<input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search issues…"/></label>
          <label>Status<select value={status} onChange={e => setStatus(e.target.value)}><option value="All">All statuses</option>{statuses.map(s => <option key={s}>{s}</option>)}</select></label>
          <label>Priority<select value={priority} onChange={e => setPriority(e.target.value)}><option value="All">All priorities</option>{priorities.map(p => <option key={p}>{p}</option>)}</select></label>
          <label>Sort by<select value={sort} onChange={e => setSort(e.target.value)}><option value="newest">Newest First</option><option value="oldest">Oldest First</option><option value="priority-high">Highest Priority First</option><option value="priority-low">Lowest Priority First</option></select></label>
          <button className="secondary clear" onClick={() => {setQuery('');setStatus('All');setPriority('All');}}>Clear filters</button>
        </div>
        {loading ? <p className="empty">Loading issues…</p> : error && !issues.length ? <p className="empty">Cannot load issues. Check the API and database, then retry.</p> : !visible.length ? <div className="empty"><h3>{issues.length ? 'No matching issues' : 'No issues yet'}</h3><p>{issues.length ? 'Try changing your filters.' : 'Select New issue to report your first bug.'}</p></div> :
          <div className="table-scroll"><table><thead><tr><th>Issue</th><th>Priority</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead>
          <tbody>{visible.map(issue => <tr key={issue._id}>
            <td className="issue-cell"><strong>{issue.title}</strong><p>{issue.description}</p></td>
            <td><span className={'pill priority-' + slug(issue.priority)}>{issue.priority}</span></td>
            <td><span className={'pill status-' + slug(issue.status)}>{issue.status}</span></td>
            <td className="date">{formatDate(issue.createdAt)}</td>
            <td><div className="actions"><button disabled={!!editor || !!deleting} className="text-button" onClick={() => {setEditor({issue}); setNotice(''); window.scrollTo({top:0,behavior:'smooth'});}}>Edit</button><button disabled={!!editor || !!deleting} className="text-button danger" onClick={() => remove(issue)}>{deleting === issue._id ? 'Deleting…' : 'Delete'}</button></div></td>
          </tr>)}</tbody></table></div>}
      </section>
    </main>
  </>;
}
