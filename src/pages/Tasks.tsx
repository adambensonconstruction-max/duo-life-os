import { useState, type FormEvent } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Plus,
  CheckCircle2,
  Circle,
  Clock,
  LayoutGrid,
  List,
  Calendar,
  Filter,
  Trash2,
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { db } from '../db/database';
import type { AuthSession, TaskCategory, TaskPriority, TaskStatus } from '../types';

type ViewMode = 'list' | 'board' | 'calendar';

interface TasksProps {
  user: AuthSession;
}

const categories: { value: TaskCategory; label: string; emoji: string }[] = [
  { value: 'personal', label: 'Personal', emoji: '👤' },
  { value: 'couple', label: 'Couple', emoji: '💑' },
  { value: 'home', label: 'Home', emoji: '🏠' },
  { value: 'work', label: 'Work', emoji: '💼' },
  { value: 'finance', label: 'Finance', emoji: '💰' },
  { value: 'health', label: 'Health', emoji: '🏋️' },
  { value: 'errands', label: 'Errands', emoji: '📋' },
  { value: 'social', label: 'Social', emoji: '👫' },
  { value: 'travel', label: 'Travel', emoji: '✈️' },
];

const priorities: { value: TaskPriority; label: string; color: string }[] = [
  { value: 'low', label: 'Low', color: 'bg-slate-100 text-slate-600' },
  { value: 'medium', label: 'Medium', color: 'bg-blue-50 text-blue-600' },
  { value: 'high', label: 'High', color: 'bg-orange-50 text-orange-600' },
  { value: 'urgent', label: 'Urgent', color: 'bg-red-50 text-red-600' },
];

export default function Tasks({ user }: TasksProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [showAddForm, setShowAddForm] = useState(false);
  const [filterCategory, setFilterCategory] = useState<TaskCategory | 'all'>(
    'all'
  );
  const [filterStatus, setFilterStatus] = useState<TaskStatus | 'all'>('all');

  // New task form
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<TaskCategory>('personal');
  const [newPriority, setNewPriority] = useState<TaskPriority>('medium');
  const [newDueDate, setNewDueDate] = useState('');

  const tasks = useLiveQuery(
    () =>
      db.tasks
        .filter(
          (t) =>
            (t.createdBy === user.userId ||
              t.assignedTo.includes(user.userId)) &&
            (filterCategory === 'all' || t.category === filterCategory) &&
            (filterStatus === 'all' || t.status === filterStatus)
        )
        .sortBy('createdAt'),
    [user.userId, filterCategory, filterStatus]
  );

  const handleAddTask = async (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    await db.tasks.add({
      title: newTitle.trim(),
      category: newCategory,
      priority: newPriority,
      status: 'todo',
      dueDate: newDueDate ? new Date(newDueDate) : undefined,
      assignedTo: [user.userId],
      createdBy: user.userId,
      isRecurring: false,
      createdAt: new Date(),
    });

    setNewTitle('');
    setNewDueDate('');
    setShowAddForm(false);
  };

  const toggleStatus = async (taskId: number, currentStatus: TaskStatus) => {
    if (currentStatus === 'done') {
      await db.tasks.update(taskId, { status: 'todo', completedAt: undefined });
    } else {
      await db.tasks.update(taskId, {
        status: 'done',
        completedAt: new Date(),
      });
    }
  };

  const deleteTask = async (taskId: number) => {
    await db.tasks.delete(taskId);
  };

  const todoTasks = tasks?.filter((t) => t.status === 'todo') ?? [];
  const inProgressTasks = tasks?.filter((t) => t.status === 'in_progress') ?? [];
  const doneTasks = tasks?.filter((t) => t.status === 'done') ?? [];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text">Tasks</h1>
          <p className="text-slate-500 text-sm mt-1">
            {tasks?.length ?? 0} tasks · {doneTasks.length} completed
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* View toggles */}
          <div className="flex bg-slate-100 rounded-lg p-0.5">
            {(
              [
                { mode: 'list' as ViewMode, icon: List },
                { mode: 'board' as ViewMode, icon: LayoutGrid },
                { mode: 'calendar' as ViewMode, icon: Calendar },
              ] as const
            ).map(({ mode, icon: Icon }) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`p-2 rounded-md transition-all ${
                  viewMode === mode
                    ? 'bg-white text-primary shadow-sm'
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <Icon className="w-4 h-4" />
              </button>
            ))}
          </div>

          <Button onClick={() => setShowAddForm(!showAddForm)}>
            <Plus className="w-4 h-4" />
            Add Task
          </Button>
        </div>
      </div>

      {/* Add task form */}
      {showAddForm && (
        <Card>
          <form onSubmit={handleAddTask} className="space-y-4">
            <Input
              placeholder="What needs to be done?"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              autoFocus
            />

            <div className="flex flex-wrap gap-3">
              <select
                value={newCategory}
                onChange={(e) =>
                  setNewCategory(e.target.value as TaskCategory)
                }
                className="text-sm border border-slate-200 rounded-md px-3 py-2 bg-white text-text focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                {categories.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.emoji} {c.label}
                  </option>
                ))}
              </select>

              <select
                value={newPriority}
                onChange={(e) =>
                  setNewPriority(e.target.value as TaskPriority)
                }
                className="text-sm border border-slate-200 rounded-md px-3 py-2 bg-white text-text focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                {priorities.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>

              <input
                type="date"
                value={newDueDate}
                onChange={(e) => setNewDueDate(e.target.value)}
                className="text-sm border border-slate-200 rounded-md px-3 py-2 bg-white text-text focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>

            <div className="flex gap-2">
              <Button type="submit" size="sm">
                Add Task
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

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-1.5 text-sm text-slate-500">
          <Filter className="w-4 h-4" />
          Filter:
        </div>
        <select
          value={filterCategory}
          onChange={(e) =>
            setFilterCategory(e.target.value as TaskCategory | 'all')
          }
          className="text-xs border border-slate-200 rounded-md px-2.5 py-1.5 bg-white text-text focus:outline-none focus:ring-2 focus:ring-primary/30"
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c.value} value={c.value}>
              {c.emoji} {c.label}
            </option>
          ))}
        </select>

        <select
          value={filterStatus}
          onChange={(e) =>
            setFilterStatus(e.target.value as TaskStatus | 'all')
          }
          className="text-xs border border-slate-200 rounded-md px-2.5 py-1.5 bg-white text-text focus:outline-none focus:ring-2 focus:ring-primary/30"
        >
          <option value="all">All statuses</option>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>
      </div>

      {/* Board View */}
      {viewMode === 'board' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { title: 'To Do', tasks: todoTasks, color: 'bg-slate-500' },
            {
              title: 'In Progress',
              tasks: inProgressTasks,
              color: 'bg-primary',
            },
            { title: 'Done', tasks: doneTasks, color: 'bg-success' },
          ].map((col) => (
            <div key={col.title}>
              <div className="flex items-center gap-2 mb-3">
                <div className={`w-2 h-2 rounded-full ${col.color}`} />
                <h3 className="text-sm font-semibold text-text">
                  {col.title}
                </h3>
                <span className="text-xs text-slate-400">
                  {col.tasks.length}
                </span>
              </div>
              <div className="space-y-2">
                {col.tasks.map((task) => (
                  <Card key={task.id} padding="sm" hover>
                    <p className="text-sm text-text">{task.title}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span
                        className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                          priorities.find((p) => p.value === task.priority)
                            ?.color ?? ''
                        }`}
                      >
                        {task.priority}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {
                          categories.find((c) => c.value === task.category)
                            ?.emoji
                        }
                      </span>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* List View */
        <Card padding="none">
          {!tasks || tasks.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-primary/5 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-primary/30" />
              </div>
              <p className="text-slate-400 text-sm">
                No tasks yet. Click "Add Task" to get started.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-50">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-3 px-6 py-3.5 hover:bg-slate-50/50 transition-colors group"
                >
                  <button
                    className="flex-shrink-0"
                    onClick={() => task.id && toggleStatus(task.id, task.status)}
                  >
                    {task.status === 'done' ? (
                      <CheckCircle2 className="w-5 h-5 text-success" />
                    ) : task.status === 'in_progress' ? (
                      <Clock className="w-5 h-5 text-primary" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-300 hover:text-primary transition-colors" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm ${
                        task.status === 'done'
                          ? 'text-slate-400 line-through'
                          : 'text-text'
                      }`}
                    >
                      {task.title}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs">
                      {
                        categories.find((c) => c.value === task.category)
                          ?.emoji
                      }
                    </span>
                    <span
                      className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                        priorities.find((p) => p.value === task.priority)
                          ?.color ?? ''
                      }`}
                    >
                      {task.priority}
                    </span>
                    {task.dueDate && (
                      <span className="text-[10px] text-slate-400">
                        {new Date(task.dueDate).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    )}
                    <button
                      onClick={() => task.id && deleteTask(task.id)}
                      className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-400 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
