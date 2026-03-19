import { useLiveQuery } from 'dexie-react-hooks';
import { motion } from 'framer-motion';
import { Lightbulb, TrendingUp, Target, Heart, DollarSign } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { db } from '../db/database';
import { useInsights } from '../utils/insights';
import type { AuthSession } from '../types';

interface InsightsProps {
  user: AuthSession;
}

const typeIcons = {
  finance: DollarSign,
  productivity: TrendingUp,
  relationship: Heart,
  health: Target,
  goal: Target,
};

const typeColors = {
  finance: 'bg-emerald-100 text-emerald-600',
  productivity: 'bg-blue-100 text-blue-600',
  relationship: 'bg-rose-100 text-rose-600',
  health: 'bg-orange-100 text-orange-600',
  goal: 'bg-violet-100 text-violet-600',
};

const priorityColors = {
  high: 'border-l-4 border-red-400',
  medium: 'border-l-4 border-amber-400',
  low: 'border-l-4 border-emerald-400',
};

export default function Insights({ user }: InsightsProps) {
  const tasks = useLiveQuery(() => 
    db.tasks.where('createdBy').equals(user.userId).toArray(), 
    [user.userId]
  ) || [];
  
  const habits = useLiveQuery(() => 
    db.habits.where('createdBy').equals(user.userId).toArray(), 
    [user.userId]
  ) || [];
  
  const habitLogs = useLiveQuery(() => 
    db.habitLogs.where('userId').equals(user.userId).toArray(), 
    [user.userId]
  ) || [];
  
  const expenses = useLiveQuery(() => 
    db.expenses.where('userId').equals(user.userId).toArray(), 
    [user.userId]
  ) || [];
  
  const incomes = useLiveQuery(() => 
    db.incomes.where('userId').equals(user.userId).toArray(), 
    [user.userId]
  ) || [];
  
  const goals = useLiveQuery(() => 
    db.goals.where('createdBy').equals(user.userId).toArray(), 
    [user.userId]
  ) || [];

  const insights = useInsights(tasks, habits, habitLogs, expenses, incomes, goals);

  const highPriority = insights.filter(i => i.priority === 'high');
  const mediumPriority = insights.filter(i => i.priority === 'medium');
  const lowPriority = insights.filter(i => i.priority === 'low');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text">Insights</h1>
          <p className="text-slate-500 text-sm mt-1">
            Smart observations about your life
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Lightbulb className="w-4 h-4" />
          {insights.length} insights
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4">
        <Card padding="sm">
          <div className="text-center">
            <p className="text-2xl font-bold text-red-500">{highPriority.length}</p>
            <p className="text-xs text-slate-500">High Priority</p>
          </div>
        </Card>
        <Card padding="sm">
          <div className="text-center">
            <p className="text-2xl font-bold text-amber-500">{mediumPriority.length}</p>
            <p className="text-xs text-slate-500">Medium Priority</p>
          </div>
        </Card>
        <Card padding="sm">
          <div className="text-center">
            <p className="text-2xl font-bold text-emerald-500">{lowPriority.length}</p>
            <p className="text-xs text-slate-500">Tips & Wins</p>
          </div>
        </Card>
        <Card padding="sm">
          <div className="text-center">
            <p className="text-2xl font-bold text-primary">{insights.length}</p>
            <p className="text-xs text-slate-500">Total</p>
          </div>
        </Card>
      </div>

      {/* Insights List */}
      {insights.length === 0 ? (
        <Card>
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-primary/5 rounded-full flex items-center justify-center mx-auto mb-4">
              <Lightbulb className="w-8 h-8 text-primary/30" />
            </div>
            <h3 className="text-base font-semibold text-text mb-1">
              No insights yet
            </h3>
            <p className="text-slate-400 text-sm max-w-xs mx-auto">
              Keep using the app and we'll generate personalized insights for you.
            </p>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {insights.map((insight, index) => {
            const Icon = typeIcons[insight.type];
            
            return (
              <motion.div
                key={insight.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`bg-white rounded-xl border border-slate-100 shadow-sm p-5 ${priorityColors[insight.priority]}`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${typeColors[insight.type]}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-text">
                      {insight.title}
                    </h3>
                    <p className="text-sm text-slate-500 mt-1">
                      {insight.description}
                    </p>
                    {insight.action && insight.actionLink && (
                      <a
                        href={insight.actionLink}
                        className="inline-flex items-center gap-1 text-sm text-primary font-medium mt-3 hover:text-indigo-700"
                      >
                        {insight.action} →
                      </a>
                    )}
                  </div>
                  <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-1 rounded-full ${
                    insight.priority === 'high' ? 'bg-red-50 text-red-600' :
                    insight.priority === 'medium' ? 'bg-amber-50 text-amber-600' :
                    'bg-emerald-50 text-emerald-600'
                  }`}>
                    {insight.priority}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Categories Legend */}
      <div className="flex flex-wrap gap-3 pt-4">
        {Object.entries(typeIcons).map(([type, Icon]) => (
          <div key={type} className="flex items-center gap-2 text-sm text-slate-500">
            <div className={`w-6 h-6 rounded flex items-center justify-center ${typeColors[type as keyof typeof typeColors]}`}>
              <Icon className="w-3.5 h-3.5" />
            </div>
            <span className="capitalize">{type}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
