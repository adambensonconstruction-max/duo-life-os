import { useState, type FormEvent } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Plus, Target, Trophy, Edit3 } from 'lucide-react';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { db } from '../db/database';
import type { AuthSession, GoalCategory, GoalStatus } from '../types';

interface GoalsProps {
  user: AuthSession;
}

const goalCategories: { value: GoalCategory; label: string; emoji: string; color: string }[] = [
  { value: 'financial', label: 'Financial', emoji: '💰', color: 'bg-emerald-500' },
  { value: 'relationship', label: 'Relationship', emoji: '❤️', color: 'bg-rose-500' },
  { value: 'career', label: 'Career', emoji: '💼', color: 'bg-blue-500' },
  { value: 'health', label: 'Health', emoji: '🏋️', color: 'bg-orange-500' },
  { value: 'home', label: 'Home', emoji: '🏠', color: 'bg-amber-500' },
  { value: 'travel', label: 'Travel', emoji: '✈️', color: 'bg-cyan-500' },
  { value: 'personal_growth', label: 'Growth', emoji: '🌱', color: 'bg-violet-500' },
];

export default function Goals({ user }: GoalsProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingGoalId, setEditingGoalId] = useState<number | null>(null);
  const [editValue, setEditValue] = useState('');

  // Form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<GoalCategory>('financial');
  const [targetValue, setTargetValue] = useState('');
  const [unit, setUnit] = useState('');
  const [targetDate, setTargetDate] = useState('');

  const goals = useLiveQuery(
    () =>
      db.goals
        .filter((g) => g.createdBy === user.userId || g.isShared)
        .toArray(),
    [user.userId]
  );

  const activeGoals = goals?.filter((g) => g.status === 'active') ?? [];
  const completedGoals = goals?.filter((g) => g.status === 'completed') ?? [];

  const handleAddGoal = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    await db.goals.add({
      title: title.trim(),
      category,
      targetValue: targetValue ? parseFloat(targetValue) : undefined,
      currentValue: 0,
      unit: unit || undefined,
      targetDate: targetDate ? new Date(targetDate) : undefined,
      isShared: false,
      status: 'active',
      createdBy: user.userId,
      createdAt: new Date(),
    });

    setTitle('');
    setTargetValue('');
    setUnit('');
    setTargetDate('');
    setShowAddForm(false);
  };

  const updateProgress = async (goalId: number) => {
    const val = parseFloat(editValue);
    if (isNaN(val)) return;

    const goal = await db.goals.get(goalId);
    if (!goal) return;

    const newStatus: GoalStatus =
      goal.targetValue && val >= goal.targetValue ? 'completed' : 'active';

    await db.goals.update(goalId, {
      currentValue: val,
      status: newStatus,
    });

    setEditingGoalId(null);
    setEditValue('');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text">Goals</h1>
          <p className="text-slate-500 text-sm mt-1">
            Track your journey, celebrate progress.
          </p>
        </div>
        <Button onClick={() => setShowAddForm(!showAddForm)}>
          <Plus className="w-4 h-4" />
          New Goal
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card padding="sm">
          <div className="text-center">
            <p className="text-2xl font-bold text-primary">
              {activeGoals.length}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">Active</p>
          </div>
        </Card>
        <Card padding="sm">
          <div className="text-center">
            <p className="text-2xl font-bold text-success">
              {completedGoals.length}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">Completed</p>
          </div>
        </Card>
        <Card padding="sm">
          <div className="text-center">
            <p className="text-2xl font-bold text-text">
              {goals?.length ?? 0}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">Total</p>
          </div>
        </Card>
      </div>

      {/* Add form */}
      {showAddForm && (
        <Card>
          <CardHeader title="Create a New Goal" />
          <form onSubmit={handleAddGoal} className="space-y-4">
            <Input
              label="Goal Title"
              placeholder="e.g. Save $10,000 emergency fund"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
            />

            <div>
              <label className="text-sm font-medium text-slate-700 mb-2 block">
                Category
              </label>
              <div className="flex gap-2 flex-wrap">
                {goalCategories.map((cat) => (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setCategory(cat.value)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm transition-all ${
                      category === cat.value
                        ? 'bg-primary text-white'
                        : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span>{cat.emoji}</span>
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <Input
                label="Target Value"
                type="number"
                placeholder="10000"
                value={targetValue}
                onChange={(e) => setTargetValue(e.target.value)}
              />
              <Input
                label="Unit"
                placeholder="dollars, kg, books..."
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
              />
              <div>
                <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                  Target Date
                </label>
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full text-sm border border-slate-200 rounded-md px-3 py-2.5 bg-white text-text focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Button type="submit" size="sm">
                Create Goal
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

      {/* Active Goals */}
      {activeGoals.length === 0 && completedGoals.length === 0 ? (
        <Card>
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-violet-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Target className="w-8 h-8 text-violet-300" />
            </div>
            <h3 className="text-base font-semibold text-text mb-1">
              No goals yet
            </h3>
            <p className="text-slate-400 text-sm max-w-xs mx-auto">
              Set meaningful goals to track your journey in LA.
            </p>
          </div>
        </Card>
      ) : (
        <>
          {activeGoals.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
                Active Goals
              </h2>
              {activeGoals.map((goal) => {
                const catInfo = goalCategories.find(
                  (c) => c.value === goal.category
                );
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
                  <Card key={goal.id} hover>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg ${catInfo?.color}/10`}
                        >
                          {catInfo?.emoji}
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-text">
                            {goal.title}
                          </h3>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {catInfo?.label}
                            {goal.targetDate &&
                              ` · Due ${new Date(goal.targetDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          if (editingGoalId === goal.id) {
                            setEditingGoalId(null);
                          } else {
                            setEditingGoalId(goal.id!);
                            setEditValue(String(goal.currentValue));
                          }
                        }}
                        className="text-slate-400 hover:text-primary transition-colors"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Progress */}
                    {goal.targetValue && (
                      <div className="mt-4">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xs text-slate-500">
                            {goal.currentValue.toLocaleString()}{' '}
                            {goal.unit && `${goal.unit} `}/ {goal.targetValue.toLocaleString()}{' '}
                            {goal.unit ?? ''}
                          </span>
                          <span className="text-xs font-semibold text-primary">
                            {progress}%
                          </span>
                        </div>
                        <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-primary to-violet-500 rounded-full transition-all duration-700"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Edit progress */}
                    {editingGoalId === goal.id && (
                      <div className="flex items-center gap-2 mt-3">
                        <Input
                          type="number"
                          placeholder="Current value"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          className="flex-1"
                        />
                        <Button
                          size="sm"
                          onClick={() => goal.id && updateProgress(goal.id)}
                        >
                          Update
                        </Button>
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          )}

          {/* Completed Goals */}
          {completedGoals.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
                🎉 Completed
              </h2>
              {completedGoals.map((goal) => {
                const catInfo = goalCategories.find(
                  (c) => c.value === goal.category
                );
                return (
                  <Card key={goal.id} className="opacity-80">
                    <div className="flex items-center gap-3">
                      <Trophy className="w-5 h-5 text-amber-500" />
                      <div>
                        <h3 className="text-sm font-semibold text-text line-through">
                          {goal.title}
                        </h3>
                        <p className="text-xs text-slate-400">
                          {catInfo?.emoji} {catInfo?.label}
                        </p>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
