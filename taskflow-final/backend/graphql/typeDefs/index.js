const typeDefs = `
  enum Role { admin project_manager team_member }
  enum ProjectStatus { active on_hold completed archived }
  enum TaskStatus { todo in_progress done }
  enum Priority { low medium high }
  enum NotificationType { task_assigned task_status_changed comment_added task_overdue project_member_added task_due_soon }

  type User { id: ID! name: String! email: String! role: Role! avatar: String isActive: Boolean! lastLogin: String createdAt: String! updatedAt: String! }
  type AuthPayload { accessToken: String! refreshToken: String! user: User! }
  type ProjectMember { id: ID! user: User! role: String! joinedAt: String! }
  type Project { id: ID! name: String! description: String status: ProjectStatus! color: String! startDate: String endDate: String owner: User! members: [ProjectMember] tasks: [Task] taskCount: Int createdAt: String! updatedAt: String! }
  type Task { id: ID! title: String! description: String status: TaskStatus! priority: Priority! dueDate: String tags: [String] position: Int project: Project! assignee: User createdBy: User! commentCount: Int createdAt: String! updatedAt: String! }
  type Comment { id: ID! content: String! task: Task! author: User! replies: [Comment] createdAt: String! updatedAt: String! }
  type Notification { id: ID! type: NotificationType! message: String! isRead: Boolean! meta: String triggeredBy: User createdAt: String! }
  type ActivityLog { id: ID! action: String! entity: String! entityId: ID! description: String! user: User! project: Project createdAt: String! }
  type PaginatedTasks { tasks: [Task!]! total: Int! page: Int! totalPages: Int! }
  type PaginatedActivity { logs: [ActivityLog!]! total: Int! page: Int! totalPages: Int! }

  input RegisterInput { name: String! email: String! password: String! role: Role }
  input LoginInput { email: String! password: String! }
  input CreateProjectInput { name: String! description: String color: String startDate: String endDate: String }
  input UpdateProjectInput { name: String description: String status: ProjectStatus color: String endDate: String }
  input CreateTaskInput { title: String! description: String projectId: ID! priority: Priority dueDate: String assigneeId: ID tags: [String] }
  input UpdateTaskInput { title: String description: String status: TaskStatus priority: Priority dueDate: String assigneeId: ID tags: [String] position: Int }
  input TaskFilters { status: TaskStatus priority: Priority assigneeId: ID projectId: ID search: String overdue: Boolean }

  type Query {
    me: User!
    users: [User!]!
    projects(status: ProjectStatus): [Project!]!
    project(id: ID!): Project!
    tasks(filters: TaskFilters, page: Int, limit: Int): PaginatedTasks!
    task(id: ID!): Task!
    myTasks(status: TaskStatus): [Task!]!
    comments(taskId: ID!): [Comment!]!
    notifications(unreadOnly: Boolean): [Notification!]!
    unreadCount: Int!
    activityLog(projectId: ID, page: Int, limit: Int): PaginatedActivity!
  }

  type Mutation {
    register(input: RegisterInput!): AuthPayload!
    login(input: LoginInput!): AuthPayload!
    logout: Boolean!
    refreshToken(token: String!): AuthPayload!
    createProject(input: CreateProjectInput!): Project!
    updateProject(id: ID!, input: UpdateProjectInput!): Project!
    deleteProject(id: ID!): Boolean!
    addProjectMember(projectId: ID!, userId: ID!, role: String): ProjectMember!
    removeProjectMember(projectId: ID!, userId: ID!): Boolean!
    createTask(input: CreateTaskInput!): Task!
    updateTask(id: ID!, input: UpdateTaskInput!): Task!
    deleteTask(id: ID!): Boolean!
    moveTask(id: ID!, status: TaskStatus!): Task!
    assignTask(taskId: ID!, userId: ID): Task!
    addComment(taskId: ID!, content: String!, parentId: ID): Comment!
    updateComment(id: ID!, content: String!): Comment!
    deleteComment(id: ID!): Boolean!
    markNotificationRead(id: ID!): Notification!
    markAllNotificationsRead: Boolean!
  }
`;

module.exports = typeDefs;
