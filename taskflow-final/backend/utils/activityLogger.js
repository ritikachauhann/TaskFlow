const { ActivityLog } = require('../models');

const logActivity = async ({ userId, action, entity, entityId, description, projectId = null, meta = {} }) => {
  try {
    await ActivityLog.create({ userId, action, entity, entityId, description, projectId, meta });
  } catch (err) {
    console.error('Activity log error:', err.message);
  }
};

const activities = {
  taskCreated:    (userId, task)           => logActivity({ userId, action: 'created_task',    entity: 'task',    entityId: task.id,    description: `Created task "${task.title}"`,              projectId: task.projectId }),
  taskMoved:      (userId, task, from, to) => logActivity({ userId, action: 'moved_task',      entity: 'task',    entityId: task.id,    description: `Moved "${task.title}" from ${from} to ${to}`,projectId: task.projectId, meta: { from, to } }),
  taskAssigned:   (userId, task, name)     => logActivity({ userId, action: 'assigned_task',   entity: 'task',    entityId: task.id,    description: `Assigned "${task.title}" to ${name}`,        projectId: task.projectId }),
  commentAdded:   (userId, comment, task)  => logActivity({ userId, action: 'added_comment',   entity: 'comment', entityId: comment.id, description: `Commented on "${task.title}"`,               projectId: task.projectId }),
  projectCreated: (userId, project)        => logActivity({ userId, action: 'created_project', entity: 'project', entityId: project.id, description: `Created project "${project.name}"`,          projectId: project.id }),
  memberAdded:    (userId, project, member)=> logActivity({ userId, action: 'added_member',    entity: 'project', entityId: project.id, description: `Added ${member.name} to "${project.name}"`,  projectId: project.id }),
};

module.exports = { logActivity, activities };
