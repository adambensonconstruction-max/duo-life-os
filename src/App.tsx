import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from './hooks/useAuth';
import { useTheme } from './utils/theme';
import { seedAchievements } from './db/database';
import Sidebar from './components/layout/Sidebar';
import Login from './pages/Login';
import Register from './pages/Register';
import Today from './pages/Today';
import Tasks from './pages/Tasks';
import Habits from './pages/Habits';
import Finance from './pages/Finance';
import Goals from './pages/Goals';
import Achievements from './pages/Achievements';
import Insights from './pages/Insights';
import Profile from './pages/Profile';

// Animated routes wrapper
function AnimatedRoutes({ user, onLogout }: { user: any; onLogout: () => void }) {
  const location = useLocation();
  
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route 
          path="/" 
          element={
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Today user={user} />
            </motion.div>
          } 
        />
        <Route 
          path="/tasks" 
          element={
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Tasks user={user} />
            </motion.div>
          } 
        />
        <Route 
          path="/habits" 
          element={
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Habits user={user} />
            </motion.div>
          } 
        />
        <Route 
          path="/finance" 
          element={
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Finance user={user} />
            </motion.div>
          } 
        />
        <Route 
          path="/goals" 
          element={
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Goals user={user} />
            </motion.div>
          } 
        />
        <Route 
          path="/achievements" 
          element={
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Achievements user={user} />
            </motion.div>
          } 
        />
        <Route 
          path="/insights" 
          element={
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Insights user={user} />
            </motion.div>
          } 
        />
        <Route 
          path="/profile" 
          element={
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Profile user={user} onLogout={onLogout} />
            </motion.div>
          } 
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  const { user, loading, error, login, register, logout, clearError } = useAuth();
  const { resolvedTheme } = useTheme();

  // Seed achievements on first load
  useEffect(() => {
    seedAchievements();
  }, []);

  // Apply theme class
  useEffect(() => {
    if (resolvedTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [resolvedTheme]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <motion.div 
          className="flex flex-col items-center gap-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <motion.div 
            className="w-10 h-10 border-3 border-primary/20 border-t-primary rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
          <p className="text-sm text-slate-400">Loading...</p>
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return (
      <BrowserRouter>
        <AnimatePresence mode="wait">
          <Routes>
            <Route
              path="/login"
              element={
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <Login
                    onLogin={login}
                    error={error}
                    loading={loading}
                    onClearError={clearError}
                  />
                </motion.div>
              }
            />
            <Route
              path="/register"
              element={
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <Register
                    onRegister={register}
                    error={error}
                    loading={loading}
                    onClearError={clearError}
                  />
                </motion.div>
              }
            />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </AnimatePresence>
      </BrowserRouter>
    );
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-background flex">
        <Sidebar user={user} onLogout={logout} />
        <main className="flex-1 pb-20 lg:pb-0">
          <AnimatedRoutes user={user} onLogout={logout} />
        </main>
      </div>
    </BrowserRouter>
  );
}
