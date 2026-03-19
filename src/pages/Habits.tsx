import { useState, type FormEvent } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Plus, Flame, TrendingUp, Calendar } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { db } from '../db/database';
import type { AuthSession, HabitType } from '../types';

interface HabitsProps {
  user: AuthSession;
}

const habitIcons = ['💪', '📖', '🧘', '🏃', '💧', '🥗', '💤', '📝', '🎵', '🧹', '💊', '🌅'];

export default function Habits({ user }: HabitsProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newIcon, setNewIcon] = useState('💪');
  const [newType, setNewType] = useState<HabitType>('daily');

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);

  const habits = useLiveQuery(
    () =>
      db.habits
        .filter((h) => h.createdBy === user.userId || h.isShared)
        .toArray(),
    [user.userId]
  );

  const todayLogs = useLiveQuery(
    () =>
      db.habitLogs
        .where('completedAt')
        .between(todayStart, todayEnd)
        .filter((l) => l.userId === user.userId)
        .toArray(),
    [user.userId]
  );

  // Get last 7 days of logs for streak calc
  const weekLogs = useLiveQuery(
    () =>
      db.habitLogs
        .where('completedAt')
        .between(
          new Date(todayStart.getTime() - 7 * 24 * 60 * 60 * 1000),
          todayEnd
        )
        .filter((l) => l.userId === user.userId)
        .toArray(),
    [user.userId]
  );

  const completedHabitIds = new Set(todayLogs?.map((l) => l.habitId) ?? []);

  // Calculate streak for a habit
  const getStreak = (habitId: number): number => {
    if (!weekLogs) return 0;
    const logs = weekLogs
      .filter((l) => l.habitId === habitId)
      .map((l) => new Date(l.completedAt).toDateString());

    const uniqueDays = new Set(logs);
    let streak = 0;

    for (let i = 0; i < 30; i++) {
      const day = new Date(
        todayStart.getTime() - i * 24 * 60 * 60 * 1000
      ).toDateString();
      if (uniqueDays.has(day)) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }

    return streak;
  };

  const handleAddHabit = async (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    await db.habits.add({
      name: newName.trim(),
      type: newType,
      trackingType: 'boolean',
      frequency: 1,
      category: 'personal',
      icon: newIcon,
      isShared: false,
      createdBy: user.userId,
      createdAt: new Date(),
    });

    setNewName('');
    setShowAddForm(false);
  };

  const toggleHabit = async (habitId: number) => {
    if (completedHabitIds.has(habitId)) {
      // Remove today's log
      const log = todayLogs?.find((l) => l.habitId === habitId);
      if (log?.id) {
        await db.habitLogs.delete(log.id);
      }
    } else {
      await db.habitLogs.add({
        habitId,
        userId: user.userId,
        completedAt: new Date(),
      });
    }
  };

  // Week days for calendar
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(todayStart.getTime() - (6 - i) * 24 * 60 * 60 * 1000);
    return {
      date: d,
      label: d.toLocaleDateString('en-US', { weekday: 'short' }).charAt(0),
      dateStr: d.toDateString(),
      isToday: d.toDateString() === todayStart.toDateString(),
    };
  });

  const completionRate =
    habits && habits.length > 0
      ? Math.round((completedHabitIds.size / habits.length) * 100)
      : 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text">Habits</h1>
          <p className="text-slate-500 text-sm mt-1">
            Build consistency, one day at a time.
          </p>
        </div>
        <Button onClick={() => setShowAddForm(!showAddForm)}>
          <Plus className="w-4 h-4" />
          Add Habit
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card padding="sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-success/10 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-success" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Today</p>
              <p className="text-lg font-bold text-text">{completionRate}%</p>
            </div>
          </div>
        </Card>

        <Card padding="sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center">
              <Flame className="w-5 h-5 text-secondary" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Completed</p>
              <p className="text-lg font-bold text-text">
                {completedHabitIds.size}/{habits?.length ?? 0}
              </p>
            </div>
          </div>
        </Card>

        <Card padding="sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Active</p>
              <p className="text-lg font-bold text-text">
                {habits?.length ?? 0}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Add habit form */}
      {showAddForm && (
        <Card>
          <form onSubmit={handleAddHabit} className="space-y-4">
            <Input
              label="Habit Name"
              placeholder="e.g. Read 30 minutes"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              autoFocus
            />

            <div>
              <label className="text-sm font-medium text-slate-700 mb-2 block">
                Icon
              </label>
              <div className="flex gap-2 flex-wrap">
                {habitIcons.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setNewIcon(icon)}
                    className={`w-10 h-10 rounded-lg text-lg flex items-center justify-center transition-all ${
                      newIcon === icon
                        ? 'bg-primary/10 border-2 border-primary/30 scale-110'
                        : 'bg-slate-50 border-2 border-transparent hover:bg-slate-100'
                    }`}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700 mb-2 block">
                Frequency
              </label>
              <div className="flex gap-2">
                {(['daily', 'weekly', 'monthly'] as HabitType[]).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setNewType(type)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      newType === type
                        ? 'bg-primary text-white'
                        : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <Button type="submit" size="sm">
                Create Habit
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setShowAddForm(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Habits grid */}
      {!habits || habits.length === 0 ? (
        <Card>
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Flame className="w-8 h-8 text-secondary/30" />
            </div>
            <h3 className="text-base font-semibold text-text mb-1">
              No habits yet
            </h3>
            <p className="text-slate-400 text-sm max-w-xs mx-auto">
              Start small. Pick one or two habits and build from there.
            </p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {habits.map((habit) => {
            const isCompleted = completedHabitIds.has(habit.id!);
            const streak = getStreak(habit.id!);

            return (
              <Card key={habit.id} hover>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => habit.id && toggleHabit(habit.id)}
                      className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl transition-all duration-300 ${
                        isCompleted
                          ? 'bg-success/10 scale-110'
                          : 'bg-slate-50 hover:bg-primary/10 hover:scale-105'
                      }`}
                    >
                      {habit.icon || '✨'}
                    </button>
                    <div>
                      <h3
                        className={`text-sm font-semibold ${
                          isCompleted ? 'text-success' : 'text-text'
                        }`}
                      >
                        {habit.name}
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {habit.type} · {isCompleted ? '✓ Done' : 'Tap to complete'}
                      </p>
                    </div>
                  </div>

                  {streak > 0 && (
                    <div className="flex items-center gap-1 bg-secondary/10 px-2 py-1 rounded-full">
                      <Flame className="w-3.5 h-3.5 text-secondary" />
                      <span className="text-xs font-bold text-secondary">
                        {streak}
                      </span>
                    </div>
                  )}
                </div>

                {/* Week progress */}
                <div className="flex items-center gap-1.5 mt-4">
                  {weekDays.map((day) => {
                    const dayLogs = weekLogs?.filter(
                      (l) =>
                        l.habitId === habit.id &&
                        new Date(l.completedAt).toDateString() === day.dateStr
                    );
                    const done = dayLogs && dayLogs.length > 0;

                    return (
                      <div
                        key={day.dateStr}
                        className="flex-1 flex flex-col items-center gap-1"
                      >
                        <div
                          className={`w-full aspect-square rounded-md transition-all duration-300 ${
                            done
                              ? 'bg-success/80'
                              : day.isToday
                                ? 'bg-slate-200'
                                : 'bg-slate-100'
                          }`}
                        />
                        <span
                          className={`text-[9px] font-medium ${
                            day.isToday ? 'text-primary' : 'text-slate-400'
                          }`}
                        >
                          {day.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
