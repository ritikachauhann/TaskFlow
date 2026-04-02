import React from 'react';
import { useMutation } from '@apollo/client';
import { MOVE_TASK, DELETE_TASK, GET_TASKS } from '../utils/queries';

const priorityColors = { high: '#f56565', medium: '#f5a623', low: '#3ecf8e' };

const nextStatus = {
  todo:        'in_progress',
  in_progress: 'done',
  done:        null,
};

export default function TaskCard({ task, onRefetch }) {
  const [moveTask]   = useMutation(MOVE_TASK);
  const [deleteTask] = useMutation(DELETE_TASK);

  const handleMove = async () => {
    const next = nextStatus[task.status];
    if (!next) return;
    try {
      await moveTask({ variables: { id: task.id, status: next } });
      if (onRefetch) onRefetch();
    } catch (err) { console.error(err); }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await deleteTask({ variables: { id: task.id } });
      if (onRefetch) onRefetch();
    } catch (err) { console.error(err); }
  };

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';

  return (
    <div className="task-card">
      <div className="task-priority" style={{ color: priorityColors[task.priority] }}>
        ● {task.priority}
      </div>
      <div className="task-title">{task.title}</div>

      {task.tags?.length > 0 && (
        <div className="task-tags">
          {task.tags.map(tag => <span key={tag} className="tag">{tag}</span>)}
        </div>
      )}

      <div className="task-meta">
        <span className={`task-due ${isOverdue ? 'overdue' : ''}`}>
          {task.dueDate ? `${isOverdue ? '⏰' : '📅'} ${task.dueDate}` : ''}
        </span>
        {task.assignee && (
          <div className="task-assignee" title={task.assignee.name}>
            {task.assignee.name.charAt(0)}
          </div>
        )}
      </div>

      {task.commentCount > 0 && (
        <div className="task-comments">💬 {task.commentCount} comments</div>
      )}

      <div className="task-actions">
        {nextStatus[task.status] && (
          <button className="move-btn" onClick={handleMove}>
            → {nextStatus[task.status].replace('_', ' ')}
          </button>
        )}
        <button className="delete-btn" onClick={handleDelete}>🗑</button>
      </div>
    </div>
  );
}
