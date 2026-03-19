// ============================================================
// DUO LIFE OS — Confetti Celebration
// ============================================================

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface ConfettiPiece {
  id: number;
  x: number;
  y: number;
  rotation: number;
  color: string;
  size: number;
  shape: 'circle' | 'square';
}

interface ConfettiProps {
  trigger: boolean;
  onComplete?: () => void;
}

const colors = ['#4F46E5', '#F97316', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6', '#06B6D4'];

export function Confetti({ trigger, onComplete }: ConfettiProps) {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([]);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    if (trigger && !isActive) {
      setIsActive(true);
      
      // Generate confetti pieces
      const newPieces: ConfettiPiece[] = Array.from({ length: 50 }, (_, i) => ({
        id: i,
        x: (Math.random() - 0.5) * window.innerWidth * 0.8,
        y: -Math.random() * 200 - 100,
        rotation: Math.random() * 720 - 360,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 6 + Math.random() * 8,
        shape: Math.random() > 0.5 ? 'circle' : 'square',
      }));
      
      setPieces(newPieces);
      
      // Clear after animation
      setTimeout(() => {
        setPieces([]);
        setIsActive(false);
        onComplete?.();
      }, 2000);
    }
  }, [trigger, isActive, onComplete]);

  return (
    <AnimatePresence>
      {pieces.length > 0 && (
        <div className="fixed inset-0 pointer-events-none z-[200] flex items-center justify-center overflow-hidden">
          {pieces.map((piece) => (
            <motion.div
              key={piece.id}
              initial={{
                x: 0,
                y: 0,
                scale: 0,
                rotate: 0,
                opacity: 1,
              }}
              animate={{
                x: piece.x,
                y: [0, piece.y, window.innerHeight + 100],
                scale: [0, 1, 1, 0],
                rotate: piece.rotation,
                opacity: [1, 1, 1, 0],
              }}
              transition={{
                duration: 1.5 + Math.random() * 0.5,
                ease: [0.25, 0.46, 0.45, 0.94],
                y: {
                  duration: 2,
                  ease: 'easeIn',
                },
              }}
              style={{
                position: 'absolute',
                width: piece.size,
                height: piece.size,
                backgroundColor: piece.color,
                borderRadius: piece.shape === 'circle' ? '50%' : '2px',
              }}
            />
          ))}
        </div>
      )}
    </AnimatePresence>
  );
}

// ── Achievement Unlock Celebration ──────────────────────────

interface AchievementUnlockProps {
  achievement: {
    name: string;
    description: string;
    icon: string;
    level: string;
  } | null;
  onClose: () => void;
}

export function AchievementUnlock({ achievement, onClose }: AchievementUnlockProps) {
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (achievement) {
      setShowConfetti(true);
      const timer = setTimeout(() => {
        onClose();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [achievement, onClose]);

  if (!achievement) return null;

  const levelColors: Record<string, string> = {
    bronze: 'from-amber-600 to-amber-400',
    silver: 'from-slate-500 to-slate-300',
    gold: 'from-yellow-500 to-yellow-300',
    platinum: 'from-indigo-500 to-indigo-300',
    diamond: 'from-violet-500 to-fuchsia-400',
  };

  return (
    <>
      <Confetti trigger={showConfetti} onComplete={() => setShowConfetti(false)} />
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[150] flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.5, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.5, opacity: 0, y: 50 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="bg-white dark:bg-slate-800 rounded-2xl p-8 max-w-sm w-full text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
              className={`w-24 h-24 mx-auto mb-6 rounded-2xl bg-gradient-to-br ${levelColors[achievement.level]} flex items-center justify-center text-4xl shadow-lg`}
            >
              {achievement.icon}
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-2">
                Achievement Unlocked!
              </p>
              <h3 className="text-xl font-bold text-text mb-2">{achievement.name}</h3>
              <p className="text-slate-500 text-sm">{achievement.description}</p>
            </motion.div>

            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              onClick={onClose}
              className="mt-6 px-6 py-2 bg-primary text-white rounded-lg font-medium hover:bg-indigo-600 transition-colors"
            >
              Awesome!
            </motion.button>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    </>
  );
}

// ── Streak Milestone Celebration ────────────────────────────

interface StreakMilestoneProps {
  streak: number;
  habitName: string;
  onClose: () => void;
}

export function StreakMilestone({ streak, habitName, onClose }: StreakMilestoneProps) {
  const [showConfetti, setShowConfetti] = useState(true);

  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <>
      <Confetti trigger={showConfetti} onComplete={() => setShowConfetti(false)} />
      <motion.div
        initial={{ opacity: 0, y: -50, scale: 0.8 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -50, scale: 0.8 }}
        className="fixed top-20 left-1/2 -translate-x-1/2 z-[150] bg-gradient-to-r from-secondary to-orange-500 text-white px-6 py-4 rounded-xl shadow-xl flex items-center gap-4"
      >
        <div className="text-3xl">🔥</div>
        <div>
          <p className="font-bold text-lg">{streak} Day Streak!</p>
          <p className="text-sm text-white/90">Keep up with {habitName}</p>
        </div>
        <button onClick={onClose} className="ml-4 text-white/70 hover:text-white">✕</button>
      </motion.div>
    </>
  );
}
