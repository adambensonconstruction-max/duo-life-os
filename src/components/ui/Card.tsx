import { motion } from 'framer-motion';
import { type HTMLAttributes, type ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hover?: boolean;
  animate?: boolean;
  delay?: number;
}

const paddings = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

export function Card({
  children,
  padding = 'md',
  hover = false,
  animate = true,
  delay = 0,
  className = '',
  ...props
}: CardProps) {
  const baseClasses = `
    bg-surface rounded-xl border border-slate-100 dark:border-slate-700
    shadow-[0_1px_3px_rgba(0,0,0,0.04)]
    ${paddings[padding]}
    ${className}
  `;

  if (!animate) {
    return (
      <div
        className={`${baseClasses} ${hover ? 'hover:shadow-[0_4px_12px_rgba(0,0,0,0.06)] hover:border-slate-200 dark:hover:border-slate-600 transition-all duration-200' : ''}`}
        {...props}
      >
        {children}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        duration: 0.4, 
        delay,
        ease: [0.25, 0.46, 0.45, 0.94] 
      }}
      whileHover={hover ? { 
        y: -4,
        transition: { duration: 0.2 }
      } : undefined}
      className={baseClasses}
    >
      {children}
    </motion.div>
  );
}

// ── Animated Card List ─────────────────────────────────────

interface CardListProps {
  children: ReactNode;
  className?: string;
}

export function CardList({ children, className = '' }: CardListProps) {
  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={{
        initial: {},
        animate: {
          transition: {
            staggerChildren: 0.05,
            delayChildren: 0.1,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ── Card Header ─────────────────────────────────────────────

interface CardHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function CardHeader({ title, subtitle, action }: CardHeaderProps) {
  return (
    <div className="flex items-start justify-between mb-4">
      <div>
        <h3 className="text-base font-semibold text-text">{title}</h3>
        {subtitle && (
          <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>
        )}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

// ── Stat Card ───────────────────────────────────────────────

interface StatCardProps {
  label: string;
  value: string | number;
  icon: ReactNode;
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'error';
  trend?: { value: number; positive: boolean };
  delay?: number;
}

const colorClasses = {
  primary: 'bg-primary/10 text-primary',
  secondary: 'bg-secondary/10 text-secondary',
  success: 'bg-success/10 text-success',
  warning: 'bg-amber-100 text-amber-600',
  error: 'bg-red-100 text-red-600',
};

export function StatCard({ 
  label, 
  value, 
  icon, 
  color = 'primary',
  trend,
  delay = 0 
}: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      className="bg-surface rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm p-4 cursor-pointer"
    >
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colorClasses[color]}`}>
          {icon}
        </div>
        <div className="flex-1">
          <p className="text-xs text-slate-500">{label}</p>
          <div className="flex items-center gap-2">
            <motion.p 
              key={String(value)}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-lg font-bold text-text"
            >
              {value}
            </motion.p>
            {trend && (
              <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${
                trend.positive ? 'bg-success/10 text-success' : 'bg-red-100 text-red-600'
              }`}>
                {trend.positive ? '+' : ''}{trend.value}%
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
