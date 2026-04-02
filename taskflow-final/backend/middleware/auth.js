const { verifyAccessToken } = require('../utils/jwt');
const { User } = require('../models');

const authenticate = async (req) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) throw new Error('No token provided');
  const token = authHeader.split(' ')[1];
  try {
    const decoded = verifyAccessToken(token);
    const user = await User.findByPk(decoded.id);
    if (!user || !user.isActive) throw new Error('User not found or inactive');
    return user;
  } catch (err) {
    throw new Error('Invalid or expired token');
  }
};

const ROLES = { ADMIN: 'admin', PM: 'project_manager', MEMBER: 'team_member' };

const isProjectMember = async (userId, projectId) => {
  const { ProjectMember } = require('../models');
  const m = await ProjectMember.findOne({ where: { userId, projectId } });
  return !!m;
};

const isProjectManager = async (userId, projectId) => {
  const { Project, ProjectMember } = require('../models');
  const project = await Project.findByPk(projectId);
  if (project?.ownerId === userId) return true;
  const m = await ProjectMember.findOne({ where: { userId, projectId, role: 'project_manager' } });
  return !!m;
};

module.exports = { authenticate, ROLES, isProjectMember, isProjectManager };
