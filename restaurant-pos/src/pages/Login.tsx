import { useState, useEffect, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn, UserPlus, KeyRound, Loader2, ArrowLeft } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';
import { useApiHealth } from '@/hooks/useApiHealth';
import {
  validateLoginForm,
  validateSignupForm,
  validateResetPinForm,
} from '@/utils/validators';
import { RESTAURANT } from '@/data/restaurant';
import { APP_SYSTEM_NAME } from '@/utils/constants';
import { HERO_IMAGE } from '@/utils/foodImages';

type AuthMode = 'login' | 'signup' | 'forgot';
type StaffRole = 'admin' | 'manager' | 'cashier';

export function Login() {
  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [role, setRole] = useState<StaffRole>('cashier');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [successMessage, setSuccessMessage] = useState('');

  const apiStatus = useApiHealth();
  const { login, signup, resetPin, isLoading, error, clearError } = useAuthStore();
  const navigate = useNavigate();

  const apiReady = apiStatus === 'ready';
  const isSignup = mode === 'signup';
  const isForgot = mode === 'forgot';

  useEffect(() => {
    clearError();
  }, [clearError]);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setErrors({});
    clearError();
    setSuccessMessage('');
    setPassword('');
    setConfirmPin('');
    setShowPassword(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    clearError();
    setSuccessMessage('');
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPin = password.trim();

    if (isForgot) {
      const validation = validateResetPinForm(trimmedEmail, trimmedPin, confirmPin.trim());
      setErrors(validation.errors);
      if (!validation.valid) return;

      const message = await resetPin(trimmedEmail, trimmedPin);
      if (message) {
        setSuccessMessage(message);
        setPassword('');
        setConfirmPin('');
        setMode('login');
      }
      return;
    }

    if (isSignup) {
      const validation = validateSignupForm(name, trimmedEmail, trimmedPin, confirmPin.trim());
      setErrors(validation.errors);
      if (!validation.valid) return;

      const success = await signup({
        name: name.trim(),
        email: trimmedEmail,
        pin: trimmedPin,
        phone: phone.trim() || undefined,
        role,
      });
      if (success) navigate('/dashboard');
      return;
    }

    const validation = validateLoginForm(trimmedEmail, trimmedPin);
    setErrors(validation.errors);
    if (!validation.valid) return;

    const success = await login(trimmedEmail, trimmedPin);
    if (success) navigate('/dashboard');
  };

  const title = isForgot ? 'Reset PIN' : isSignup ? 'Create Account' : 'Welcome Back';
  const subtitle = isForgot
    ? 'Enter your email and choose a new 4-digit PIN'
    : isSignup
      ? 'Register with your name, email, and a 4-digit PIN'
      : 'Sign in with your staff email and PIN';

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:block flex-1 relative overflow-hidden">
        <img
          src={HERO_IMAGE}
          alt="Restaurant interior"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 hero-overlay" />
        <div className="relative z-10 flex flex-col justify-between h-full p-12 xl:p-16 text-white">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-white/80 hover:text-white transition-colors w-fit"
          >
            <ArrowLeft size={16} />
            Back to website
          </Link>

          <div>
            <p className="text-primary-300 text-sm uppercase tracking-[0.25em] mb-4">{APP_SYSTEM_NAME}</p>
            <h1 className="font-display text-5xl xl:text-6xl font-bold leading-tight mb-5">
              {RESTAURANT.name}
            </h1>
            <p className="text-white/80 text-lg max-w-md leading-relaxed">
              AI-powered platform for intelligent decisions — admin **AI Features** (forecast,
              recommendations, sentiment, waste), orders, inventory, and role-based dashboards.
            </p>
          </div>

          <p className="text-white/50 text-sm">© {new Date().getFullYear()} {RESTAURANT.name}</p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 login-pattern">
        <div className="w-full max-w-md animate-slide-up">
          <Link
            to="/"
            className="lg:hidden inline-flex items-center gap-2 text-sm text-secondary-500 hover:text-primary-600 mb-6 transition-colors"
          >
            <ArrowLeft size={16} />
            Back to website
          </Link>

          <div className="bg-white rounded-3xl shadow-xl shadow-secondary-900/5 border border-secondary-200/80 p-8 sm:p-10">
            <div className="mb-6">
              <p className="text-primary-600 text-xs uppercase tracking-[0.2em] font-semibold mb-2">
                {APP_SYSTEM_NAME}
              </p>
              <h2 className="font-display text-3xl font-bold text-secondary-900 mb-1">{title}</h2>
              <p className="text-sm text-secondary-500 mb-4">{subtitle}</p>

              {!isForgot && (
                <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-secondary-100">
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className={`py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                      !isSignup
                        ? 'bg-white text-secondary-900 shadow-sm'
                        : 'text-secondary-500 hover:text-secondary-700'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className={`py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                      isSignup
                        ? 'bg-white text-secondary-900 shadow-sm'
                        : 'text-secondary-500 hover:text-secondary-700'
                    }`}
                  >
                    Sign Up
                  </button>
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {!apiReady && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-800 flex items-start gap-2">
                  <Loader2 size={16} className="animate-spin shrink-0 mt-0.5" />
                  <span>
                    {apiStatus === 'checking'
                      ? 'Connecting to server...'
                      : 'Server is starting. Please wait a moment...'}
                  </span>
                </div>
              )}

              {successMessage && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-700 animate-fade-in">
                  {successMessage}
                </div>
              )}

              {error && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 animate-fade-in">
                  {error}
                </div>
              )}

              {isSignup && (
                <Input
                  label="Full Name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    clearError();
                    setErrors((prev) => ({ ...prev, name: '' }));
                  }}
                  placeholder="Enter your name"
                  error={errors.name}
                  autoComplete="name"
                />
              )}

              <Input
                label="Email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearError();
                  setSuccessMessage('');
                  setErrors((prev) => ({ ...prev, email: '' }));
                }}
                placeholder="Enter your email"
                error={errors.email}
                autoComplete="email"
              />

              {isSignup && (
                <>
                  <Input
                    label="Phone (optional)"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 0300-1234567"
                    autoComplete="tel"
                  />

                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1.5">
                      Role
                    </label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as StaffRole)}
                      className="w-full rounded-xl border border-secondary-200 bg-white px-3.5 py-2.5 text-sm text-secondary-900 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
                    >
                      <option value="admin">Admin</option>
                      <option value="manager">Manager</option>
                      <option value="cashier">Cashier</option>
                    </select>
                  </div>
                </>
              )}

              <div className="relative">
                <Input
                  label={isForgot ? 'New PIN (4 digits)' : 'PIN (4 digits)'}
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 4);
                    setPassword(value);
                    clearError();
                    setSuccessMessage('');
                    setErrors((prev) => ({ ...prev, password: '' }));
                  }}
                  placeholder="••••"
                  error={errors.password}
                  autoComplete={isSignup || isForgot ? 'new-password' : 'current-password'}
                  inputMode="numeric"
                  maxLength={4}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-[38px] text-secondary-400 hover:text-primary-600 transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {(isSignup || isForgot) && (
                <Input
                  label="Confirm PIN"
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPin}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 4);
                    setConfirmPin(value);
                    clearError();
                    setErrors((prev) => ({ ...prev, confirmPassword: '' }));
                  }}
                  placeholder="••••"
                  error={errors.confirmPassword}
                  autoComplete="new-password"
                  inputMode="numeric"
                  maxLength={4}
                />
              )}

              {!isSignup && !isForgot && (
                <div className="flex justify-end -mt-1">
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className="text-sm font-semibold text-primary-600 hover:text-primary-700"
                  >
                    Forgot PIN?
                  </button>
                </div>
              )}

              <Button
                type="submit"
                size="lg"
                className="w-full !rounded-xl !py-3.5 shadow-md shadow-primary-600/25"
                isLoading={isLoading}
                disabled={!apiReady}
                icon={
                  isForgot ? (
                    <KeyRound size={18} />
                  ) : isSignup ? (
                    <UserPlus size={18} />
                  ) : (
                    <LogIn size={18} />
                  )
                }
              >
                {isForgot ? 'Reset PIN' : isSignup ? 'Create Account' : 'Sign In to Dashboard'}
              </Button>
            </form>

            <p className="mt-5 text-center text-sm text-secondary-500">
              {isForgot ? (
                <>
                  Remember your PIN?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="font-semibold text-primary-600 hover:text-primary-700"
                  >
                    Sign in
                  </button>
                </>
              ) : isSignup ? (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="font-semibold text-primary-600 hover:text-primary-700"
                  >
                    Sign in
                  </button>
                </>
              ) : (
                <>
                  Don&apos;t have an account?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className="font-semibold text-primary-600 hover:text-primary-700"
                  >
                    Sign up
                  </button>
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
