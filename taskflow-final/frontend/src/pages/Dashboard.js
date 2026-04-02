import React, { useState } from 'react';
import { useQuery } from '@apollo/client';
import Sidebar from '../components/Sidebar';
import Navbar  from '../components/Navbar';
import CreateTaskModal from '../components/CreateTaskModal';
import { GET_PROJECTS, GET_TASKS, GET_ACTIVITY } from '../utils/queries';

export default function Dashboard() {
  const [showModal, setShowModal] = useState(false);

  const { data: projectData, refetch: refetchProjects } = useQuery(GET_PROJECTS);
  const { data: taskData,    refetch: refetchTasks }    = useQuery(GET_TASKS, { variables: { page: 1, limit: 100 } });
  const { data: activityData } = useQuery(GET_ACTIVITY, { variables: { page: 1, limit: 5 } });

  const tasks    = taskData?.tasks?.tasks    || [];
  const projects = projectData?.projects     || [];
  const logs     = activityData?.activityLog?.logs || [];

  const todo       = tasks.filter(t => t.status === 'todo').length;
  const inProgress = tasks.filter(t => t.status === 'in_progress').length;
  const done       = tasks.filter(t => t.status === 'done').length;
  const overdue    = tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done').length;

  const handleCreated = () => { refetchTasks(); refetchProjects(); };

  return (
    <div className="layout">
      <Sidebar />
      <div className="main">
        <Navbar title="Dashboard" />
        <div className="content">

          {/* Stats */}
          <div className="stats-row">
            <div className="stat-card blue">
              <div className="stat-icon-bg">◈</div>
              <div className="stat-label">Total Tasks</div>
              <div className="stat-value">{tasks.length}</div>
              <div className="stat-sub">Across {projects.length} projects</div>
            </div>
            <div className="stat-card amber">
              <div className="stat-icon-bg">⬡</div>
              <div className="stat-label">In Progress</div>
              <div className="stat-value">{inProgress}</div>
              <div className="stat-sub">Active right now</div>
            </div>
            <div className="stat-card green">
              <div className="stat-icon-bg">✓</div>
              <div className="stat-label">Completed</div>
              <div className="stat-value">{done}</div>
              <div className="stat-sub">Tasks finished</div>
            </div>
            <div className="stat-card pink">
              <div className="stat-icon-bg">!</div>
              <div className="stat-label">Overdue</div>
              <div className="stat-value">{overdue}</div>
              <div className="stat-sub" style={{ color: overdue > 0 ? '#f56565' : 'inherit' }}>
                {overdue > 0 ? 'Need attention' : 'All on track'}
              </div>
            </div>
          </div>

          {/* Projects + Activity */}
          <div className="grid-2">
            {/* Projects */}
            <div className="card">
              <div className="card-header">
                <div>
                  <div className="card-title">Projects</div>
                  <div className="card-sub">{projects.length} total</div>
                </div>
                <button className="btn-primary" onClick={() => setShowModal(true)}>+ New Task</button>
              </div>
              <div className="card-body">
                <div className="projects-grid-sm">
                  {projects.map(p => {
                    const total    = p.tasks?.length || 0;
                    const doneTasks = p.tasks?.filter(t => t.status === 'done').length || 0;
                    const pct      = total ? Math.round((doneTasks / total) * 100) : 0;
                    return (
                      <div key={p.id} className="project-card" style={{ borderTop: `3px solid ${p.color}` }}>
                        <div className="project-card-header">
                          <div className="project-card-title">{p.name}</div>
                          <span className={`badge badge-${p.status}`}>{p.status.replace('_', ' ')}</span>
                        </div>
                        <div className="project-card-sub">{p.description || 'No description'}</div>
                        <div className="progress-section">
                          <div className="progress-label">
                            <span>Progress</span><span>{pct}%</span>
                          </div>
                          <div className="progress-bar">
                            <div className="progress-fill" style={{ width: pct + '%', background: p.color }}></div>
                          </div>
                        </div>
                        <div className="project-footer">
                          <div className="avatars">
                            {p.members?.slice(0, 3).map(m => (
                              <div key={m.user.id} className="avatar-sm" title={m.user.name}>
                                {m.user.name.charAt(0)}
                              </div>
                            ))}
                          </div>
                          <span className="task-count-sm">{total} tasks</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Activity */}
            <div className="card">
              <div className="card-header">
                <div>
                  <div className="card-title">Recent Activity</div>
                  <div className="card-sub">Latest updates</div>
                </div>
              </div>
              <div className="card-body" style={{ padding: '8px 16px' }}>
                {logs.length === 0 ? (
                  <div className="empty-state">No activity yet</div>
                ) : (
                  logs.map(log => (
                    <div key={log.id} className="activity-item">
                      <div className="activity-avatar" style={{ background: log.project?.color + '22', color: log.project?.color }}>
                        {log.user?.name?.charAt(0)}
                      </div>
                      <div className="activity-content">
                        <div className="activity-text">
                          <strong>{log.user?.name}</strong> — {log.description}
                        </div>
                        <div className="activity-time">{new Date(parseInt(log.createdAt)).toLocaleString()}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

        </div>
      </div>
      {showModal && <CreateTaskModal onClose={() => setShowModal(false)} onCreated={handleCreated} />}
    </div>
  );
}
