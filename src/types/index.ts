// ============================================================
// DUO LIFE OS — Type Definitions
// ============================================================

// ── Users & Couples ─────────────────────────────────────────

export interface User {
  id?: number;
  email: string;
  name: string;
  passwordHash: string;
  avatar?: string;
  createdAt: Date;
  partnerId?: number;
  coupleId?: number;
}

export interface Couple {
  id?: number;
  user1Id: number;
  user2Id: number;
  name: string;
  createdAt: Date;
  pairCode: string;
}

// ── Tasks ───────────────────────────────────────────────────

export type TaskCategory =
  | 'personal'
  | 'couple'
  | 'home'
  | 'work'
  | 'finance'
  | 'health'
  | 'errands'
  | 'social'
  | 'travel';

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'todo' | 'in_progress' | 'done';

export interface Task {
  id?: number;
  title: string;
  description?: string;
  category: TaskCategory;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate?: Date;
  assignedTo: number[];
  createdBy: number;
  coupleId?: number;
  isRecurring: boolean;
  recurrenceRule?: string;
  linkedGoalId?: number;
  completedAt?: Date;
  createdAt: Date;
}

// ── Habits ──────────────────────────────────────────────────

export type HabitType = 'daily' | 'weekly' | 'monthly';
export type HabitTrackingType = 'boolean' | 'numeric' | 'duration';

export interface Habit {
  id?: number;
  name: string;
  description?: string;
  type: HabitType;
  trackingType: HabitTrackingType;
  targetValue?: number;
  unit?: string;
  frequency: number; // e.g. 1 = every day, 3 = 3x per week
  category: TaskCategory;
  icon?: string;
  color?: string;
  isShared: boolean;
  createdBy: number;
  coupleId?: number;
  createdAt: Date;
}

export interface HabitLog {
  id?: number;
  habitId: number;
  userId: number;
  completedAt: Date;
  value?: number;
  note?: string;
}

// ── Goals ───────────────────────────────────────────────────

export type GoalCategory =
  | 'financial'
  | 'relationship'
  | 'career'
  | 'health'
  | 'home'
  | 'travel'
  | 'personal_growth';

export type GoalStatus = 'active' | 'completed' | 'paused' | 'abandoned';

export interface Goal {
  id?: number;
  title: string;
  description?: string;
  category: GoalCategory;
  targetDate?: Date;
  targetValue?: number;
  currentValue: number;
  unit?: string;
  isShared: boolean;
  status: GoalStatus;
  coupleId?: number;
  createdBy: number;
  createdAt: Date;
}

export interface Milestone {
  id?: number;
  goalId: number;
  title: string;
  targetDate?: Date;
  isCompleted: boolean;
  completedAt?: Date;
}

// ── Finance ─────────────────────────────────────────────────

export type IncomeSource =
  | 'salary'
  | 'freelance'
  | 'business'
  | 'investment'
  | 'gift'
  | 'other';

export interface Income {
  id?: number;
  amount: number;
  source: IncomeSource;
  description?: string;
  date: Date;
  userId: number;
  coupleId?: number;
  note?: string;
  createdAt: Date;
}

export type ExpenseCategory =
  | 'rent'
  | 'utilities'
  | 'groceries'
  | 'dining'
  | 'entertainment'
  | 'travel'
  | 'clothing'
  | 'transport'
  | 'fuel'
  | 'health'
  | 'home_supplies'
  | 'subscriptions'
  | 'luxury'
  | 'unexpected'
  | 'savings'
  | 'other';

export interface Expense {
  id?: number;
  amount: number;
  category: ExpenseCategory;
  subcategory?: string;
  description?: string;
  date: Date;
  userId: number;
  coupleId?: number;
  note?: string;
  paymentMethod?: string;
  createdAt: Date;
}

export interface BudgetCategory {
  id?: number;
  name: string;
  category: ExpenseCategory;
  percentageAllocation: number;
  alertThreshold: number;
  coupleId?: number;
}

// ── Achievements ────────────────────────────────────────────

export type AchievementCategory =
  | 'consistency'
  | 'finance'
  | 'tasks'
  | 'collaboration'
  | 'milestones';

export type AchievementLevel =
  | 'bronze'
  | 'silver'
  | 'gold'
  | 'platinum'
  | 'diamond';

export interface Achievement {
  id?: number;
  code: string;
  name: string;
  description: string;
  category: AchievementCategory;
  icon: string;
  points: number;
  level: AchievementLevel;
}

export interface UserAchievement {
  id?: number;
  userId: number;
  achievementId: number;
  unlockedAt: Date;
}

// ── Activity ────────────────────────────────────────────────

export interface ActivityLog {
  id?: number;
  userId: number;
  coupleId?: number;
  actionType: string;
  entityType: string;
  entityId: number;
  description: string;
  createdAt: Date;
}

// ── Session ─────────────────────────────────────────────────

export interface AuthSession {
  userId: number;
  email: string;
  name: string;
  expiresAt: Date;
}
