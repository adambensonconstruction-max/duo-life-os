// ============================================================
// DUO LIFE OS — Data Import/Export
// ============================================================

import { db } from '../db/database';

export interface ExportData {
  version: string;
  exportedAt: string;
  user: {
    name: string;
    email: string;
  };
  data: {
    tasks: any[];
    habits: any[];
    habitLogs: any[];
    goals: any[];
    milestones: any[];
    incomes: any[];
    expenses: any[];
    achievements: any[];
    userAchievements: any[];
  };
}

// ── Export All Data ─────────────────────────────────────────

export async function exportAllData(userId: number): Promise<ExportData> {
  const user = await db.users.get(userId);
  if (!user) throw new Error('User not found');
  
  const [
    tasks,
    habits,
    habitLogs,
    goals,
    milestones,
    incomes,
    expenses,
    achievements,
    userAchievements,
  ] = await Promise.all([
    db.tasks.where('createdBy').equals(userId).toArray(),
    db.habits.where('createdBy').equals(userId).toArray(),
    db.habitLogs.where('userId').equals(userId).toArray(),
    db.goals.where('createdBy').equals(userId).toArray(),
    db.milestones.toArray(),
    db.incomes.where('userId').equals(userId).toArray(),
    db.expenses.where('userId').equals(userId).toArray(),
    db.achievements.toArray(),
    db.userAchievements.where('userId').equals(userId).toArray(),
  ]);
  
  return {
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    user: {
      name: user.name,
      email: user.email,
    },
    data: {
      tasks: tasks.map(t => ({ ...t, id: undefined })), // Remove IDs for import
      habits: habits.map(h => ({ ...h, id: undefined })),
      habitLogs: habitLogs.map(l => ({ ...l, id: undefined })),
      goals: goals.map(g => ({ ...g, id: undefined })),
      milestones: milestones.map(m => ({ ...m, id: undefined })),
      incomes: incomes.map(i => ({ ...i, id: undefined })),
      expenses: expenses.map(e => ({ ...e, id: undefined })),
      achievements: achievements.map(a => ({ ...a, id: undefined })),
      userAchievements: userAchievements.map(ua => ({ ...ua, id: undefined })),
    },
  };
}

// ── Download Export as JSON ─────────────────────────────────

export async function downloadExport(userId: number): Promise<void> {
  const data = await exportAllData(userId);
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `duo-life-os-backup-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ── Import Data ─────────────────────────────────────────────

export interface ImportResult {
  success: boolean;
  imported: {
    tasks: number;
    habits: number;
    goals: number;
    incomes: number;
    expenses: number;
  };
  errors: string[];
}

export async function importData(
  userId: number,
  jsonData: string
): Promise<ImportResult> {
  const result: ImportResult = {
    success: false,
    imported: { tasks: 0, habits: 0, goals: 0, incomes: 0, expenses: 0 },
    errors: [],
  };
  
  try {
    const data: ExportData = JSON.parse(jsonData);
    
    // Validate version
    if (!data.version || !data.data) {
      throw new Error('Invalid export file format');
    }
    
    // Import tasks
    if (data.data.tasks?.length > 0) {
      const tasksWithUser = data.data.tasks.map(t => ({
        ...t,
        createdBy: userId,
        assignedTo: t.assignedBy || [userId],
        createdAt: new Date(t.createdAt),
        dueDate: t.dueDate ? new Date(t.dueDate) : undefined,
        completedAt: t.completedAt ? new Date(t.completedAt) : undefined,
      }));
      await db.tasks.bulkAdd(tasksWithUser);
      result.imported.tasks = tasksWithUser.length;
    }
    
    // Import habits
    if (data.data.habits?.length > 0) {
      const habitsWithUser = data.data.habits.map(h => ({
        ...h,
        createdBy: userId,
        createdAt: new Date(h.createdAt),
      }));
      await db.habits.bulkAdd(habitsWithUser);
      result.imported.habits = habitsWithUser.length;
    }
    
    // Import goals
    if (data.data.goals?.length > 0) {
      const goalsWithUser = data.data.goals.map(g => ({
        ...g,
        createdBy: userId,
        createdAt: new Date(g.createdAt),
        targetDate: g.targetDate ? new Date(g.targetDate) : undefined,
      }));
      await db.goals.bulkAdd(goalsWithUser);
      result.imported.goals = goalsWithUser.length;
    }
    
    // Import incomes
    if (data.data.incomes?.length > 0) {
      const incomesWithUser = data.data.incomes.map(i => ({
        ...i,
        userId,
        date: new Date(i.date),
        createdAt: new Date(i.createdAt),
      }));
      await db.incomes.bulkAdd(incomesWithUser);
      result.imported.incomes = incomesWithUser.length;
    }
    
    // Import expenses
    if (data.data.expenses?.length > 0) {
      const expensesWithUser = data.data.expenses.map(e => ({
        ...e,
        userId,
        date: new Date(e.date),
        createdAt: new Date(e.createdAt),
      }));
      await db.expenses.bulkAdd(expensesWithUser);
      result.imported.expenses = expensesWithUser.length;
    }
    
    result.success = true;
  } catch (error) {
    result.errors.push(error instanceof Error ? error.message : 'Unknown error');
  }
  
  return result;
}

// ── CSV Export for Finance ──────────────────────────────────

export async function exportFinanceCSV(userId: number): Promise<string> {
  const [incomes, expenses] = await Promise.all([
    db.incomes.where('userId').equals(userId).toArray(),
    db.expenses.where('userId').equals(userId).toArray(),
  ]);
  
  const rows = [
    ['Date', 'Type', 'Category/Source', 'Amount', 'Note'],
    ...incomes.map(i => [
      new Date(i.date).toISOString().split('T')[0],
      'Income',
      i.source,
      i.amount.toString(),
      i.note || '',
    ]),
    ...expenses.map(e => [
      new Date(e.date).toISOString().split('T')[0],
      'Expense',
      e.category,
      (-e.amount).toString(),
      e.note || '',
    ]),
  ];
  
  return rows.map(r => r.map(cell => `"${cell}"`).join(',')).join('\n');
}

export function downloadCSV(csv: string, filename: string): void {
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
