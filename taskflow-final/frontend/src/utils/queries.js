import { gql } from '@apollo/client';

export const LOGIN_MUTATION = gql`
  mutation Login($input: LoginInput!) {
    login(input: $input) {
      accessToken
      refreshToken
      user { id name email role }
    }
  }
`;

export const REGISTER_MUTATION = gql`
  mutation Register($input: RegisterInput!) {
    register(input: $input) {
      accessToken
      refreshToken
      user { id name email role }
    }
  }
`;

export const ME_QUERY = gql`
  query Me {
    me { id name email role }
  }
`;

export const GET_PROJECTS = gql`
  query GetProjects {
    projects {
      id name description status color
      owner { id name }
      members { user { id name } role }
      tasks { id status }
    }
  }
`;

export const CREATE_PROJECT = gql`
  mutation CreateProject($input: CreateProjectInput!) {
    createProject(input: $input) {
      id name status color
    }
  }
`;

export const GET_TASKS = gql`
  query GetTasks($filters: TaskFilters, $page: Int, $limit: Int) {
    tasks(filters: $filters, page: $page, limit: $limit) {
      tasks {
        id title status priority dueDate tags
        assignee { id name }
        project  { id name color }
        commentCount
      }
      total totalPages page
    }
  }
`;

export const CREATE_TASK = gql`
  mutation CreateTask($input: CreateTaskInput!) {
    createTask(input: $input) {
      id title status priority
    }
  }
`;

export const MOVE_TASK = gql`
  mutation MoveTask($id: ID!, $status: TaskStatus!) {
    moveTask(id: $id, status: $status) {
      id status
    }
  }
`;

export const DELETE_TASK = gql`
  mutation DeleteTask($id: ID!) {
    deleteTask(id: $id)
  }
`;

export const GET_NOTIFICATIONS = gql`
  query GetNotifications {
    notifications(unreadOnly: false) {
      id type message isRead createdAt
      triggeredBy { id name }
    }
    unreadCount
  }
`;

export const MARK_ALL_READ = gql`
  mutation MarkAllRead {
    markAllNotificationsRead
  }
`;

export const GET_ACTIVITY = gql`
  query GetActivity($page: Int, $limit: Int) {
    activityLog(page: $page, limit: $limit) {
      logs {
        id action entity description createdAt
        user    { id name }
        project { id name color }
      }
      total totalPages
    }
  }
`;
