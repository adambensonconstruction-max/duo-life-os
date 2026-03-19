import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  CheckSquare,
  Flame,
  Wallet,
  Target,
  Trophy,
  Lightbulb,
  User,
  LogOut,
  Heart,
  Sun,
  Moon,
} from 'lucide-react';
import { useTheme } from '../../utils/theme';
import type { AuthSession } from '../../types';

interface SidebarProps {
  user: AuthSession;
  onLogout: () => void;
}

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Today' },
  { to: '/tasks', icon: CheckSquare, label: 'Tasks' },
  { to: '/habits', icon: Flame, label: 'Habits' },
  { to: '/finance', icon: Wallet, label: 'Finance' },
  { to: '/goals', icon: Target, label: 'Goals' },
  { to: '/achievements', icon: Trophy, label: 'Achievements' },
  { to: '/insights', icon: Lightbulb, label: 'Insights' },
];

function ThemeToggle() {
  const { setTheme, resolvedTheme } = useTheme();
  
  return (
    <motion.button
      onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
      className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-400 hover:text-primary hover:bg-primary/5 transition-all duration-150 w-full mb-1"
      whileTap={{ scale: 0.95 }}
    >
      <motion.div
        initial={false}
        animate={{ rotate: resolvedTheme === 'dark' ? 180 : 0 }}
        transition={{ duration: 0.3 }}
      >
        {resolvedTheme === 'dark' ? (
          <Moon className="w-[18px] h-[18px]" />
        ) : (
          <Sun className="w-[18px] h-[18px]" />
        )}
      </motion.div>
      <span>{resolvedTheme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
    </motion.button>
  );
}

export default function Sidebar({ user, onLogout }: SidebarProps) {
  const location = useLocation();

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-60 bg-surface border-r border-slate-100 h-screen sticky top-0">
        {/* Logo */}
        <div className="px-6 py-5 flex items-center gap-2.5">
          <Heart className="w-6 h-6 text-primary" fill="currentColor" />
          <span className="text-base font-bold text-text tracking-tight">
            DUO LIFE OS
          </span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 space-y-1 mt-2">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-primary/8 text-primary'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-text'
                }`
              }
            >
              <item.icon className="w-[18px] h-[18px]" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* User section */}
        <div className="px-3 py-4 border-t border-slate-100">
          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150 ${
                isActive
                  ? 'bg-primary/8 text-primary'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-text'
              }`
            }
          >
            <div className="w-7 h-7 bg-primary/10 rounded-full flex items-center justify-center">
              <User className="w-3.5 h-3.5 text-primary" />
            </div>
            <span className="font-medium truncate">{user.name}</span>
          </NavLink>

          {/* Theme Toggle */}
          <ThemeToggle />

          <button
            onClick={onLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all duration-150 w-full mt-1"
          >
            <LogOut className="w-[18px] h-[18px]" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile bottom nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-surface border-t border-slate-100 z-50 px-2 pb-[env(safe-area-inset-bottom)]">
        <div className="flex items-center justify-around py-2">
          {navItems.slice(0, 5).map((item) => {
            const isActive =
              item.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.to);

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className="flex flex-col items-center gap-0.5 py-1 px-3"
              >
                <item.icon
                  className={`w-5 h-5 transition-colors ${
                    isActive ? 'text-primary' : 'text-slate-400'
                  }`}
                />
                <span
                  className={`text-[10px] font-medium transition-colors ${
                    isActive ? 'text-primary' : 'text-slate-400'
                  }`}
                >
                  {item.label}
                </span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </>
  );
}
