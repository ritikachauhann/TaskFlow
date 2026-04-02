import React, { useState } from 'react';
import { useQuery } from '@apollo/client';
import Sidebar from '../components/Sidebar';
import Navbar  from '../components/Navbar';
import TaskCard from '../components/TaskCard';
import CreateTaskModal from '../components/CreateTaskModal';
import { GET_TASKS } from '../utils/queries';

const COLUMNS = [
  { id: 'todo',        label: 'Todo',        color: '#888780' },
  { id: 'in_progress', label: 'In Progress', color: '#f5a623' },
  { id: 'done',        label: 'Done',        color: '#3ecf8e' },
];

export default function Board() {
  const [showModal,   setShowModal]   = useState(false);
  const [filterPriority, setFilterPriority] = useState('');

  const { data, loading, refetch } = useQuery(GET_TASKS, {
    variables: {
      filters: filterPriority ? { priority: filterPriority } : {},
      page: 1, limit: 100
    }
  });

  const tasks = data?.tasks?.tasks || [];

  return (
    <div className="layout">
      <Sidebar />
      <div className="main">
        <Navbar title="Task Board" />
        <div className="content board-content">

          <div className="board-topbar">
            <div className="board-filters">
              <select
                className="filter-select"
                value={filterPriority}
                onChange={e => setFilterPriority(e.target.value)}
              >
                <option value="">All priorities</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
              <span className="task-count-label">{tasks.length} tasks</span>
            </div>
            <button className="btn-primary" onClick={() => setShowModal(true)}>+ New Task</button>
          </div>

          {loading ? (
            <div className="loading">Loading tasks...</div>
          ) : (
            <div className="board">
              {COLUMNS.map(col => {
                const colTasks = tasks.filter(t => t.status === col.id);
                return (
                  <div key={col.id} className="column">
                    <div className="column-header">
                      <div className="col-dot" style={{ background: col.color }}></div>
                      <span className="col-title">{col.label}</span>
                      <span className="col-count">{colTasks.length}</span>
                    </div>
                    <div className="column-body">
                      {colTasks.length === 0 ? (
                        <div className="col-empty">No tasks</div>
                      ) : (
                        colTasks.map(task => (
                          <TaskCard key={task.id} task={task} onRefetch={refetch} />
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
      {showModal && <CreateTaskModal onClose={() => setShowModal(false)} onCreated={refetch} />}
    </div>
  );
}
