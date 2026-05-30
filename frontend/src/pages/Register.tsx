import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { CheckSquare, AlertTriangle } from 'lucide-react';

const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Please enter a valid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Confirm password is required'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

type RegisterSchemaType = z.infer<typeof registerSchema>;

export const Register: React.FC = () => {
  const { register: signup } = useAuth();
  const navigate = useNavigate();
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterSchemaType>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterSchemaType) => {
    setIsSubmitting(true);
    setApiError(null);
    try {
      await signup(data.name, data.email, data.password);
      navigate('/');
    } catch (err: any) {
      setApiError(err.response?.data?.message || 'Something went wrong during registration.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#08070d] px-4">
      {/* Background glowing orb */}
      <div className="absolute top-1/4 left-1/3 h-80 w-80 rounded-full bg-purple-600/10 blur-3xl pulse-glow"></div>

      <div className="glass-panel relative w-full max-w-md rounded-2xl p-8 border border-white/5 shadow-2xl">
        {/* App Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl gradient-bg shadow-[0_0_20px_rgba(139,92,246,0.4)] mb-3">
            <CheckSquare className="h-7 w-7 text-white" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white">Create Account</h2>
          <p className="text-sm text-gray-400 mt-1">Get started with standard RBAC privileges</p>
        </div>

        {/* Global Error Banner */}
        {apiError && (
          <div className="mb-6 flex items-center space-x-2 rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-sm text-red-300">
            <AlertTriangle className="h-5 w-5 shrink-0 text-red-400" />
            <span>{apiError}</span>
          </div>
        )}

        {/* Form Fields */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              {...register('name')}
              className={`glass-input w-full rounded-xl px-4 py-2.5 text-sm placeholder:text-gray-600 ${
                errors.name ? 'border-red-500/40 focus:border-red-500' : ''
              }`}
              placeholder="e.g. John Doe"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              {...register('email')}
              className={`glass-input w-full rounded-xl px-4 py-2.5 text-sm placeholder:text-gray-600 ${
                errors.email ? 'border-red-500/40 focus:border-red-500' : ''
              }`}
              placeholder="e.g. john@example.com"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
              Password
            </label>
            <input
              type="password"
              {...register('password')}
              className={`glass-input w-full rounded-xl px-4 py-2.5 text-sm placeholder:text-gray-600 ${
                errors.password ? 'border-red-500/40 focus:border-red-500' : ''
              }`}
              placeholder="Min. 8 characters"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-red-400">{errors.password.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
              Confirm Password
            </label>
            <input
              type="password"
              {...register('confirmPassword')}
              className={`glass-input w-full rounded-xl px-4 py-2.5 text-sm placeholder:text-gray-600 ${
                errors.confirmPassword ? 'border-red-500/40 focus:border-red-500' : ''
              }`}
              placeholder="Re-enter password"
            />
            {errors.confirmPassword && (
              <p className="mt-1 text-xs text-red-400">{errors.confirmPassword.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl py-3 px-4 text-sm font-semibold text-white gradient-bg shadow-[0_4px_20px_rgba(139,92,246,0.3)] hover:shadow-[0_4px_25px_rgba(139,92,246,0.5)] active:scale-98 transition-all duration-150 flex items-center justify-center space-x-2 disabled:opacity-50 mt-2"
          >
            {isSubmitting ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
            ) : (
              <span>Scaffold Account</span>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-gray-500">
          Already have an account?{' '}
          <Link to="/login" className="text-purple-400 hover:text-purple-300 font-semibold transition-colors">
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
};
