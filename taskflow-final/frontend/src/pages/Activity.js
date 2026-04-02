import React from 'react';
import { useQuery } from '@apollo/client';
import Sidebar from '../components/Sidebar';
import Navbar  from '../components/Navbar';
import { GET_ACTIVITY } from '../utils/queries';

export default function Activity() {
  const { data, loading } = useQuery(GET_ACTIVITY, { variables: { page: 1, limit: 50 } });
  const logs = data?.activityLog?.logs || [];

  const actionColors = {
    created_task:    '#6c7bff',
    moved_task:      '#f5a623',
    assigned_task:   '#3ecf8e',
    added_comment:   '#d66df0',
    created_project: '#3ecf8e',
    added_member:    '#f5a623',
  };

  return (
    <div className="layout">
      <Sidebar />
      <div className="main">
        <Navbar title="Activity Log" />
        <div className="content">
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Full Activity Log</div>
                <div className="card-sub">Complete audit trail — {data?.activityLog?.total || 0} entries</div>
              </div>
            </div>
            <div className="card-body" style={{ padding: '0 20px' }}>
              {loading ? (
                <div className="loading">Loading activity...</div>
              ) : logs.length === 0 ? (
                <div className="empty-state">No activity yet</div>
              ) : (
                logs.map((log, i) => (
                  <div key={log.id} className="activity-item-full">
                    <div className="activity-timeline">
                      <div className="timeline-dot" style={{ background: actionColors[log.action] || '#888' }}></div>
                      {i < logs.length - 1 && <div className="timeline-line"></div>}
                    </div>
                    <div className="activity-avatar" style={{ background: (actionColors[log.action] || '#888') + '22', color: actionColors[log.action] || '#888' }}>
                      {log.user?.name?.charAt(0)}
                    </div>
                    <div className="activity-content">
                      <div className="activity-text">
                        <strong>{log.user?.name}</strong> — {log.description}
                        {log.project && <span className="activity-project" style={{ color: log.project?.color }}> in {log.project?.name}</span>}
                      </div>
                      <div className="activity-meta">
                        <span className="activity-action" style={{ background: (actionColors[log.action] || '#888') + '22', color: actionColors[log.action] || '#888' }}>
                          {log.action.replace(/_/g, ' ')}
                        </span>
                        <span className="activity-time">{new Date(parseInt(log.createdAt)).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
