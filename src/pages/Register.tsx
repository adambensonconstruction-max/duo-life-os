import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { User, Mail, Lock, Heart, Shield } from 'lucide-react';

interface RegisterProps {
  onRegister: (name: string, email: string, password: string) => Promise<boolean>;
  error: string | null;
  loading: boolean;
  onClearError: () => void;
}

export default function Register({
  onRegister,
  error,
  loading,
  onClearError,
}: RegisterProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (password !== confirmPassword) {
      setLocalError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters');
      return;
    }

    await onRegister(name, email, password);
  };

  const displayError = localError || error;

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left side — Brand */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary via-indigo-600 to-violet-700 p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-white/5 rounded-full" />
        <div className="absolute bottom-[-15%] left-[-10%] w-[400px] h-[400px] bg-white/5 rounded-full" />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <Heart className="w-8 h-8 text-white/90" fill="currentColor" />
            <span className="text-2xl font-bold text-white tracking-tight">
              DUO LIFE OS
            </span>
          </div>
          <p className="text-indigo-200 text-sm mt-1">
            Life management, together.
          </p>
        </div>

        <div className="relative z-10 space-y-6">
          <h2 className="text-white text-2xl font-light leading-relaxed max-w-sm">
            Start building your life, together.
          </h2>

          <div className="space-y-4">
            {[
              { icon: '✅', text: 'Tasks & goals — personal and shared' },
              { icon: '📊', text: 'Smart budgeting for variable income' },
              { icon: '🔥', text: 'Habit tracking with streaks' },
              { icon: '🏆', text: 'Achievement system that motivates' },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-3">
                <span className="text-lg">{item.icon}</span>
                <span className="text-indigo-100 text-sm">{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 text-indigo-300 text-xs">
          © {new Date().getFullYear()} DUO LIFE OS
        </div>
      </div>

      {/* Right side — Register Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-10">
            <Heart className="w-7 h-7 text-primary" fill="currentColor" />
            <span className="text-xl font-bold text-text tracking-tight">
              DUO LIFE OS
            </span>
          </div>

          <h1 className="text-2xl font-bold text-text">Create your account</h1>
          <p className="text-slate-500 text-sm mt-1 mb-8">
            Set up your personal space — invite your partner later.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Full Name"
              type="text"
              placeholder="Adam"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                onClearError();
                setLocalError(null);
              }}
              icon={<User className="w-4 h-4" />}
              required
              autoComplete="name"
            />

            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                onClearError();
                setLocalError(null);
              }}
              icon={<Mail className="w-4 h-4" />}
              required
              autoComplete="email"
            />

            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                onClearError();
                setLocalError(null);
              }}
              icon={<Lock className="w-4 h-4" />}
              required
              autoComplete="new-password"
            />

            <Input
              label="Confirm Password"
              type="password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                onClearError();
                setLocalError(null);
              }}
              icon={<Shield className="w-4 h-4" />}
              required
              autoComplete="new-password"
            />

            {displayError && (
              <div className="bg-red-50 border border-red-100 text-red-600 text-sm px-4 py-3 rounded-lg flex items-center gap-2">
                <svg
                  className="w-4 h-4 flex-shrink-0"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
                {displayError}
              </div>
            )}

            <Button type="submit" fullWidth loading={loading} size="lg">
              Create Account
            </Button>
          </form>

          <p className="text-sm text-slate-500 text-center mt-8">
            Already have an account?{' '}
            <Link
              to="/login"
              className="text-primary font-medium hover:text-indigo-700 transition-colors"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
