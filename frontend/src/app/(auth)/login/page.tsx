'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { authApi } from '@/lib/api/auth';
import { saveTokens } from '@/lib/apiClient';
import { useAuthStore } from '@/store/authStore';
import { getErrorMessage } from '@/lib/getErrorMessage';
import { LoginRequest } from '@/types';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { useT } from '@/i18n/useT';

export default function LoginPage() {
  const router = useRouter();
  const t = useT();
  const { fetchMe } = useAuthStore();
  const [showPwd, setShowPwd] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginRequest>();

  const onSubmit = async (data: LoginRequest) => {
    try {
      const tokens = await authApi.login(data);
      saveTokens(tokens);
      await fetchMe();
      toast.success(t('welcomeBack'));
      router.push('/dashboard');
    } catch (err: any) {
      toast.error(getErrorMessage(err, 'Login failed'));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-600 rounded-2xl mb-4 shadow-lg">
            <span className="text-white text-2xl">🏥</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{t('systemName')}</h1>
          <p className="text-gray-500 text-sm mt-1">{t('welcomeBack')}</p>
        </div>

        <div className="card shadow-md">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input
              label={t('emailLabel')}
              type="email"
              placeholder="doctor@hospital.com"
              icon={<Mail size={16} />}
              error={errors.email?.message}
              {...register('email', {
                required: 'Email is required',
                pattern: { value: /\S+@\S+\.\S+/, message: 'Invalid email' },
              })}
            />

            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">{t('passwordLabel')}</label>
              <div className="relative">
                <div className="absolute inset-y-0 start-0 ps-3 flex items-center pointer-events-none text-gray-400">
                  <Lock size={16} />
                </div>
                <input
                  type={showPwd ? 'text' : 'password'}
                  placeholder="••••••••"
                  className={`input-field ps-10 pe-10 ${errors.password ? 'input-error' : ''}`}
                  {...register('password', { required: 'Password is required' })}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  className="absolute inset-y-0 end-0 pe-3 flex items-center text-gray-400 hover:text-gray-600"
                >
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-500">{errors.password.message}</p>}
            </div>

            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting ? '...' : t('signIn')}
            </Button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            {t('noAccount')}{' '}
            <Link href="/register" className="text-primary-600 font-medium hover:underline">
              {t('registerBtn')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
