// ============================================================
// DUO LIFE OS — Smart Insights Engine
// ============================================================

import { useMemo } from 'react';
import type { Task, Habit, HabitLog, Expense, Income, Goal } from '../types';

export interface Insight {
  id: string;
  type: 'finance' | 'productivity' | 'relationship' | 'health' | 'goal';
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  action?: string;
  actionLink?: string;
}

// ── Financial Insights ──────────────────────────────────────

export function generateFinancialInsights(
  expenses: Expense[],
  incomes: Income[]
): Insight[] {
  const insights: Insight[] = [];
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  
  const monthExpenses = expenses.filter(e => e.date >= monthStart);
  const monthIncomes = incomes.filter(i => i.date >= monthStart);
  
  const totalExpenses = monthExpenses.reduce((s, e) => s + e.amount, 0);
  const totalIncome = monthIncomes.reduce((s, i) => s + i.amount, 0);
  
  // Overspending alert
  if (totalIncome > 0 && totalExpenses / totalIncome > 0.9) {
    insights.push({
      id: 'overspending',
      type: 'finance',
      title: '⚠️ Budget Alert',
      description: `You've used ${Math.round((totalExpenses / totalIncome) * 100)}% of your income. Consider reducing discretionary spending.`,
      priority: 'high',
      action: 'View Finance',
      actionLink: '/finance',
    });
  }
  
  // Top spending category
  const categorySpending = monthExpenses.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {} as Record<string, number>);
  
  const topCategory = Object.entries(categorySpending)
    .sort(([,a], [,b]) => b - a)[0];
  
  if (topCategory && topCategory[1] > totalIncome * 0.3) {
    insights.push({
      id: 'top-spending',
      type: 'finance',
      title: '💡 Spending Pattern',
      description: `${topCategory[0]} is your biggest expense (${Math.round((topCategory[1] / totalIncome) * 100)}% of income).`,
      priority: 'medium',
      action: 'Review',
      actionLink: '/finance',
    });
  }
  
  // Savings opportunity
  if (totalIncome > 0) {
    const savingsRate = (totalIncome - totalExpenses) / totalIncome;
    if (savingsRate > 0.2) {
      insights.push({
        id: 'good-savings',
        type: 'finance',
        title: '🎉 Great Savings!',
        description: `You're saving ${Math.round(savingsRate * 100)}% of your income. Keep it up!`,
        priority: 'low',
      });
    } else if (savingsRate < 0.1) {
      insights.push({
        id: 'low-savings',
        type: 'finance',
        title: '💰 Savings Opportunity',
        description: 'Try to save at least 10% of your income for emergencies.',
        priority: 'medium',
        action: 'Set Goal',
        actionLink: '/goals',
      });
    }
  }
  
  return insights;
}

// ── Productivity Insights ───────────────────────────────────

export function generateProductivityInsights(
  tasks: Task[],
  habits: Habit[],
  habitLogs: HabitLog[]
): Insight[] {
  const insights: Insight[] = [];
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  
  // Task completion rate
  const weekTasks = tasks.filter(t => t.createdAt >= weekAgo);
  const completedTasks = weekTasks.filter(t => t.status === 'done');
  
  if (weekTasks.length > 0) {
    const completionRate = completedTasks.length / weekTasks.length;
    
    if (completionRate > 0.8) {
      insights.push({
        id: 'high-productivity',
        type: 'productivity',
        title: '🚀 Productivity Peak!',
        description: `You completed ${Math.round(completionRate * 100)}% of your tasks this week. Amazing!`,
        priority: 'low',
      });
    } else if (completionRate < 0.5 && weekTasks.length > 5) {
      insights.push({
        id: 'low-productivity',
        type: 'productivity',
        title: '📋 Task Backlog',
        description: `You have ${weekTasks.length - completedTasks.length} pending tasks. Try breaking them into smaller steps.`,
        priority: 'medium',
        action: 'View Tasks',
        actionLink: '/tasks',
      });
    }
  }
  
  // Habit streak insights
  const activeHabits = habits.filter(h => h.type === 'daily');
  
  for (const habit of activeHabits) {
    const logs = habitLogs.filter(l => l.habitId === habit.id);
    const uniqueDays = new Set(logs.map(l => new Date(l.completedAt).toDateString()));
    
    if (uniqueDays.size >= 7) {
      insights.push({
        id: `streak-${habit.id}`,
        type: 'health',
        title: '🔥 Streak Alert!',
        description: `${habit.name}: ${uniqueDays.size} day streak! You're building a great habit.`,
        priority: 'low',
      });
    }
  }
  
  // Best productivity day
  const dayOfWeekCounts = completedTasks.reduce((acc, t) => {
    if (t.completedAt) {
      const day = new Date(t.completedAt).getDay();
      acc[day] = (acc[day] || 0) + 1;
    }
    return acc;
  }, {} as Record<number, number>);
  
  const bestDay = Object.entries(dayOfWeekCounts)
    .sort(([,a], [,b]) => b - a)[0];
  
  if (bestDay && Number(bestDay[1]) > 3) {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    insights.push({
      id: 'best-day',
      type: 'productivity',
      title: '📊 Productivity Pattern',
      description: `You're most productive on ${days[Number(bestDay[0])]}s. Schedule important tasks then!`,
      priority: 'low',
    });
  }
  
  return insights;
}

// ── Goal Insights ────────────────────────────────────────────

export function generateGoalInsights(goals: Goal[]): Insight[] {
  const insights: Insight[] = [];
  const now = new Date();
  
  for (const goal of goals) {
    if (goal.status !== 'active' || !goal.targetDate) continue;
    
    const targetDate = new Date(goal.targetDate);
    const daysRemaining = Math.ceil((targetDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysRemaining < 0) {
      insights.push({
        id: `overdue-${goal.id}`,
        type: 'goal',
        title: '⏰ Goal Overdue',
        description: `"${goal.title}" is past its target date. Update the deadline or mark as complete.`,
        priority: 'high',
        action: 'Update',
        actionLink: '/goals',
      });
    } else if (daysRemaining <= 7 && goal.targetValue) {
      const progress = goal.currentValue / goal.targetValue;
      if (progress < 0.8) {
        insights.push({
          id: `urgent-${goal.id}`,
          type: 'goal',
          title: '🎯 Goal Deadline Approaching',
          description: `"${goal.title}" is due in ${daysRemaining} days. You're at ${Math.round(progress * 100)}%.`,
          priority: 'high',
          action: 'View Goal',
          actionLink: '/goals',
        });
      }
    }
    
    // Milestone celebration
    if (goal.targetValue) {
      const progress = goal.currentValue / goal.targetValue;
      const milestones = [0.25, 0.5, 0.75];
      for (const milestone of milestones) {
        if (progress >= milestone && progress < milestone + 0.05) {
          insights.push({
            id: `milestone-${goal.id}-${milestone}`,
            type: 'goal',
            title: '🎉 Milestone Reached!',
            description: `"${goal.title}": ${Math.round(milestone * 100)}% complete! Keep going!`,
            priority: 'low',
          });
        }
      }
    }
  }
  
  return insights;
}

// ── Relationship Insights ───────────────────────────────────

export function generateRelationshipInsights(
  tasks: Task[],
  habits: Habit[]
): Insight[] {
  const insights: Insight[] = [];
  
  // Shared tasks
  const sharedTasks = tasks.filter(t => t.assignedTo.length > 1);
  const completedShared = sharedTasks.filter(t => t.status === 'done');
  
  if (sharedTasks.length > 0 && completedShared.length === sharedTasks.length) {
    insights.push({
      id: 'teamwork',
      type: 'relationship',
      title: '🤝 Teamwork Win!',
      description: `You completed all ${sharedTasks.length} shared tasks together. Great collaboration!`,
      priority: 'low',
    });
  }
  
  // Shared habits
  const sharedHabits = habits.filter(h => h.isShared);
  if (sharedHabits.length > 0) {
    insights.push({
      id: 'shared-habits',
      type: 'relationship',
      title: '💑 Growing Together',
      description: `You have ${sharedHabits.length} shared habits. Consistency builds stronger bonds!`,
      priority: 'low',
    });
  }
  
  return insights;
}

// ── Combined Insights ───────────────────────────────────────

export function useInsights(
  tasks: Task[],
  habits: Habit[],
  habitLogs: HabitLog[],
  expenses: Expense[],
  incomes: Income[],
  goals: Goal[]
): Insight[] {
  return useMemo(() => {
    const allInsights = [
      ...generateFinancialInsights(expenses, incomes),
      ...generateProductivityInsights(tasks, habits, habitLogs),
      ...generateGoalInsights(goals),
      ...generateRelationshipInsights(tasks, habits),
    ];
    
    // Sort by priority
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    return allInsights.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
  }, [tasks, habits, habitLogs, expenses, incomes, goals]);
}
