import { useLiveQuery } from 'dexie-react-hooks';
import { Lock, Star } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { db } from '../db/database';
import type { AuthSession, AchievementLevel } from '../types';

interface AchievementsProps {
  user: AuthSession;
}

const levelStyles: Record<
  AchievementLevel,
  { bg: string; border: string; text: string; label: string }
> = {
  bronze: {
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    text: 'text-amber-700',
    label: 'Bronze',
  },
  silver: {
    bg: 'bg-slate-50',
    border: 'border-slate-300',
    text: 'text-slate-600',
    label: 'Silver',
  },
  gold: {
    bg: 'bg-yellow-50',
    border: 'border-yellow-300',
    text: 'text-yellow-700',
    label: 'Gold',
  },
  platinum: {
    bg: 'bg-indigo-50',
    border: 'border-indigo-200',
    text: 'text-indigo-600',
    label: 'Platinum',
  },
  diamond: {
    bg: 'bg-violet-50',
    border: 'border-violet-300',
    text: 'text-violet-600',
    label: 'Diamond',
  },
};

const categoryLabels: Record<string, string> = {
  consistency: '🔥 Consistency',
  finance: '💰 Finance',
  tasks: '✅ Tasks',
  collaboration: '🤝 Collaboration',
  milestones: '🏅 Milestones',
};

export default function Achievements({ user }: AchievementsProps) {
  const achievements = useLiveQuery(() => db.achievements.toArray(), []);

  const userAchievements = useLiveQuery(
    () =>
      db.userAchievements
        .where('userId')
        .equals(user.userId)
        .toArray(),
    [user.userId]
  );

  const unlockedIds = new Set(
    userAchievements?.map((ua) => ua.achievementId) ?? []
  );

  const totalPoints =
    achievements
      ?.filter((a) => unlockedIds.has(a.id!))
      .reduce((s, a) => s + a.points, 0) ?? 0;

  const unlockedCount = unlockedIds.size;
  const totalCount = achievements?.length ?? 0;

  // Group by category
  const grouped = achievements?.reduce(
    (acc, a) => {
      if (!acc[a.category]) acc[a.category] = [];
      acc[a.category].push(a);
      return acc;
    },
    {} as Record<string, typeof achievements>
  );

  // Calculate level
  const getLevel = (points: number) => {
    if (points >= 1000) return { level: 5, name: 'Flourish', emoji: '💎' };
    if (points >= 600) return { level: 4, name: 'Bloom', emoji: '🌸' };
    if (points >= 300) return { level: 3, name: 'Growth', emoji: '🌿' };
    if (points >= 100) return { level: 2, name: 'Sprout', emoji: '🌱' };
    return { level: 1, name: 'Seed', emoji: '🫘' };
  };

  const userLevel = getLevel(totalPoints);
  const levelThresholds = [0, 100, 300, 600, 1000];
  const currentThreshold = levelThresholds[userLevel.level - 1];
  const nextThreshold =
    levelThresholds[Math.min(userLevel.level, levelThresholds.length - 1)];
  const levelProgress =
    nextThreshold > currentThreshold
      ? Math.round(
          ((totalPoints - currentThreshold) /
            (nextThreshold - currentThreshold)) *
            100
        )
      : 100;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-text">Achievements</h1>
        <p className="text-slate-500 text-sm mt-1">
          Your journey, celebrated.
        </p>
      </div>

      {/* Level card */}
      <Card className="bg-gradient-to-br from-primary/5 to-violet-50">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 bg-white rounded-2xl shadow-sm flex items-center justify-center text-4xl">
            {userLevel.emoji}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-text">
                Level {userLevel.level}: {userLevel.name}
              </h2>
              <Star className="w-4 h-4 text-amber-500" fill="currentColor" />
            </div>
            <p className="text-sm text-slate-500 mt-0.5">
              {totalPoints} points · {unlockedCount}/{totalCount} unlocked
            </p>

            <div className="mt-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-slate-400">
                  {totalPoints} pts
                </span>
                <span className="text-xs text-slate-400">
                  {nextThreshold} pts
                </span>
              </div>
              <div className="h-2.5 bg-white rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary to-violet-500 rounded-full transition-all duration-700"
                  style={{ width: `${levelProgress}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Achievements by category */}
      {grouped &&
        Object.entries(grouped).map(([cat, achs]) => (
          <div key={cat} className="space-y-3">
            <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">
              {categoryLabels[cat] || cat}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {achs!.map((achievement) => {
                const unlocked = unlockedIds.has(achievement.id!);
                const style = levelStyles[achievement.level];
                const unlockedAt = userAchievements?.find(
                  (ua) => ua.achievementId === achievement.id
                )?.unlockedAt;

                return (
                  <div
                    key={achievement.id}
                    className={`
                      relative rounded-xl border-2 p-4 transition-all duration-200
                      ${
                        unlocked
                          ? `${style.bg} ${style.border}`
                          : 'bg-slate-50/50 border-slate-100 opacity-60'
                      }
                    `}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`text-2xl ${unlocked ? '' : 'grayscale opacity-50'}`}
                      >
                        {achievement.icon}
                      </span>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-semibold text-text">
                          {achievement.name}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {achievement.description}
                        </p>
                      </div>

                      {!unlocked && (
                        <Lock className="w-4 h-4 text-slate-300 flex-shrink-0" />
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <span
                        className={`text-[10px] font-semibold uppercase tracking-wider ${style.text}`}
                      >
                        {style.label}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {achievement.points} pts
                      </span>
                    </div>

                    {unlocked && unlockedAt && (
                      <p className="text-[10px] text-slate-400 mt-1">
                        Unlocked{' '}
                        {new Date(unlockedAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
    </div>
  );
}
