require('dotenv').config();
const bcrypt = require('bcryptjs');
const { connectDB, sequelize } = require('../config/db');
require('../models/index');
const { User, Project, Task, Comment, ProjectMember, Notification, ActivityLog } = require('../models');

const seed = async () => {
  await connectDB();
  await sequelize.sync({ force: true });
  console.log('🌱 Seeding database...');

  // Pre-hash password to avoid double-hashing
  const bcrypt = require('bcryptjs');
const salt = bcrypt.genSaltSync(10);
const pwd = bcrypt.hashSync('Admin@123', salt);
console.log('Generated hash:', pwd);
  console.log('✅ Password hashed');

  const admin = await User.create({ name: 'Ritika Chauhan', email: 'chauhanritika030@gmail.com', password: pwd, role: 'admin' });
  const pm    = await User.create({ name: 'Ravneet Kaur', email: 'ravneet@gmail.com',    password: pwd, role: 'team_member' });
  const dev1  = await User.create({ name: 'Shreya', email: 'shreya@gmail.com',  password: pwd, role: 'team_member' });
  const dev2  = await User.create({ name: 'Mishika',    email: 'mishika@gmail.com',  password: pwd, role: 'team_member' });
  console.log('✅ Users created');

  const p1 = await Project.create({ name: 'Apollo Redesign', description: 'Full UI redesign', status: 'active', color: '#6c7bff', ownerId: admin.id });
  const p2 = await Project.create({ name: 'Auth System',     description: 'JWT + RBAC',        status: 'active', color: '#3ecf8e', ownerId: pm.id });

  await ProjectMember.bulkCreate([
    { projectId: p1.id, userId: admin.id, role: 'project_manager' },
    { projectId: p1.id, userId: pm.id,    role: 'project_manager' },
    { projectId: p1.id, userId: dev1.id,  role: 'team_member' },
    { projectId: p1.id, userId: dev2.id,  role: 'team_member' },
    { projectId: p2.id, userId: pm.id,    role: 'project_manager' },
    { projectId: p2.id, userId: dev1.id,  role: 'team_member' },
  ]);
  console.log('✅ Projects + members created');

  const t1 = await Task.create({ title: 'Redesign dashboard layout', description: 'Use new component library', status: 'in_progress', priority: 'high', dueDate: '2025-03-20', tags: ['Frontend','Design'], projectId: p1.id, assigneeId: dev2.id, createdById: admin.id, position: 1 });
  const t2 = await Task.create({ title: 'JWT refresh token rotation', description: 'Secure token rotation',    status: 'todo',        priority: 'high', dueDate: '2025-03-18', tags: ['Security','Backend'], projectId: p2.id, assigneeId: dev1.id, createdById: pm.id, position: 1 });
  const t3 = await Task.create({ title: 'Setup RBAC middleware',      description: 'Role based access',        status: 'done',        priority: 'medium', tags: ['Backend'],  projectId: p2.id, assigneeId: dev1.id, createdById: pm.id, position: 2 });
  const t4 = await Task.create({ title: 'Update API documentation',   description: 'Add new endpoints',        status: 'todo',        priority: 'low',    tags: ['Docs'],     projectId: p1.id, assigneeId: dev1.id, createdById: admin.id, position: 2 });

  const c1 = await Comment.create({ content: 'Should we use shadcn/ui or custom components?', taskId: t1.id, authorId: dev2.id });
  await Comment.create({ content: 'I think shadcn/ui is better — more flexible!', taskId: t1.id, authorId: admin.id, parentId: c1.id });

  await Notification.create({ type: 'task_assigned', isRead: false, message: `You were assigned "${t1.title}"`, userId: dev2.id, triggeredById: admin.id, meta: { taskId: t1.id } });
  await Notification.create({ type: 'task_assigned', isRead: false, message: `You were assigned "${t2.title}"`, userId: dev1.id, triggeredById: pm.id,    meta: { taskId: t2.id } });

  await ActivityLog.create({ action: 'created_project', entity: 'project', entityId: p1.id, description: 'Created project "Apollo Redesign"', userId: admin.id, projectId: p1.id });
  await ActivityLog.create({ action: 'created_task',    entity: 'task',    entityId: t1.id, description: 'Created task "Redesign dashboard layout"', userId: admin.id, projectId: p1.id });

  console.log('✅ Tasks, Comments, Notifications, Activity logs seeded');
  console.log('\n🎉 Database seeded successfully!\n');
  console.log('Login credentials:');
  console.log('  admin@taskflow.com  /  Admin@123  (Admin)');
  console.log('  pm@taskflow.com     /  Admin@123  (Project Manager)');
  console.log('  dev1@taskflow.com   /  Admin@123  (Team Member)');
  console.log('  dev2@taskflow.com   /  Admin@123  (Team Member)\n');
  process.exit(0);
};

seed().catch(err => { console.error('❌ Seed failed:', err.message); process.exit(1); });
