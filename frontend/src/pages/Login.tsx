import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { CheckSquare, AlertTriangle } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginSchemaType = z.infer<typeof loginSchema>;

export const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginSchemaType>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginSchemaType) => {
    setIsSubmitting(true);
    setApiError(null);
    try {
      await login(data.email, data.password);
      navigate('/');
    } catch (err: any) {
      setApiError(err.response?.data?.message || 'Invalid email or password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#08070d] px-4">
      {/* Dynamic Background glowing orb */}
      <div className="absolute top-1/4 left-1/4 h-72 w-72 rounded-full bg-purple-600/10 blur-3xl pulse-glow"></div>
      <div className="absolute bottom-1/4 right-1/4 h-72 w-72 rounded-full bg-pink-600/10 blur-3xl pulse-glow"></div>

      <div className="glass-panel relative w-full max-w-md rounded-2xl p-8 border border-white/5 shadow-2xl">
        {/* App Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl gradient-bg shadow-[0_0_20px_rgba(139,92,246,0.4)] mb-3">
            <CheckSquare className="h-7 w-7 text-white" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white">Welcome Back</h2>
          <p className="text-sm text-gray-400 mt-1">Access your high-performance workspace</p>
        </div>

        {/* Global Error Banner */}
        {apiError && (
          <div className="mb-6 flex items-center space-x-2 rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-sm text-red-300">
            <AlertTriangle className="h-5 w-5 shrink-0 text-red-400" />
            <span>{apiError}</span>
          </div>
        )}

        {/* Form Fields */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
              Email Address
            </label>
            <input
              type="email"
              {...register('email')}
              className={`glass-input w-full rounded-xl px-4 py-3 text-sm placeholder:text-gray-600 ${
                errors.email ? 'border-red-500/40 focus:border-red-500 focus:box-shadow-red' : ''
              }`}
              placeholder="e.g. admin@taskflow.com"
            />
            {errors.email && (
              <p className="mt-1.5 text-xs text-red-400">{errors.email.message}</p>
            )}
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400">
                Password
              </label>
            </div>
            <input
              type="password"
              {...register('password')}
              className={`glass-input w-full rounded-xl px-4 py-3 text-sm placeholder:text-gray-600 ${
                errors.password ? 'border-red-500/40 focus:border-red-500' : ''
              }`}
              placeholder="••••••••"
            />
            {errors.password && (
              <p className="mt-1.5 text-xs text-red-400">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl py-3 px-4 text-sm font-semibold text-white gradient-bg shadow-[0_4px_20px_rgba(139,92,246,0.3)] hover:shadow-[0_4px_25px_rgba(139,92,246,0.5)] active:scale-98 transition-all duration-150 flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            {isSubmitting ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>

        <p className="mt-8 text-center text-xs text-gray-500">
          New here?{' '}
          <Link to="/register" className="text-purple-400 hover:text-purple-300 font-semibold transition-colors">
            Scaffold a free account
          </Link>
        </p>
      </div>
    </div>
  );
};
