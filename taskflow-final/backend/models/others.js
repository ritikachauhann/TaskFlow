const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Comment = sequelize.define('Comment', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  content: { type: DataTypes.TEXT, allowNull: false },
  taskId: { type: DataTypes.UUID, allowNull: false },
  authorId: { type: DataTypes.UUID, allowNull: false },
  parentId: { type: DataTypes.UUID, defaultValue: null }
}, { tableName: 'comments', timestamps: true });

const Notification = sequelize.define('Notification', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  type: { type: DataTypes.ENUM('task_assigned','task_status_changed','comment_added','task_overdue','project_member_added','task_due_soon'), allowNull: false },
  message: { type: DataTypes.TEXT, allowNull: false },
  isRead: { type: DataTypes.BOOLEAN, defaultValue: false },
  meta: { type: DataTypes.JSON, defaultValue: {} },
  userId: { type: DataTypes.UUID, allowNull: false },
  triggeredById: { type: DataTypes.UUID, defaultValue: null }
}, { tableName: 'notifications', timestamps: true });

const ActivityLog = sequelize.define('ActivityLog', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  action: { type: DataTypes.STRING, allowNull: false },
  entity: { type: DataTypes.STRING, allowNull: false },
  entityId: { type: DataTypes.UUID, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
  meta: { type: DataTypes.JSON, defaultValue: {} },
  projectId: { type: DataTypes.UUID, defaultValue: null },
  userId: { type: DataTypes.UUID, allowNull: false }
}, { tableName: 'activity_logs', timestamps: true, updatedAt: false });

const ProjectMember = sequelize.define('ProjectMember', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  projectId: { type: DataTypes.UUID, allowNull: false },
  userId: { type: DataTypes.UUID, allowNull: false },
  role: { type: DataTypes.ENUM('project_manager','team_member'), defaultValue: 'team_member' },
  joinedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, { tableName: 'project_members', timestamps: false });

module.exports = { Comment, Notification, ActivityLog, ProjectMember };
