import { useLiveQuery } from 'dexie-react-hooks';
import {
  CheckCircle2,
  Circle,
  Plus,
  TrendingUp,
  Wallet,
  Target,
  Flame,
  ArrowRight,
} from 'lucide-react';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { db } from '../db/database';
import type { AuthSession } from '../types';

interface TodayProps {
  user: AuthSession;
}

export default function Today({ user }: TodayProps) {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);

  // Queries
  const todayTasks = useLiveQuery(
    () =>
      db.tasks
        .where('status')
        .notEqual('done')
        .filter(
          (t) =>
            t.createdBy === user.userId ||
            t.assignedTo.includes(user.userId)
        )
        .sortBy('priority'),
    [user.userId]
  );

  const completedToday = useLiveQuery(
    () =>
      db.tasks
        .where('status')
        .equals('done')
        .filter(
          (t): boolean =>
            !!t.completedAt &&
            t.completedAt >= todayStart &&
            t.completedAt < todayEnd
        )
        .count(),
    []
  );

  const habits = useLiveQuery(
    () =>
      db.habits
        .filter((h) => h.createdBy === user.userId || h.isShared)
        .toArray(),
    [user.userId]
  );

  const todayHabitLogs = useLiveQuery(
    () =>
      db.habitLogs
        .where('completedAt')
        .between(todayStart, todayEnd)
        .filter((l) => l.userId === user.userId)
        .toArray(),
    [user.userId]
  );

  const monthIncomes = useLiveQuery(
    () =>
      db.incomes
        .where('date')
        .between(
          new Date(now.getFullYear(), now.getMonth(), 1),
          new Date(now.getFullYear(), now.getMonth() + 1, 1)
        )
        .toArray(),
    []
  );

  const monthExpenses = useLiveQuery(
    () =>
      db.expenses
        .where('date')
        .between(
          new Date(now.getFullYear(), now.getMonth(), 1),
          new Date(now.getFullYear(), now.getMonth() + 1, 1)
        )
        .toArray(),
    []
  );

  const goals = useLiveQuery(
    () =>
      db.goals
        .where('status')
        .equals('active')
        .toArray(),
    []
  );

  // Calculations
  const totalIncome = monthIncomes?.reduce((s, i) => s + i.amount, 0) ?? 0;
  const totalExpenses = monthExpenses?.reduce((s, e) => s + e.amount, 0) ?? 0;
  const remaining = totalIncome - totalExpenses;

  const greeting = () => {
    const h = now.getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const formatDate = () =>
    now.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    });

  const completedHabitIds = new Set(todayHabitLogs?.map((l) => l.habitId) ?? []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text">
            {greeting()}, {user.name.split(' ')[0]} 👋
          </h1>
          <p className="text-slate-500 text-sm mt-1">{formatDate()}</p>
        </div>
        <Button size="sm" variant="ghost">
          <Plus className="w-4 h-4" />
          Quick Add
        </Button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card padding="sm" hover>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Done today</p>
              <p className="text-lg font-bold text-text">
                {completedToday ?? 0}
              </p>
            </div>
          </div>
        </Card>

        <Card padding="sm" hover>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center">
              <Flame className="w-5 h-5 text-secondary" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Habits</p>
              <p className="text-lg font-bold text-text">
                {completedHabitIds.size}/{habits?.length ?? 0}
              </p>
            </div>
          </div>
        </Card>

        <Card padding="sm" hover>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-success/10 rounded-lg flex items-center justify-center">
              <Wallet className="w-5 h-5 text-success" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Remaining</p>
              <p className="text-lg font-bold text-text">
                ${remaining.toLocaleString()}
              </p>
            </div>
          </div>
        </Card>

        <Card padding="sm" hover>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-violet-100 rounded-lg flex items-center justify-center">
              <Target className="w-5 h-5 text-violet-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Active goals</p>
              <p className="text-lg font-bold text-text">
                {goals?.length ?? 0}
              </p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Tasks — 2 columns */}
        <div className="lg:col-span-2 space-y-6">
          {/* Today's Tasks */}
          <Card>
            <CardHeader
              title="Today's Focus"
              subtitle={`${todayTasks?.length ?? 0} tasks remaining`}
              action={
                <Button size="sm" variant="ghost">
                  <Plus className="w-4 h-4" />
                </Button>
              }
            />

            {!todayTasks || todayTasks.length === 0 ? (
              <div className="text-center py-10">
                <div className="w-14 h-14 bg-primary/5 rounded-full flex items-center justify-center mx-auto mb-3">
                  <CheckCircle2 className="w-7 h-7 text-primary/40" />
                </div>
                <p className="text-sm text-slate-400">
                  No tasks yet. Add one to get started!
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {todayTasks.slice(0, 8).map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors group cursor-pointer"
                  >
                    <button
                      className="flex-shrink-0 text-slate-300 hover:text-primary transition-colors"
                      onClick={async () => {
                        if (task.id) {
                          await db.tasks.update(task.id, {
                            status: 'done',
                            completedAt: new Date(),
                          });
                        }
                      }}
                    >
                      <Circle className="w-5 h-5" />
                    </button>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-text truncate">{task.title}</p>
                      {task.dueDate && (
                        <p className="text-xs text-slate-400 mt-0.5">
                          Due{' '}
                          {new Date(task.dueDate).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </p>
                      )}
                    </div>
                    <span
                      className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                        task.priority === 'urgent'
                          ? 'bg-red-50 text-red-600'
                          : task.priority === 'high'
                            ? 'bg-orange-50 text-orange-600'
                            : task.priority === 'medium'
                              ? 'bg-blue-50 text-blue-600'
                              : 'bg-slate-50 text-slate-500'
                      }`}
                    >
                      {task.priority}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Goals Progress */}
          <Card>
            <CardHeader
              title="Goal Progress"
              action={
                <button className="text-primary text-sm font-medium hover:text-indigo-700 flex items-center gap-1 transition-colors">
                  View all <ArrowRight className="w-3.5 h-3.5" />
                </button>
              }
            />

            {!goals || goals.length === 0 ? (
              <div className="text-center py-10">
                <div className="w-14 h-14 bg-violet-50 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Target className="w-7 h-7 text-violet-300" />
                </div>
                <p className="text-sm text-slate-400">
                  Set your first goal to track progress.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {goals.slice(0, 4).map((goal) => {
                  const progress =
                    goal.targetValue && goal.targetValue > 0
                      ? Math.min(
                          100,
                          Math.round(
                            (goal.currentValue / goal.targetValue) * 100
                          )
                        )
                      : 0;

                  return (
                    <div key={goal.id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-text">
                          {goal.title}
                        </p>
                        <span className="text-xs text-slate-500">
                          {progress}%
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-primary to-violet-500 rounded-full transition-all duration-500"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        {/* Right sidebar */}
        <div className="space-y-6">
          {/* Habits */}
          <Card>
            <CardHeader title="Habits" subtitle="Today" />

            {!habits || habits.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Flame className="w-6 h-6 text-secondary/40" />
                </div>
                <p className="text-sm text-slate-400">No habits yet</p>
                <Button size="sm" variant="ghost" className="mt-3">
                  <Plus className="w-3.5 h-3.5" />
                  Add habit
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {habits.map((habit) => {
                  const isCompleted = completedHabitIds.has(habit.id!);

                  return (
                    <button
                      key={habit.id}
                      onClick={async () => {
                        if (!isCompleted && habit.id) {
                          await db.habitLogs.add({
                            habitId: habit.id,
                            userId: user.userId,
                            completedAt: new Date(),
                          });
                        }
                      }}
                      className={`
                        p-3 rounded-xl border-2 text-center transition-all duration-200
                        ${
                          isCompleted
                            ? 'border-success/30 bg-success/5'
                            : 'border-slate-100 hover:border-primary/30 hover:bg-primary/5'
                        }
                      `}
                    >
                      <span className="text-xl">
                        {habit.icon || '✨'}
                      </span>
                      <p className="text-xs font-medium text-text mt-1 truncate">
                        {habit.name}
                      </p>
                      {isCompleted && (
                        <p className="text-[10px] text-success font-medium mt-0.5">
                          Done ✓
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Finance Snapshot */}
          <Card>
            <CardHeader title="Finance" subtitle="This month" />

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">Income</span>
                <span className="text-sm font-semibold text-success">
                  +${totalIncome.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">Expenses</span>
                <span className="text-sm font-semibold text-red-500">
                  -${totalExpenses.toLocaleString()}
                </span>
              </div>
              <div className="h-px bg-slate-100" />
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-text">
                  Remaining
                </span>
                <span
                  className={`text-sm font-bold ${
                    remaining >= 0 ? 'text-success' : 'text-red-500'
                  }`}
                >
                  ${remaining.toLocaleString()}
                </span>
              </div>

              {/* Budget progress */}
              {totalIncome > 0 && (
                <div className="pt-2">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs text-slate-400">Budget used</span>
                    <span className="text-xs text-slate-500">
                      {Math.round((totalExpenses / totalIncome) * 100)}%
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        totalExpenses / totalIncome > 0.9
                          ? 'bg-red-500'
                          : totalExpenses / totalIncome > 0.7
                            ? 'bg-secondary'
                            : 'bg-success'
                      }`}
                      style={{
                        width: `${Math.min(100, (totalExpenses / totalIncome) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            <button className="w-full mt-4 text-primary text-sm font-medium hover:text-indigo-700 flex items-center justify-center gap-1 transition-colors">
              <TrendingUp className="w-3.5 h-3.5" />
              View details
            </button>
          </Card>
        </div>
      </div>
    </div>
  );
}
