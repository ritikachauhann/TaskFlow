require('dotenv').config();
const { User, Project, Task, Comment, Notification, ActivityLog, ProjectMember } = require('../../models');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../../utils/jwt');
const { authenticate, ROLES, isProjectMember, isProjectManager } = require('../../middleware/auth');
const { activities } = require('../../utils/activityLogger');

// ── Auth wrapper ──────────────────────────────────────
const withAuth = (fn) => async (args, ctx) => {
  ctx.user = await authenticate(ctx.req);
  return fn(args, ctx);
};

// ── Auth resolvers ────────────────────────────────────
const register = async ({ input }) => {
  const { name, email, password, role } = input;
  const existing = await User.findOne({ where: { email } });
  if (existing) throw new Error('Email already registered');
const count = await User.count();
let userRole = role || 'team_member';

// Agar admin already exist karta hai toh dobara admin nahi ban sakta
if (role === 'admin') {
  const adminExists = await User.findOne({ where: { role: 'admin' } });
  if (adminExists) throw new Error('Admin already exists. Only one admin allowed.');
}

// Pehla user automatically admin
if (count === 0) userRole = 'admin';
```

Save karo — ab agar koi dobara admin register karne ki koshish kare toh error aayega:
```
"Admin already exists. Only one admin allowed."
  const user = await User.create({ name, email, password, role: userRole });
  const accessToken  = generateAccessToken({ id: user.id, role: user.role });
  const refreshToken = generateRefreshToken({ id: user.id });
  await user.update({ refreshToken });
  return { accessToken, refreshToken, user };
};

const login = async ({ input }) => {
  const { email, password } = input;
  const user = await User.findOne({ where: { email } });
  if (!user) throw new Error('Invalid email or password');
  const valid = await user.comparePassword(password);
  if (!valid) throw new Error('Invalid email or password');
  if (!user.isActive) throw new Error('Account deactivated');
  const accessToken  = generateAccessToken({ id: user.id, role: user.role });
  const refreshToken = generateRefreshToken({ id: user.id });
  await user.update({ refreshToken, lastLogin: new Date() });
  return { accessToken, refreshToken, user };
};

const logout = async (_, { user }) => {
  await user.update({ refreshToken: null });
  return true;
};

const refreshTokenFn = async ({ token }) => {
  try {
    const decoded = verifyRefreshToken(token);
    const user = await User.findByPk(decoded.id);
    if (!user || user.refreshToken !== token) throw new Error('Invalid refresh token');
    const accessToken = generateAccessToken({ id: user.id, role: user.role });
    const newRefresh  = generateRefreshToken({ id: user.id });
    await user.update({ refreshToken: newRefresh });
    return { accessToken, refreshToken: newRefresh, user };
  } catch {
    throw new Error('Invalid or expired refresh token');
  }
};

// ── Project resolvers ─────────────────────────────────
const projects = async ({ status }, { user }) => {
  const where = {};
  if (user.role === ROLES.ADMIN) {
    if (status) where.status = status;
  } else {
    const memberOf = await ProjectMember.findAll({ where: { userId: user.id } });
    const ids = [...new Set([...memberOf.map(m => m.projectId)])];
    where.id = { [Op.in]: ids.length ? ids : ['none'] };
    if (status) where.status = status;
  }
  return Project.findAll({
    where,
    include: [
      { model: User, as: 'owner' },
      { model: Task, as: 'tasks' },
      { model: ProjectMember, as: 'projectMembers', include: [{ model: User, as: 'user' }] }
    ],
    order: [['createdAt', 'DESC']]
  });
};

const project = async ({ id }) => {
  const p = await Project.findByPk(id, {
    include: [
      { model: User, as: 'owner' },
      { model: Task, as: 'tasks', include: [{ model: User, as: 'assignee' }] },
      { model: ProjectMember, as: 'projectMembers', include: [{ model: User, as: 'user' }] }
    ]
  });
  if (!p) throw new Error('Project not found');
  return p;
};

const createProject = async ({ input }, { user }) => {
  if (![ROLES.ADMIN, ROLES.PM].includes(user.role)) throw new Error('Only Admin/PM can create projects');
  const p = await Project.create({ ...input, ownerId: user.id });
  await ProjectMember.create({ projectId: p.id, userId: user.id, role: 'project_manager' });
  await activities.projectCreated(user.id, p);
  return Project.findByPk(p.id, { include: [{ model: User, as: 'owner' }] });
};

const updateProject = async ({ id, input }, { user }) => {
  const p = await Project.findByPk(id);
  if (!p) throw new Error('Project not found');
  const canEdit = user.role === ROLES.ADMIN || await isProjectManager(user.id, id);
  if (!canEdit) throw new Error('Not authorized');
  await p.update(input);
  return Project.findByPk(id, { include: [{ model: User, as: 'owner' }] });
};

const deleteProject = async ({ id }, { user }) => {
  const p = await Project.findByPk(id);
  if (!p) throw new Error('Project not found');
  if (user.role !== ROLES.ADMIN && p.ownerId !== user.id) throw new Error('Not authorized');
  await p.destroy();
  return true;
};

const addProjectMember = async ({ projectId, userId, role }, { user }) => {
  const canManage = user.role === ROLES.ADMIN || await isProjectManager(user.id, projectId);
  if (!canManage) throw new Error('Not authorized');
  const targetUser = await User.findByPk(userId);
  if (!targetUser) throw new Error('User not found');
  const existing = await ProjectMember.findOne({ where: { projectId, userId } });
  if (existing) throw new Error('Already a member');
  const member = await ProjectMember.create({ projectId, userId, role: role || 'team_member' });
  const p = await Project.findByPk(projectId);
  await Notification.create({ type: 'project_member_added', message: `You were added to "${p.name}"`, userId, triggeredById: user.id, meta: { projectId } });
  try { const io = require('../sockets/socketManager').getIO(); io.to(`user_${userId}`).emit('notification', { type: 'project_member_added', message: `You were added to "${p.name}"` }); } catch {}
  return ProjectMember.findByPk(member.id, { include: [{ model: User, as: 'user' }] });
};

const removeProjectMember = async ({ projectId, userId }, { user }) => {
  const canManage = user.role === ROLES.ADMIN || await isProjectManager(user.id, projectId);
  if (!canManage) throw new Error('Not authorized');
  const member = await ProjectMember.findOne({ where: { projectId, userId } });
  if (!member) throw new Error('Not a member');
  await member.destroy();
  return true;
};

// ── Task resolvers ────────────────────────────────────
const tasks = async ({ filters = {}, page = 1, limit = 10 }, { user }) => {
  const where = {};
  const { status, priority, assigneeId, projectId, search, overdue } = filters;
  if (status)     where.status     = status;
  if (priority)   where.priority   = priority;
  if (assigneeId) where.assigneeId = assigneeId;
  if (projectId)  where.projectId  = projectId;
  if (search)     where[Op.or] = [{ title: { [Op.like]: `%${search}%` } }, { description: { [Op.like]: `%${search}%` } }];
  if (overdue)  { where.dueDate = { [Op.lt]: new Date() }; where.status = { [Op.ne]: 'done' }; }
  if (user.role !== ROLES.ADMIN) {
    const memberOf = await ProjectMember.findAll({ where: { userId: user.id } });
    const ids = memberOf.map(m => m.projectId);
    where.projectId = ids.length ? { [Op.in]: ids } : { [Op.in]: ['none'] };
  }
  const offset = (page - 1) * limit;
  const { count, rows } = await Task.findAndCountAll({
    where,
    include: [
      { model: User,    as: 'assignee',  attributes: ['id','name','email','avatar'] },
      { model: User,    as: 'createdBy', attributes: ['id','name'] },
      { model: Project, as: 'project',   attributes: ['id','name','color'] }
    ],
    order: [['position','ASC'],['createdAt','DESC']],
    limit, offset
  });
  return { tasks: rows, total: count, page, totalPages: Math.ceil(count / limit) };
};

const task = async ({ id }) => {
  const t = await Task.findByPk(id, {
    include: [
      { model: User,    as: 'assignee',  attributes: ['id','name','email','avatar'] },
      { model: User,    as: 'createdBy', attributes: ['id','name'] },
      { model: Project, as: 'project' },
      { model: Comment, as: 'comments', include: [{ model: User, as: 'author', attributes: ['id','name','avatar'] }, { model: Comment, as: 'replies', include: [{ model: User, as: 'author', attributes: ['id','name','avatar'] }] }], where: { parentId: null }, required: false }
    ]
  });
  if (!t) throw new Error('Task not found');
  return t;
};

const myTasks = async ({ status }, { user }) => {
  const where = { assigneeId: user.id };
  if (status) where.status = status;
  return Task.findAll({ where, include: [{ model: Project, as: 'project', attributes: ['id','name','color'] }], order: [['dueDate','ASC']] });
};

const createTask = async ({ input }, { user }) => {
  const { projectId, assigneeId } = input;
  const canCreate = user.role === ROLES.ADMIN || await isProjectMember(user.id, projectId) || await isProjectManager(user.id, projectId);
  if (!canCreate) throw new Error('Not a project member');
  const maxPos = await Task.max('position', { where: { projectId, status: 'todo' } });
  const t = await Task.create({ ...input, createdById: user.id, position: (maxPos || 0) + 1 });
  await activities.taskCreated(user.id, t);
  if (assigneeId && assigneeId !== user.id) {
    await Notification.create({ type: 'task_assigned', message: `You were assigned "${t.title}"`, userId: assigneeId, triggeredById: user.id, meta: { taskId: t.id } });
    try { const io = require('../sockets/socketManager').getIO(); io.to(`user_${assigneeId}`).emit('notification', { type: 'task_assigned', message: `You were assigned "${t.title}"` }); } catch {}
  }
  return Task.findByPk(t.id, { include: [{ model: User, as: 'assignee', attributes: ['id','name','avatar'] }, { model: User, as: 'createdBy', attributes: ['id','name'] }, { model: Project, as: 'project' }] });
};

const updateTask = async ({ id, input }, { user }) => {
  const t = await Task.findByPk(id);
  if (!t) throw new Error('Task not found');
  const canEdit = user.role === ROLES.ADMIN || t.createdById === user.id || t.assigneeId === user.id || await isProjectManager(user.id, t.projectId);
  if (!canEdit) throw new Error('Not authorized');
  const oldStatus = t.status;
  await t.update(input);
  if (input.status && input.status !== oldStatus) {
    await activities.taskMoved(user.id, t, oldStatus, input.status);
    try {
      const io = require('../sockets/socketManager').getIO();
      const members = await ProjectMember.findAll({ where: { projectId: t.projectId } });
      for (const m of members) {
        if (m.userId !== user.id) io.to(`user_${m.userId}`).emit('taskUpdated', { taskId: t.id, status: input.status });
      }
    } catch {}
  }
  return Task.findByPk(id, { include: [{ model: User, as: 'assignee', attributes: ['id','name','avatar'] }, { model: User, as: 'createdBy', attributes: ['id','name'] }, { model: Project, as: 'project' }] });
};

const deleteTask = async ({ id }, { user }) => {
  const t = await Task.findByPk(id);
  if (!t) throw new Error('Task not found');
  const canDelete = user.role === ROLES.ADMIN || t.createdById === user.id || await isProjectManager(user.id, t.projectId);
  if (!canDelete) throw new Error('Not authorized');
  await t.destroy();
  return true;
};

const moveTask = async ({ id, status }, { user }) => {
  const t = await Task.findByPk(id);
  if (!t) throw new Error('Task not found');
  const oldStatus = t.status;
  await t.update({ status });
  await activities.taskMoved(user.id, t, oldStatus, status);
  try { const io = require('../sockets/socketManager').getIO(); io.to(`project_${t.projectId}`).emit('taskMoved', { taskId: t.id, fromStatus: oldStatus, toStatus: status }); } catch {}
  return t;
};

const assignTask = async ({ taskId, userId }, { user }) => {
  const t = await Task.findByPk(taskId);
  if (!t) throw new Error('Task not found');
  const canAssign = user.role === ROLES.ADMIN || await isProjectManager(user.id, t.projectId);
  if (!canAssign) throw new Error('Not authorized');
  await t.update({ assigneeId: userId });
  if (userId) {
    await Notification.create({ type: 'task_assigned', message: `You were assigned "${t.title}"`, userId, triggeredById: user.id, meta: { taskId: t.id } });
    try { const io = require('../sockets/socketManager').getIO(); io.to(`user_${userId}`).emit('notification', { type: 'task_assigned', message: `You were assigned "${t.title}"` }); } catch {}
  }
  return Task.findByPk(taskId, { include: [{ model: User, as: 'assignee', attributes: ['id','name','avatar'] }] });
};

// ── Comment resolvers ─────────────────────────────────
const comments = async ({ taskId }) => {
  return Comment.findAll({
    where: { taskId, parentId: null },
    include: [{ model: User, as: 'author', attributes: ['id','name','avatar'] }, { model: Comment, as: 'replies', include: [{ model: User, as: 'author', attributes: ['id','name','avatar'] }] }],
    order: [['createdAt','ASC']]
  });
};

const addComment = async ({ taskId, content, parentId }, { user }) => {
  const t = await Task.findByPk(taskId);
  if (!t) throw new Error('Task not found');
  const c = await Comment.create({ content, taskId, authorId: user.id, parentId: parentId || null });
  await activities.commentAdded(user.id, c, t);
  const notifyUsers = new Set();
  if (t.assigneeId  && t.assigneeId  !== user.id) notifyUsers.add(t.assigneeId);
  if (t.createdById && t.createdById !== user.id) notifyUsers.add(t.createdById);
  try {
    const io = require('../sockets/socketManager').getIO();
    for (const uid of notifyUsers) {
      await Notification.create({ type: 'comment_added', message: `${user.name} commented on "${t.title}"`, userId: uid, triggeredById: user.id, meta: { taskId, commentId: c.id } });
      io.to(`user_${uid}`).emit('notification', { type: 'comment_added', message: `${user.name} commented on "${t.title}"` });
    }
    io.to(`task_${taskId}`).emit('newComment', { taskId, commentId: c.id });
  } catch {}
  return Comment.findByPk(c.id, { include: [{ model: User, as: 'author', attributes: ['id','name','avatar'] }, { model: Comment, as: 'replies', include: [{ model: User, as: 'author', attributes: ['id','name','avatar'] }] }] });
};

const updateComment = async ({ id, content }, { user }) => {
  const c = await Comment.findByPk(id);
  if (!c) throw new Error('Comment not found');
  if (c.authorId !== user.id && user.role !== ROLES.ADMIN) throw new Error('Not authorized');
  await c.update({ content });
  return Comment.findByPk(id, { include: [{ model: User, as: 'author', attributes: ['id','name','avatar'] }] });
};

const deleteComment = async ({ id }, { user }) => {
  const c = await Comment.findByPk(id);
  if (!c) throw new Error('Comment not found');
  if (c.authorId !== user.id && user.role !== ROLES.ADMIN) throw new Error('Not authorized');
  await c.destroy();
  return true;
};

// ── Notification resolvers ────────────────────────────
const notifications = async ({ unreadOnly }, { user }) => {
  const where = { userId: user.id };
  if (unreadOnly) where.isRead = false;
  return Notification.findAll({ where, include: [{ model: User, as: 'triggeredBy', attributes: ['id','name','avatar'] }], order: [['createdAt','DESC']], limit: 50 });
};

const unreadCount = async (_, { user }) => Notification.count({ where: { userId: user.id, isRead: false } });

const markNotificationRead = async ({ id }, { user }) => {
  const n = await Notification.findOne({ where: { id, userId: user.id } });
  if (!n) throw new Error('Not found');
  await n.update({ isRead: true });
  return n;
};

const markAllNotificationsRead = async (_, { user }) => {
  await Notification.update({ isRead: true }, { where: { userId: user.id, isRead: false } });
  return true;
};

const activityLog = async ({ projectId, page = 1, limit = 20 }, { user }) => {
  const where = {};
  const offset = (page - 1) * limit;
  if (projectId) where.projectId = projectId;
  if (user.role !== 'admin') {
    const memberOf = await ProjectMember.findAll({ where: { userId: user.id } });
    const ids = memberOf.map(m => m.projectId);
    where.projectId = ids.length ? { [Op.in]: ids } : { [Op.in]: ['none'] };
  }
  const { count, rows } = await ActivityLog.findAndCountAll({
    where,
    include: [{ model: User, as: 'user', attributes: ['id','name','avatar'] }, { model: Project, as: 'project', attributes: ['id','name','color'] }],
    order: [['createdAt','DESC']],
    limit, offset
  });
  return { logs: rows, total: count, page, totalPages: Math.ceil(count / limit) };
};

// ── Root resolver ─────────────────────────────────────
const rootResolver = {
  // Public
  register,
  login,
  refreshToken: refreshTokenFn,

  // Auth required
  logout:       withAuth(logout),
  me:           withAuth(async (_, { user }) => User.findByPk(user.id)),
  users:        withAuth(async (_, { user }) => { if (user.role !== 'admin') throw new Error('Admin only'); return User.findAll({ order: [['createdAt','DESC']] }); }),
  user:         withAuth(async ({ id }) => { const u = await User.findByPk(id); if (!u) throw new Error('Not found'); return u; }),

  projects:            withAuth(projects),
  project:             withAuth(project),
  createProject:       withAuth(createProject),
  updateProject:       withAuth(updateProject),
  deleteProject:       withAuth(deleteProject),
  addProjectMember:    withAuth(addProjectMember),
  removeProjectMember: withAuth(removeProjectMember),

  tasks:      withAuth(tasks),
  task:       withAuth(task),
  myTasks:    withAuth(myTasks),
  createTask: withAuth(createTask),
  updateTask: withAuth(updateTask),
  deleteTask: withAuth(deleteTask),
  moveTask:   withAuth(moveTask),
  assignTask: withAuth(assignTask),

  comments:      withAuth(comments),
  addComment:    withAuth(addComment),
  updateComment: withAuth(updateComment),
  deleteComment: withAuth(deleteComment),

  notifications:            withAuth(notifications),
  unreadCount:              withAuth(unreadCount),
  markNotificationRead:     withAuth(markNotificationRead),
  markAllNotificationsRead: withAuth(markAllNotificationsRead),
  activityLog:              withAuth(activityLog),
};

module.exports = rootResolver;
