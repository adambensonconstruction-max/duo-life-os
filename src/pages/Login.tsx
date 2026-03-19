import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Mail, Lock, Heart } from 'lucide-react';

interface LoginProps {
  onLogin: (email: string, password: string) => Promise<boolean>;
  error: string | null;
  loading: boolean;
  onClearError: () => void;
}

export default function Login({
  onLogin,
  error,
  loading,
  onClearError,
}: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onLogin(email, password);
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left side — Brand */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary via-indigo-600 to-violet-700 p-12 flex-col justify-between relative overflow-hidden">
        {/* Decorative circles */}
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

        <div className="relative z-10">
          <blockquote className="text-white/90 text-xl font-light leading-relaxed max-w-md">
            "Know where you stand.
            <br />
            Move forward together."
          </blockquote>
          <p className="text-indigo-300 text-sm mt-4">
            Manage your life as a team — tasks, goals, habits, and finances in
            one beautiful place.
          </p>
        </div>

        <div className="relative z-10 text-indigo-300 text-xs">
          © {new Date().getFullYear()} DUO LIFE OS
        </div>
      </div>

      {/* Right side — Login Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-10">
            <Heart className="w-7 h-7 text-primary" fill="currentColor" />
            <span className="text-xl font-bold text-text tracking-tight">
              DUO LIFE OS
            </span>
          </div>

          <h1 className="text-2xl font-bold text-text">Welcome back</h1>
          <p className="text-slate-500 text-sm mt-1 mb-8">
            Sign in to continue your journey together.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                onClearError();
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
              }}
              icon={<Lock className="w-4 h-4" />}
              required
              autoComplete="current-password"
            />

            {error && (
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
                {error}
              </div>
            )}

            <Button type="submit" fullWidth loading={loading} size="lg">
              Sign In
            </Button>
          </form>

          <p className="text-sm text-slate-500 text-center mt-8">
            Don't have an account?{' '}
            <Link
              to="/register"
              className="text-primary font-medium hover:text-indigo-700 transition-colors"
            >
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
