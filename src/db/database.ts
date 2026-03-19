// ============================================================
// DUO LIFE OS — Dexie Database
// ============================================================

import Dexie, { type Table } from 'dexie';
import type {
  User,
  Couple,
  Task,
  Habit,
  HabitLog,
  Goal,
  Milestone,
  Income,
  Expense,
  BudgetCategory,
  Achievement,
  UserAchievement,
  ActivityLog,
} from '../types';

export class DuoLifeDB extends Dexie {
  users!: Table<User, number>;
  couples!: Table<Couple, number>;
  tasks!: Table<Task, number>;
  habits!: Table<Habit, number>;
  habitLogs!: Table<HabitLog, number>;
  goals!: Table<Goal, number>;
  milestones!: Table<Milestone, number>;
  incomes!: Table<Income, number>;
  expenses!: Table<Expense, number>;
  budgetCategories!: Table<BudgetCategory, number>;
  achievements!: Table<Achievement, number>;
  userAchievements!: Table<UserAchievement, number>;
  activityLogs!: Table<ActivityLog, number>;

  constructor() {
    super('DuoLifeOS');

    this.version(1).stores({
      users: '++id, email, partnerId, coupleId',
      couples: '++id, user1Id, user2Id, pairCode',
      tasks:
        '++id, category, priority, status, dueDate, createdBy, coupleId, linkedGoalId, *assignedTo',
      habits: '++id, type, category, createdBy, coupleId, isShared',
      habitLogs: '++id, habitId, userId, completedAt',
      goals: '++id, category, status, coupleId, createdBy, isShared',
      milestones: '++id, goalId, isCompleted',
      incomes: '++id, source, date, userId, coupleId',
      expenses: '++id, category, date, userId, coupleId',
      budgetCategories: '++id, category, coupleId',
      achievements: '++id, code, category, level',
      userAchievements: '++id, userId, achievementId',
      activityLogs: '++id, userId, coupleId, actionType, createdAt',
    });
  }
}

export const db = new DuoLifeDB();

// ── Seed default achievements ───────────────────────────────

export async function seedAchievements() {
  const count = await db.achievements.count();
  if (count > 0) return;

  await db.achievements.bulkAdd([
    // Consistency
    {
      code: 'FIRST_STEP',
      name: 'First Step',
      description: 'Complete your first habit',
      category: 'consistency',
      icon: '🌱',
      points: 10,
      level: 'bronze',
    },
    {
      code: 'WEEK_WARRIOR',
      name: 'Week Warrior',
      description: '7-day habit streak',
      category: 'consistency',
      icon: '🔥',
      points: 50,
      level: 'silver',
    },
    {
      code: 'MONTH_MASTER',
      name: 'Month Master',
      description: '30-day habit streak',
      category: 'consistency',
      icon: '⚡',
      points: 150,
      level: 'gold',
    },
    {
      code: 'PERFECT_WEEK',
      name: 'Perfect Week',
      description: 'Complete all habits for 7 days straight',
      category: 'consistency',
      icon: '💎',
      points: 200,
      level: 'gold',
    },
    {
      code: 'UNSTOPPABLE',
      name: 'Unstoppable',
      description: '100-day streak',
      category: 'consistency',
      icon: '👑',
      points: 500,
      level: 'diamond',
    },
    // Finance
    {
      code: 'INCOME_TRACKER',
      name: 'Income Tracker',
      description: 'Log income 10 times',
      category: 'finance',
      icon: '💰',
      points: 30,
      level: 'bronze',
    },
    {
      code: 'BUDGET_BEGINNER',
      name: 'Budget Beginner',
      description: 'First on-budget month',
      category: 'finance',
      icon: '📊',
      points: 100,
      level: 'silver',
    },
    {
      code: 'SAVINGS_STARTER',
      name: 'Savings Starter',
      description: 'Save $1,000',
      category: 'finance',
      icon: '🏦',
      points: 150,
      level: 'gold',
    },
    {
      code: 'SAVINGS_PRO',
      name: 'Savings Pro',
      description: 'Save $5,000',
      category: 'finance',
      icon: '💎',
      points: 300,
      level: 'platinum',
    },
    {
      code: 'SAVINGS_MASTER',
      name: 'Savings Master',
      description: 'Save $10,000',
      category: 'finance',
      icon: '🏆',
      points: 500,
      level: 'diamond',
    },
    {
      code: 'FINANCIAL_HARMONY',
      name: 'Financial Harmony',
      description: 'Both partners on budget for a month',
      category: 'finance',
      icon: '🤝',
      points: 200,
      level: 'gold',
    },
    // Tasks
    {
      code: 'TASK_INITIATE',
      name: 'Task Initiate',
      description: 'Complete your first task',
      category: 'tasks',
      icon: '✅',
      points: 10,
      level: 'bronze',
    },
    {
      code: 'TASK_MASTER',
      name: 'Task Master',
      description: 'Complete 100 tasks',
      category: 'tasks',
      icon: '🎯',
      points: 200,
      level: 'gold',
    },
    {
      code: 'WEEKEND_WARRIOR',
      name: 'Weekend Warrior',
      description: 'Clear all weekend tasks',
      category: 'tasks',
      icon: '🏖️',
      points: 50,
      level: 'silver',
    },
    {
      code: 'GOAL_CRUSHER',
      name: 'Goal Crusher',
      description: 'Complete 5 goals',
      category: 'tasks',
      icon: '💪',
      points: 300,
      level: 'platinum',
    },
    {
      code: 'PRODUCTIVITY_PEAK',
      name: 'Productivity Peak',
      description: 'Complete 20 tasks in one week',
      category: 'tasks',
      icon: '🚀',
      points: 100,
      level: 'silver',
    },
    // Collaboration
    {
      code: 'FIRST_SYNC',
      name: 'First Sync',
      description: 'Complete first shared task',
      category: 'collaboration',
      icon: '🔗',
      points: 20,
      level: 'bronze',
    },
    {
      code: 'IN_TUNE',
      name: 'In Tune',
      description: 'Both complete habits on the same day',
      category: 'collaboration',
      icon: '🎵',
      points: 50,
      level: 'silver',
    },
    {
      code: 'POWER_COUPLE',
      name: 'Power Couple',
      description: 'Both hit monthly goals',
      category: 'collaboration',
      icon: '⚡',
      points: 200,
      level: 'gold',
    },
    {
      code: 'COMMUNICATION_KINGS',
      name: 'Communication Kings',
      description: 'Complete 30 shared tasks',
      category: 'collaboration',
      icon: '👑',
      points: 150,
      level: 'gold',
    },
    {
      code: 'BETTER_TOGETHER',
      name: 'Better Together',
      description: 'Collaborate 100 times',
      category: 'collaboration',
      icon: '💞',
      points: 500,
      level: 'diamond',
    },
    // Milestones
    {
      code: 'FIRST_MONTH',
      name: 'First Month',
      description: '30 days using DUO LIFE OS',
      category: 'milestones',
      icon: '📅',
      points: 50,
      level: 'silver',
    },
    {
      code: 'HALF_YEAR',
      name: 'Half Year',
      description: '6 months strong',
      category: 'milestones',
      icon: '🌟',
      points: 200,
      level: 'gold',
    },
    {
      code: 'FULL_CIRCLE',
      name: 'Full Circle',
      description: '1 year anniversary',
      category: 'milestones',
      icon: '🎉',
      points: 500,
      level: 'diamond',
    },
    {
      code: 'CENTURY_CLUB',
      name: 'Century Club',
      description: '100 active days',
      category: 'milestones',
      icon: '💯',
      points: 300,
      level: 'platinum',
    },
  ]);
}
