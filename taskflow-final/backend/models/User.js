const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const bcrypt = require('bcryptjs');

const User = sequelize.define('User', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  password: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.ENUM('admin', 'project_manager', 'team_member'), defaultValue: 'team_member' },
  avatar: { type: DataTypes.STRING, defaultValue: null },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  lastLogin: { type: DataTypes.DATE, defaultValue: null },
  refreshToken: { type: DataTypes.TEXT, defaultValue: null }
}, {
  tableName: 'users',
  timestamps: true,
hooks: {
  beforeCreate: async (user) => {
    if (user.password && !user.password.startsWith('$2')) {
      user.password = await bcrypt.hash(user.password, 12);
    }
  },
  beforeUpdate: async (user) => {
    if (user.changed('password') && user.password && !user.password.startsWith('$2')) {
      user.password = await bcrypt.hash(user.password, 12);
    }
  }
}
});

User.prototype.comparePassword = async function(plain) {
  return bcrypt.compare(plain, this.password);
};

User.prototype.toJSON = function() {
  const values = { ...this.get() };
  delete values.password;
  delete values.refreshToken;
  return values;
};

module.exports = User;
