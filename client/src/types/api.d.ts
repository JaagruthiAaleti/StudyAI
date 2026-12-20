export interface User {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Subject {
  id: string;
  name: string;
  description: string;
  color: string;
}

export type TaskStatus = "pending" | "in-progress" | "completed";
export type TaskPriority = "low" | "medium" | "high";

export interface Task {
  id: string;
  title: string;
  subject: Subject | null;
  status: TaskStatus | string;
  priority: TaskPriority | string;
  dueDate?: string;
  completedAt?: string | null;
  userId: string;
}

export interface Pagination {
  page: number;
  limit: number;
  totalTasks: number;
  totalPages: number;
}

export interface PaginatedTasks {
  tasks: Task[];
  pagination: Pagination;
}

export interface SubjectBreakdown {
  subject: Subject;
  taskCount: number;
  completedTasks: number;
}

export interface WeeklyProgress {
  date: string;
  created: number;
  completed: number;
}

export interface DashboardStats {
  totalTasks: number;
  countsByStatus: {
    pending: number;
    inProgress: number;
    completed: number;
  };
  countsByPriority: Record<TaskPriority, number>;
  completionRate: number;
  subjectBreakdown: SubjectBreakdown[];
  weeklyProgress: WeeklyProgress[];
}

export interface ApiErrorPayload {
  error: string;
  details?: string[];
}
