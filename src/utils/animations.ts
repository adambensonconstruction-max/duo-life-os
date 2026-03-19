// ============================================================
// DUO LIFE OS — Animation & Micro-interactions
// ============================================================

import { type Variants } from 'framer-motion';

// ── Page Transitions ────────────────────────────────────────

export const pageTransition: Variants = {
  initial: { opacity: 0, y: 20 },
  animate: { 
    opacity: 1, 
    y: 0,
    transition: {
      duration: 0.4,
      ease: [0.25, 0.46, 0.45, 0.94],
    }
  },
  exit: { 
    opacity: 0, 
    y: -20,
    transition: { duration: 0.2 }
  },
};

// ── Stagger Children ────────────────────────────────────────

export const staggerContainer: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.1,
    },
  },
};

export const staggerItem: Variants = {
  initial: { opacity: 0, y: 20, scale: 0.95 },
  animate: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: {
      duration: 0.35,
      ease: [0.25, 0.46, 0.45, 0.94],
    }
  },
};

// ── Card Hover ──────────────────────────────────────────────

export const cardHover = {
  rest: { scale: 1 },
  hover: { 
    scale: 1.02,
    transition: {
      duration: 0.2,
      ease: 'easeOut',
    }
  },
  tap: { scale: 0.98 },
};

// ── Button Press ────────────────────────────────────────────

export const buttonPress = {
  rest: { scale: 1 },
  hover: { scale: 1.02 },
  tap: { scale: 0.95 },
};

// ── Check Animation ─────────────────────────────────────────

export const checkAnimation: Variants = {
  initial: { scale: 0, rotate: -45 },
  animate: { 
    scale: 1, 
    rotate: 0,
    transition: {
      type: 'spring',
      stiffness: 500,
      damping: 30,
    }
  },
};

// ── Progress Bar Fill ───────────────────────────────────────

export const progressFill: Variants = {
  initial: { width: 0 },
  animate: (value: number) => ({
    width: `${value}%`,
    transition: {
      duration: 1,
      ease: [0.25, 0.46, 0.45, 0.94],
    }
  }),
};

// ── Number Counter ──────────────────────────────────────────

export const numberCounter = {
  initial: { opacity: 0, y: 10 },
  animate: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.3 }
  },
};

// ── Modal/Dialog ────────────────────────────────────────────

export const modalOverlay: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

export const modalContent: Variants = {
  initial: { opacity: 0, scale: 0.9, y: 20 },
  animate: { 
    opacity: 1, 
    scale: 1, 
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 25,
    }
  },
  exit: { 
    opacity: 0, 
    scale: 0.9, 
    y: 20,
    transition: { duration: 0.2 }
  },
};

// ── Toast Notification ──────────────────────────────────────

export const toastAnimation: Variants = {
  initial: { opacity: 0, x: 100, scale: 0.8 },
  animate: { 
    opacity: 1, 
    x: 0, 
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 400,
      damping: 25,
    }
  },
  exit: { 
    opacity: 0, 
    x: 100,
    transition: { duration: 0.2 }
  },
};

// ── Floating Action Button ──────────────────────────────────

export const fabAnimation: Variants = {
  initial: { scale: 0, rotate: -180 },
  animate: { 
    scale: 1, 
    rotate: 0,
    transition: {
      type: 'spring',
      stiffness: 260,
      damping: 20,
    }
  },
  exit: { 
    scale: 0, 
    rotate: 180,
    transition: { duration: 0.2 }
  },
};

// ── Confetti/celebration burst ──────────────────────────────

export const celebrationBurst = {
  initial: { scale: 0, opacity: 0 },
  animate: {
    scale: [0, 1.2, 1],
    opacity: [0, 1, 0],
    transition: {
      duration: 0.6,
      ease: 'easeOut',
    }
  },
};

// ── Skeleton Loading ────────────────────────────────────────

export const skeletonPulse = {
  animate: {
    opacity: [0.4, 0.8, 0.4],
    transition: {
      duration: 1.5,
      repeat: Infinity,
      ease: 'easeInOut',
    }
  },
};

// ── Sidebar Item ────────────────────────────────────────────

export const sidebarItem: Variants = {
  initial: { x: -20, opacity: 0 },
  animate: { 
    x: 0, 
    opacity: 1,
    transition: { duration: 0.3 }
  },
  hover: {
    x: 4,
    transition: { duration: 0.2 }
  },
};

// ── Habit Complete Pop ─────────────────────────────────────

export const habitComplete: Variants = {
  initial: { scale: 1 },
  animate: {
    scale: [1, 1.2, 1],
    transition: {
      duration: 0.3,
      ease: 'easeOut',
    }
  },
};

// ── Achievement Unlock ─────────────────────────────────────

export const achievementUnlock: Variants = {
  initial: { 
    scale: 0, 
    opacity: 0,
    rotate: -10,
  },
  animate: {
    scale: 1,
    opacity: 1,
    rotate: 0,
    transition: {
      type: 'spring',
      stiffness: 200,
      damping: 15,
      delay: 0.1,
    }
  },
};
