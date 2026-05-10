import { useEffect, useState, forwardRef } from 'react';
import { useNavigate, useSearchParams, Routes, Route } from 'react-router-dom';
import { useForm, FieldError } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Trophy } from 'lucide-react';
import { api } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { cn } from '@/utils/cn';

const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password required'),
});

const registerSchema = z.object({
  name: z.string().min(2, 'Name too short'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Min 8 characters').regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Need uppercase, lowercase, and a number'),
  confirm: z.string(),
}).refine(d => d.password === d.confirm, { message: 'Passwords do not match', path: ['confirm'] });

const forgotSchema = z.object({ email: z.string().email('Invalid email') });

const resetSchema = z.object({
  password: z.string().min(8).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Need uppercase, lowercase, and a number'),
  confirm: z.string(),
}).refine(d => d.password === d.confirm, { message: 'Passwords do not match', path: ['confirm'] });

type Tab = 'login' | 'register' | 'forgot';

function em(e: FieldError | { message?: string } | undefined): string | undefined {
  return e?.message as string | undefined;
}

const Input = forwardRef<HTMLInputElement, { label: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>>(
  ({ label, error, ...props }, ref) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input
        ref={ref}
        {...props}
        className={cn(
          'w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500',
          error ? 'border-red-400' : 'border-gray-300',
        )}
      />
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  ),
);

function AuthCard({ children, title }: { children: React.ReactNode; title: string }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4 py-12">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
        <div className="flex flex-col items-center mb-6">
          <Trophy className="w-10 h-10 text-blue-700 mb-2" />
          <h1 className="text-2xl font-bold text-gray-900">SportsHub</h1>
          <p className="text-gray-500 text-sm mt-1">{title}</p>
        </div>
        {children}
      </div>
    </div>
  );
}

function LoginForm({ onSwitch }: { onSwitch: (tab: Tab) => void }) {
  const { login, continueAsGuest } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const dashboardPath: Record<string, string> = {
    ADMIN: '/dashboard/admin',
    MAINTAINER: '/dashboard/maintainer',
    STUDENT: '/dashboard/student',
  };

  const onSubmit = handleSubmit(async data => {
    try {
      const user = await login(data.email, data.password);
      toast('Logged in!', 'success');
      navigate(dashboardPath[user.role] ?? '/');
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string } } };
      toast(e.response?.data?.error || 'Login failed', 'error');
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Input label="Email" type="email" placeholder="you@email.com" error={em(errors.email)} {...register('email')} />
      <Input label="Password" type="password" placeholder="••••••••" error={em(errors.password)} {...register('password')} />
      <div className="flex justify-end">
        <button type="button" onClick={() => onSwitch('forgot')} className="text-xs text-blue-600 hover:underline">
          Forgot password?
        </button>
      </div>
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-blue-700 text-white py-2.5 rounded-lg font-medium hover:bg-blue-800 transition-colors disabled:opacity-50"
      >
        {isSubmitting ? 'Logging in...' : 'Login'}
      </button>
      <button
        type="button"
        onClick={() => { continueAsGuest(); navigate('/'); }}
        className="w-full border border-gray-300 text-gray-600 py-2.5 rounded-lg font-medium hover:bg-gray-50 transition-colors text-sm"
      >
        Continue as Guest
      </button>
      <p className="text-center text-sm text-gray-500">
        No account?{' '}
        <button type="button" onClick={() => onSwitch('register')} className="text-blue-600 hover:underline font-medium">
          Register
        </button>
      </p>
    </form>
  );
}

function RegisterForm({ onSwitch }: { onSwitch: (tab: Tab) => void }) {
  const { toast } = useToast();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = handleSubmit(async data => {
    try {
      await api.post('/auth/register', { name: data.name, email: data.email, password: data.password });
      toast('Registered! Check your email to verify your account.', 'success');
      onSwitch('login');
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string } } };
      toast(e.response?.data?.error || 'Registration failed', 'error');
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Input label="Full Name" type="text" placeholder="Rahul Sharma" error={em(errors.name)} {...register('name')} />
      <Input label="Email" type="email" placeholder="you@email.com" error={em(errors.email)} {...register('email')} />
      <Input label="Password" type="password" placeholder="Min 8 chars, upper+lower+number" error={em(errors.password)} {...register('password')} />
      <Input label="Confirm Password" type="password" placeholder="Re-enter password" error={em(errors.confirm)} {...register('confirm')} />
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-blue-700 text-white py-2.5 rounded-lg font-medium hover:bg-blue-800 transition-colors disabled:opacity-50"
      >
        {isSubmitting ? 'Registering...' : 'Create Account'}
      </button>
      <p className="text-center text-sm text-gray-500">
        Have an account?{' '}
        <button type="button" onClick={() => onSwitch('login')} className="text-blue-600 hover:underline font-medium">
          Login
        </button>
      </p>
    </form>
  );
}

function ForgotPasswordForm({ onSwitch }: { onSwitch: (tab: Tab) => void }) {
  const { toast } = useToast();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(forgotSchema),
  });

  const onSubmit = handleSubmit(async data => {
    try {
      await api.post('/auth/forgot-password', data);
      toast('If that email exists, a reset link has been sent.', 'info');
      onSwitch('login');
    } catch {
      toast('Something went wrong. Try again.', 'error');
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <p className="text-sm text-gray-500">Enter your email and we'll send a reset link valid for 1 hour.</p>
      <Input label="Email" type="email" placeholder="you@email.com" error={em(errors.email)} {...register('email')} />
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-blue-700 text-white py-2.5 rounded-lg font-medium hover:bg-blue-800 transition-colors disabled:opacity-50"
      >
        {isSubmitting ? 'Sending...' : 'Send Reset Link'}
      </button>
      <p className="text-center text-sm text-gray-500">
        <button type="button" onClick={() => onSwitch('login')} className="text-blue-600 hover:underline">
          Back to login
        </button>
      </p>
    </form>
  );
}

function ResetPasswordForm() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const { toast } = useToast();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(resetSchema),
  });

  const onSubmit = handleSubmit(async data => {
    try {
      await api.post('/auth/reset-password', { token, password: data.password });
      toast('Password reset! You can now log in.', 'success');
      navigate('/auth');
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string } } };
      toast(e.response?.data?.error || 'Reset failed. Link may have expired.', 'error');
    }
  });

  return (
    <AuthCard title="Set a new password">
      <form onSubmit={onSubmit} className="space-y-4">
        <Input label="New Password" type="password" placeholder="Min 8 chars" error={em(errors.password)} {...register('password')} />
        <Input label="Confirm Password" type="password" placeholder="Re-enter password" error={em(errors.confirm)} {...register('confirm')} />
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-blue-700 text-white py-2.5 rounded-lg font-medium hover:bg-blue-800 transition-colors disabled:opacity-50"
        >
          {isSubmitting ? 'Resetting...' : 'Reset Password'}
        </button>
      </form>
    </AuthCard>
  );
}

function VerifyEmailPage() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/auth/verify-email/${token}`)
      .then(() => { toast('Email verified! You can now log in.', 'success'); navigate('/auth'); })
      .catch(() => { toast('Invalid or expired verification link.', 'error'); navigate('/auth'); });
  }, [token]);

  return <div className="min-h-screen flex items-center justify-center"><p className="text-gray-500">Verifying...</p></div>;
}

export function AuthPage() {
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState<Tab>((searchParams.get('tab') as Tab) || 'login');

  const titles: Record<Tab, string> = {
    login: 'Welcome back',
    register: 'Create your account',
    forgot: 'Forgot password',
  };

  return (
    <Routes>
      <Route path="reset-password" element={<ResetPasswordForm />} />
      <Route path="verify-email" element={<VerifyEmailPage />} />
      <Route path="*" element={
        <AuthCard title={titles[tab]}>
          {tab === 'login' && <LoginForm onSwitch={setTab} />}
          {tab === 'register' && <RegisterForm onSwitch={setTab} />}
          {tab === 'forgot' && <ForgotPasswordForm onSwitch={setTab} />}
        </AuthCard>
      } />
    </Routes>
  );
}
