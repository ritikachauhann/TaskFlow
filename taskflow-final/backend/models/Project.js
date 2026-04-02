const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Project = sequelize.define('Project', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT, defaultValue: null },
  status: { type: DataTypes.ENUM('active', 'on_hold', 'completed', 'archived'), defaultValue: 'active' },
  color: { type: DataTypes.STRING(7), defaultValue: '#6c7bff' },
  startDate: { type: DataTypes.DATEONLY, defaultValue: null },
  endDate: { type: DataTypes.DATEONLY, defaultValue: null },
  ownerId: { type: DataTypes.UUID, allowNull: false }
}, { tableName: 'projects', timestamps: true });

module.exports = Project;
