import { useState, type FormEvent } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  PiggyBank,
  ArrowUpCircle,
  ArrowDownCircle,
} from 'lucide-react';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { db } from '../db/database';
import type { AuthSession, ExpenseCategory, IncomeSource } from '../types';

interface FinanceProps {
  user: AuthSession;
}

const expenseCategories: { value: ExpenseCategory; label: string; emoji: string }[] = [
  { value: 'rent', label: 'Rent', emoji: '🏠' },
  { value: 'utilities', label: 'Utilities', emoji: '💡' },
  { value: 'groceries', label: 'Groceries', emoji: '🛒' },
  { value: 'dining', label: 'Dining', emoji: '🍽️' },
  { value: 'entertainment', label: 'Entertainment', emoji: '🎬' },
  { value: 'travel', label: 'Travel', emoji: '✈️' },
  { value: 'clothing', label: 'Clothing', emoji: '👕' },
  { value: 'transport', label: 'Transport', emoji: '🚗' },
  { value: 'fuel', label: 'Fuel', emoji: '⛽' },
  { value: 'health', label: 'Health', emoji: '🏥' },
  { value: 'home_supplies', label: 'Home Supplies', emoji: '🧹' },
  { value: 'subscriptions', label: 'Subscriptions', emoji: '📱' },
  { value: 'luxury', label: 'Luxury', emoji: '💎' },
  { value: 'unexpected', label: 'Unexpected', emoji: '⚠️' },
  { value: 'savings', label: 'Savings', emoji: '🏦' },
  { value: 'other', label: 'Other', emoji: '📦' },
];

const incomeSources: { value: IncomeSource; label: string }[] = [
  { value: 'salary', label: 'Salary' },
  { value: 'freelance', label: 'Freelance' },
  { value: 'business', label: 'Business' },
  { value: 'investment', label: 'Investment' },
  { value: 'gift', label: 'Gift' },
  { value: 'other', label: 'Other' },
];

export default function Finance({ user }: FinanceProps) {
  const [showAddIncome, setShowAddIncome] = useState(false);
  const [showAddExpense, setShowAddExpense] = useState(false);

  // Income form
  const [incAmount, setIncAmount] = useState('');
  const [incSource, setIncSource] = useState<IncomeSource>('salary');
  const [incNote, setIncNote] = useState('');

  // Expense form
  const [expAmount, setExpAmount] = useState('');
  const [expCategory, setExpCategory] = useState<ExpenseCategory>('groceries');
  const [expNote, setExpNote] = useState('');

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  const incomes = useLiveQuery(
    () => db.incomes.where('date').between(monthStart, monthEnd).toArray(),
    []
  );

  const expenses = useLiveQuery(
    () => db.expenses.where('date').between(monthStart, monthEnd).toArray(),
    []
  );

  const totalIncome = incomes?.reduce((s, i) => s + i.amount, 0) ?? 0;
  const totalExpenses = expenses?.reduce((s, e) => s + e.amount, 0) ?? 0;
  const balance = totalIncome - totalExpenses;
  const savingsRate =
    totalIncome > 0 ? Math.round((balance / totalIncome) * 100) : 0;

  // Expense breakdown
  const expenseBreakdown = expenses?.reduce(
    (acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amount;
      return acc;
    },
    {} as Record<ExpenseCategory, number>
  );

  const sortedBreakdown = Object.entries(expenseBreakdown ?? {})
    .sort(([, a], [, b]) => b - a)
    .slice(0, 8);

  const handleAddIncome = async (e: FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(incAmount);
    if (isNaN(amount) || amount <= 0) return;

    await db.incomes.add({
      amount,
      source: incSource,
      description: incNote || undefined,
      date: new Date(),
      userId: user.userId,
      note: incNote || undefined,
      createdAt: new Date(),
    });

    setIncAmount('');
    setIncNote('');
    setShowAddIncome(false);
  };

  const handleAddExpense = async (e: FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(expAmount);
    if (isNaN(amount) || amount <= 0) return;

    await db.expenses.add({
      amount,
      category: expCategory,
      description: expNote || undefined,
      date: new Date(),
      userId: user.userId,
      note: expNote || undefined,
      createdAt: new Date(),
    });

    setExpAmount('');
    setExpNote('');
    setShowAddExpense(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text">Finance</h1>
          <p className="text-slate-500 text-sm mt-1">
            {now.toLocaleDateString('en-US', {
              month: 'long',
              year: 'numeric',
            })}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="success"
            size="sm"
            onClick={() => {
              setShowAddIncome(!showAddIncome);
              setShowAddExpense(false);
            }}
          >
            <ArrowUpCircle className="w-4 h-4" />
            Income
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              setShowAddExpense(!showAddExpense);
              setShowAddIncome(false);
            }}
          >
            <ArrowDownCircle className="w-4 h-4" />
            Expense
          </Button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card padding="sm" hover>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-success/10 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-success" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Income</p>
              <p className="text-lg font-bold text-success">
                ${totalIncome.toLocaleString()}
              </p>
            </div>
          </div>
        </Card>

        <Card padding="sm" hover>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center">
              <TrendingDown className="w-5 h-5 text-red-500" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Expenses</p>
              <p className="text-lg font-bold text-red-500">
                ${totalExpenses.toLocaleString()}
              </p>
            </div>
          </div>
        </Card>

        <Card padding="sm" hover>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Balance</p>
              <p
                className={`text-lg font-bold ${balance >= 0 ? 'text-text' : 'text-red-500'}`}
              >
                ${balance.toLocaleString()}
              </p>
            </div>
          </div>
        </Card>

        <Card padding="sm" hover>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-violet-100 rounded-lg flex items-center justify-center">
              <PiggyBank className="w-5 h-5 text-violet-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Savings Rate</p>
              <p className="text-lg font-bold text-text">{savingsRate}%</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Add forms */}
      {showAddIncome && (
        <Card>
          <CardHeader title="Add Income" />
          <form onSubmit={handleAddIncome} className="space-y-4">
            <div className="flex gap-3">
              <div className="flex-1">
                <Input
                  label="Amount ($)"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={incAmount}
                  onChange={(e) => setIncAmount(e.target.value)}
                  autoFocus
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                  Source
                </label>
                <select
                  value={incSource}
                  onChange={(e) =>
                    setIncSource(e.target.value as IncomeSource)
                  }
                  className="text-sm border border-slate-200 rounded-md px-3 py-2.5 bg-white text-text focus:outline-none focus:ring-2 focus:ring-primary/30"
                >
                  {incomeSources.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <Input
              label="Note (optional)"
              placeholder="What's this for?"
              value={incNote}
              onChange={(e) => setIncNote(e.target.value)}
            />
            <div className="flex gap-2">
              <Button type="submit" size="sm" variant="success">
                Add Income
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setShowAddIncome(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      {showAddExpense && (
        <Card>
          <CardHeader title="Add Expense" />
          <form onSubmit={handleAddExpense} className="space-y-4">
            <div className="flex gap-3">
              <div className="flex-1">
                <Input
                  label="Amount ($)"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={expAmount}
                  onChange={(e) => setExpAmount(e.target.value)}
                  autoFocus
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                  Category
                </label>
                <select
                  value={expCategory}
                  onChange={(e) =>
                    setExpCategory(e.target.value as ExpenseCategory)
                  }
                  className="text-sm border border-slate-200 rounded-md px-3 py-2.5 bg-white text-text focus:outline-none focus:ring-2 focus:ring-primary/30"
                >
                  {expenseCategories.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.emoji} {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <Input
              label="Note (optional)"
              placeholder="What did you spend on?"
              value={expNote}
              onChange={(e) => setExpNote(e.target.value)}
            />
            <div className="flex gap-2">
              <Button type="submit" size="sm" variant="danger">
                Add Expense
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setShowAddExpense(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Budget progress bar */}
      {totalIncome > 0 && (
        <Card>
          <CardHeader
            title="Monthly Budget"
            subtitle={`${Math.round((totalExpenses / totalIncome) * 100)}% used`}
          />
          <div className="h-4 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                totalExpenses / totalIncome > 0.9
                  ? 'bg-gradient-to-r from-red-400 to-red-500'
                  : totalExpenses / totalIncome > 0.7
                    ? 'bg-gradient-to-r from-orange-400 to-secondary'
                    : 'bg-gradient-to-r from-emerald-400 to-success'
              }`}
              style={{
                width: `${Math.min(100, (totalExpenses / totalIncome) * 100)}%`,
              }}
            />
          </div>
          <div className="flex justify-between mt-2 text-xs text-slate-400">
            <span>$0</span>
            <span>${totalIncome.toLocaleString()}</span>
          </div>
        </Card>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Expense breakdown */}
        <Card>
          <CardHeader
            title="Where Money Goes"
            subtitle="This month's breakdown"
          />

          {sortedBreakdown.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-sm text-slate-400">
                No expenses recorded yet.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {sortedBreakdown.map(([cat, amount]) => {
                const catInfo = expenseCategories.find(
                  (c) => c.value === cat
                );
                const percentage =
                  totalExpenses > 0
                    ? Math.round((amount / totalExpenses) * 100)
                    : 0;

                return (
                  <div key={cat} className="flex items-center gap-3">
                    <span className="text-lg w-8 text-center">
                      {catInfo?.emoji}
                    </span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-text">
                          {catInfo?.label}
                        </span>
                        <span className="text-sm font-semibold text-text">
                          ${amount.toLocaleString()}
                        </span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary/60 rounded-full"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                    <span className="text-xs text-slate-400 w-10 text-right">
                      {percentage}%
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Recent transactions */}
        <Card>
          <CardHeader title="Recent Transactions" />

          {(!incomes || incomes.length === 0) &&
          (!expenses || expenses.length === 0) ? (
            <div className="text-center py-10">
              <p className="text-sm text-slate-400">
                No transactions yet. Start logging!
              </p>
            </div>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {[
                ...(incomes?.map((i) => ({
                  ...i,
                  _type: 'income' as const,
                  _label: incomeSources.find((s) => s.value === i.source)?.label ?? i.source,
                })) ?? []),
                ...(expenses?.map((e) => ({
                  ...e,
                  _type: 'expense' as const,
                  _label:
                    expenseCategories.find((c) => c.value === e.category)
                      ?.label ?? e.category,
                  _emoji:
                    expenseCategories.find((c) => c.value === e.category)
                      ?.emoji ?? '📦',
                })) ?? []),
              ]
                .sort(
                  (a, b) =>
                    new Date(b.date).getTime() - new Date(a.date).getTime()
                )
                .slice(0, 15)
                .map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 py-2 px-1 hover:bg-slate-50 rounded-lg transition-colors"
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm ${
                        item._type === 'income'
                          ? 'bg-success/10'
                          : 'bg-red-50'
                      }`}
                    >
                      {item._type === 'income'
                        ? '💰'
                        : (item as any)._emoji}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-text">{item._label}</p>
                      <p className="text-[10px] text-slate-400">
                        {new Date(item.date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}
                        {item.note ? ` · ${item.note}` : ''}
                      </p>
                    </div>
                    <span
                      className={`text-sm font-semibold ${
                        item._type === 'income'
                          ? 'text-success'
                          : 'text-red-500'
                      }`}
                    >
                      {item._type === 'income' ? '+' : '-'}$
                      {item.amount.toLocaleString()}
                    </span>
                  </div>
                ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
