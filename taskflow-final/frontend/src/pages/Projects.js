import React, { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import Sidebar from '../components/Sidebar';
import Navbar  from '../components/Navbar';
import { GET_PROJECTS, CREATE_PROJECT } from '../utils/queries';
import { useNavigate } from 'react-router-dom';

export default function Projects() {
  const [showForm, setShowForm] = useState(false);
  const [form,     setForm]     = useState({ name: '', description: '', color: '#6c7bff' });
  const [error,    setError]    = useState('');
  const navigate = useNavigate();

  const { data, loading, refetch } = useQuery(GET_PROJECTS);
  const [createProject, { loading: creating }] = useMutation(CREATE_PROJECT, {
    onCompleted: () => { setShowForm(false); setForm({ name: '', description: '', color: '#6c7bff' }); refetch(); },
    onError: (err) => setError(err.message)
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await createProject({ variables: { input: form } });
    } catch (err) { setError(err.message); }
  };

  const projects = data?.projects || [];

  return (
    <div className="layout">
      <Sidebar />
      <div className="main">
        <Navbar title="Projects" />
        <div className="content">

          <div className="section-header">
            <div>
              <h3>{projects.length} Projects</h3>
              <p style={{ fontSize: '12px', color: '#9496a8', marginTop: '2px' }}>Manage all your projects</p>
            </div>
            <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
              {showForm ? '✕ Cancel' : '+ New Project'}
            </button>
          </div>

          {showForm && (
            <div className="inline-form">
              {error && <div className="error-box">{error}</div>}
              <form onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Project Name *</label>
                    <input
                      value={form.name}
                      onChange={e => setForm({...form, name: e.target.value})}
                      placeholder="Project name" required
                    />
                  </div>
                  <div className="form-group" style={{ maxWidth: '80px' }}>
                    <label>Color</label>
                    <input
                      type="color" value={form.color}
                      onChange={e => setForm({...form, color: e.target.value})}
                      style={{ height: '40px', padding: '2px' }}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    value={form.description}
                    onChange={e => setForm({...form, description: e.target.value})}
                    placeholder="What is this project about?"
                  />
                </div>
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                  <button type="button" className="btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
                  <button type="submit" className="btn-primary" disabled={creating}>
                    {creating ? 'Creating...' : 'Create Project'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {loading ? (
            <div className="loading">Loading projects...</div>
          ) : projects.length === 0 ? (
            <div className="empty-state-big">
              <div className="empty-icon">◈</div>
              <div className="empty-title">No projects yet</div>
              <div className="empty-sub">Create your first project to get started</div>
              <button className="btn-primary" onClick={() => setShowForm(true)}>+ Create Project</button>
            </div>
          ) : (
            <div className="projects-grid">
              {projects.map(p => {
                const total     = p.tasks?.length || 0;
                const doneTasks = p.tasks?.filter(t => t.status === 'done').length || 0;
                const pct       = total ? Math.round((doneTasks / total) * 100) : 0;
                return (
                  <div key={p.id} className="project-card" style={{ borderTop: `3px solid ${p.color}` }}>
                    <div className="project-card-header">
                      <div className="project-card-title">{p.name}</div>
                      <span className={`badge badge-${p.status}`}>{p.status.replace('_', ' ')}</span>
                    </div>
                    <div className="project-card-sub">{p.description || 'No description'}</div>
                    <div className="progress-section">
                      <div className="progress-label"><span>Progress</span><span>{pct}%</span></div>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: pct + '%', background: p.color }}></div>
                      </div>
                    </div>
                    <div className="project-footer">
                      <div className="avatars">
                        {p.members?.slice(0, 4).map(m => (
                          <div key={m.user.id} className="avatar-sm" title={m.user.name}>
                            {m.user.name.charAt(0)}
                          </div>
                        ))}
                      </div>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <span className="task-count-sm">{total} tasks</span>
                        <button className="btn-ghost" style={{ fontSize: '11px', padding: '3px 8px' }} onClick={() => navigate('/board')}>
                          View Board
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
