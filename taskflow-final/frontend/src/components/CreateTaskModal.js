import React, { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { CREATE_TASK, GET_TASKS, GET_PROJECTS } from '../utils/queries';

export default function CreateTaskModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ title: '', description: '', projectId: '', priority: 'medium', dueDate: '', tags: '' });
  const [error, setError] = useState('');

  const { data: projectData } = useQuery(GET_PROJECTS);
  const [createTask, { loading }] = useMutation(CREATE_TASK, {
    onCompleted: () => { if (onCreated) onCreated(); onClose(); },
    onError: (err) => setError(err.message)
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.projectId) { setError('Please select a project'); return; }
    try {
      await createTask({
        variables: {
          input: {
            title:       form.title,
            description: form.description || null,
            projectId:   form.projectId,
            priority:    form.priority,
            dueDate:     form.dueDate || null,
            tags:        form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : []
          }
        }
      });
    } catch (err) { setError(err.message); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Create Task</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit} className="modal-body">
          {error && <div className="error-box">{error}</div>}
          <div className="form-group">
            <label>Title *</label>
            <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="What needs to be done?" required />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Add details..." />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Project *</label>
              <select value={form.projectId} onChange={e => setForm({...form, projectId: e.target.value})} required>
                <option value="">Select project</option>
                {projectData?.projects?.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Priority</label>
              <select value={form.priority} onChange={e => setForm({...form, priority: e.target.value})}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Due Date</label>
              <input type="date" value={form.dueDate} onChange={e => setForm({...form, dueDate: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Tags (comma separated)</label>
              <input value={form.tags} onChange={e => setForm({...form, tags: e.target.value})} placeholder="Frontend, Bug, Design" />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
