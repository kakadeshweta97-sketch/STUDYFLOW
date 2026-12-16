export type TaskCategory =
  | 'Assignment'
  | 'Study'
  | 'Examination'
  | 'Project'
  | 'Personal'
  | 'Other';

export type StudentType = 'School Student' | 'College Student' | 'Other';

export type PriorityLevel = 'High' | 'Medium' | 'Low';
export type TaskStatus = 'Pending' | 'In Progress' | 'Completed';
export type AssignmentStatus = 'Not Started' | 'In Progress' | 'Submitted';

export interface User {
  id: string;
  name: string;
  email: string;
  studentType: StudentType;
  theme: 'light' | 'dark';
  deadlineReminders: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  userId: string;
  title: string;
  description: string;
  category: TaskCategory;
  priority: PriorityLevel;
  startDate: string;
  dueDate: string;
  status: TaskStatus;
  notes: string;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Assignment {
  id: string;
  userId: string;
  title: string;
  subject: string;
  description: string;
  assignedDate: string;
  deadline: string;
  priority: PriorityLevel;
  status: AssignmentStatus;
  submittedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalTasks: number;
  pendingTasks: number;
  pendingOnlyTasks: number;
  inProgressTasks: number;
  completedTasks: number;
  overdueTasks: number;
  todaysTasks: number;
  completionPercentage: number;
  dailyCompletionRate: number;
  weeklyProductivityRate: number;
  monthlyProductivityRate: number;
  totalAssignments: number;
  submittedAssignments: number;
  pendingAssignments: number;
  overdueAssignments: number;
}

export interface DailyChartPoint {
  date: string;
  label: string;
  completed: number;
  due: number;
  created: number;
}

export interface WeeklyChartPoint {
  week: string;
  completed: number;
  pending: number;
  total: number;
}

export interface MonthlyChartPoint {
  month: string;
  completed: number;
  pending: number;
}

export interface CategoryChartPoint {
  category: string;
  count: number;
  completed: number;
}

export interface StatusChartPoint {
  name: string;
  value: number;
}

export interface DashboardCharts {
  dailyProductivity: DailyChartPoint[];
  weeklyProductivity: WeeklyChartPoint[];
  monthlyProductivity: MonthlyChartPoint[];
  categoryDistribution: CategoryChartPoint[];
  statusDistribution: StatusChartPoint[];
}

export interface ActivityItem {
  id: string;
  action: 'created' | 'updated' | 'completed' | 'deleted' | 'submitted';
  entityType: 'task' | 'assignment';
  entityTitle: string;
  createdAt: string;
}

export interface DeadlineItem {
  id: string;
  kind: 'task' | 'assignment';
  title: string;
  subtitle: string;
  dueDate: string;
  priority: PriorityLevel;
  status: string;
  isOverdue: boolean;
}

export interface NotificationItem {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'danger';
  isRead: boolean;
  createdAt: string;
}
