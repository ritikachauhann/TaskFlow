const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Task = sequelize.define('Task', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  title: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT, defaultValue: null },
  status: { type: DataTypes.ENUM('todo', 'in_progress', 'done'), defaultValue: 'todo' },
  priority: { type: DataTypes.ENUM('low', 'medium', 'high'), defaultValue: 'medium' },
  dueDate: { type: DataTypes.DATEONLY, defaultValue: null },
  position: { type: DataTypes.INTEGER, defaultValue: 0 },
  tags: { type: DataTypes.JSON, defaultValue: [] },
  projectId: { type: DataTypes.UUID, allowNull: false },
  assigneeId: { type: DataTypes.UUID, defaultValue: null },
  createdById: { type: DataTypes.UUID, allowNull: false }
}, { tableName: 'tasks', timestamps: true });

module.exports = Task;
