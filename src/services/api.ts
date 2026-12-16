import type {
  ActivityItem,
  Assignment,
  AssignmentStatus,
  DashboardCharts,
  DashboardStats,
  DeadlineItem,
  NotificationItem,
  PriorityLevel,
  StudentType,
  Task,
  TaskCategory,
  TaskStatus,
  User,
} from '../types';

let inMemoryToken: string | null = null;

export function setInMemoryToken(token: string | null): void {
  inMemoryToken = token;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('X-Requested-With', 'STUDYFLOW');
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (inMemoryToken) {
    headers.set('Authorization', `Bearer ${inMemoryToken}`);
  }

  const response = await fetch(path, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(
      typeof data.message === 'string' ? data.message : 'Request failed. Please try again.',
      response.status
    );
  }
  return data as T;
}

export const authApi = {
  register: (payload: {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
    studentType: StudentType;
  }) =>
    request<{ message: string; user: User; token: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string; rememberMe: boolean }) =>
    request<{ message: string; user: User; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  logout: () =>
    request<{ message: string }>('/api/auth/logout', {
      method: 'POST',
    }),

  me: () => request<{ user: User }>('/api/auth/me'),
};

export interface TaskPayload {
  title: string;
  description: string;
  category: TaskCategory;
  priority: PriorityLevel;
  startDate: string;
  dueDate: string;
  status: TaskStatus;
  notes: string;
}

export const tasksApi = {
  list: (params?: {
    search?: string;
    category?: string;
    priority?: string;
    status?: string;
    dueDate?: string;
    sort?: string;
  }) => {
    const query = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v && v !== 'All') query.set(k, v);
      });
    }
    const qs = query.toString();
    return request<{ tasks: Task[] }>(`/api/tasks${qs ? `?${qs}` : ''}`);
  },
  create: (payload: TaskPayload) =>
    request<{ message: string; task: Task }>('/api/tasks', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id: string, payload: Partial<TaskPayload>) =>
    request<{ message: string; task: Task }>(`/api/tasks/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  updateStatus: (id: string, status: TaskStatus) =>
    request<{ message: string; task: Task }>(`/api/tasks/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  remove: (id: string) =>
    request<{ message: string }>(`/api/tasks/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
};

export interface AssignmentPayload {
  title: string;
  subject: string;
  description: string;
  assignedDate: string;
  deadline: string;
  priority: PriorityLevel;
  status: AssignmentStatus;
}

export const assignmentsApi = {
  list: (params?: {
    search?: string;
    subject?: string;
    status?: string;
    priority?: string;
    sort?: string;
  }) => {
    const query = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v && v !== 'All') query.set(k, v);
      });
    }
    const qs = query.toString();
    return request<{ assignments: Assignment[] }>(`/api/assignments${qs ? `?${qs}` : ''}`);
  },
  create: (payload: AssignmentPayload) =>
    request<{ message: string; assignment: Assignment }>('/api/assignments', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id: string, payload: Partial<AssignmentPayload>) =>
    request<{ message: string; assignment: Assignment }>(`/api/assignments/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  updateStatus: (id: string, status: AssignmentStatus) =>
    request<{ message: string; assignment: Assignment }>(
      `/api/assignments/${encodeURIComponent(id)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }
    ),
  remove: (id: string) =>
    request<{ message: string }>(`/api/assignments/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
};

export const dashboardApi = {
  getStats: () =>
    request<{ stats: DashboardStats; todaysTasksList: Task[]; charts: DashboardCharts }>(
      '/api/dashboard/stats'
    ),
  getRecentActivities: () => request<{ activities: ActivityItem[] }>('/api/dashboard/recent-activities'),
  getUpcomingDeadlines: () => request<{ deadlines: DeadlineItem[] }>('/api/dashboard/upcoming-deadlines'),
};

export const notificationsApi = {
  list: () => request<{ notifications: NotificationItem[]; unreadCount: number }>('/api/notifications'),
  markRead: (id: string) =>
    request<{ message: string }>(`/api/notifications/${encodeURIComponent(id)}/read`, {
      method: 'PATCH',
    }),
  markAllRead: () =>
    request<{ message: string }>('/api/notifications/read-all', {
      method: 'PATCH',
    }),
  remove: (id: string) =>
    request<{ message: string }>(`/api/notifications/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
};

export const usersApi = {
  getProfile: () => request<{ user: User }>('/api/users/profile'),
  updateProfile: (payload: {
    name?: string;
    studentType?: StudentType;
    theme?: 'light' | 'dark';
    deadlineReminders?: boolean;
  }) =>
    request<{ message: string; user: User }>('/api/users/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  changePassword: (payload: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) =>
    request<{ message: string }>('/api/users/change-password', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
};
