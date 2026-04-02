# TaskFlow — Task Management System

## Tech Stack
- **Backend**: Node.js, Express, GraphQL, Sequelize, MySQL, Socket.io, JWT
- **Frontend**: React, Apollo Client, React Router

---

## Setup Instructions

### Step 1 — MySQL Database banao
```sql
CREATE DATABASE taskflow_db;
```

### Step 2 — Backend setup
```bash
cd backend

# .env mein apna MySQL password daalo
# DB_PASSWORD= ke baad password likho

npm install
node seeders/seed.js
npm run dev
```

Server chalega: http://localhost:4000/graphql

### Step 3 — Frontend setup
```bash
cd frontend
npm install
npm start
```

App chalegi: http://localhost:3000

---

## Login Credentials
```
admin@taskflow.com  /  Admin@123  (Admin)
pm@taskflow.com     /  Admin@123  (Project Manager)
dev1@taskflow.com   /  Admin@123  (Team Member)
dev2@taskflow.com   /  Admin@123  (Team Member)
```

---

## Features
- JWT Authentication + Refresh Tokens
- Role-based Access Control (Admin, PM, Member)
- Projects CRUD
- Tasks with status (Todo / In Progress / Done)
- Task assignment + due dates + tags
- Comments (threaded)
- Real-time notifications (Socket.io)
- Activity Log
- GraphQL API
