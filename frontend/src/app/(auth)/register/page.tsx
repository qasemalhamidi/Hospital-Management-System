'use client';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { authApi } from '@/lib/api/auth';
import { RegisterRequest } from '@/types';
import { getErrorMessage } from '@/lib/getErrorMessage';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { useT, useDir } from '@/i18n/useT';

export default function RegisterPage() {
  const router = useRouter();
  const t = useT();
  const dir = useDir();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterRequest & { confirmPassword: string }>();

  const onSubmit = async (data: RegisterRequest & { confirmPassword: string }) => {
    if (data.password !== data.confirmPassword) {
      toast.error(dir === 'rtl' ? 'كلمتا المرور غير متطابقتين' : 'Passwords do not match');
      return;
    }
    try {
      await authApi.register(data);
      toast.success(t('createAccount'));
      router.push('/login');
    } catch (err: any) {
      toast.error(getErrorMessage(err, 'Registration failed'));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">{t('createAccount')}</h1>
        </div>
        <div className="card shadow-md">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label={t('fullNameLabel')} error={errors.fullName?.message} {...register('fullName', { required: true })} />
            <Input label={t('emailLabel')} type="email" error={errors.email?.message} {...register('email', { required: true })} />
            <Input label={t('phoneLabel')} {...register('phone')} />
            <Input label={t('passwordLabel')} type="password" error={errors.password?.message} {...register('password', { required: true, minLength: 6 })} />
            <Input label={t('confirmPassword')} type="password" {...register('confirmPassword', { required: true })} />
            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting ? '...' : t('registerBtn')}
            </Button>
          </form>
          <p className="text-center text-sm text-gray-500 mt-6">
            {t('haveAccount')}{' '}
            <Link href="/login" className="text-primary-600 font-medium hover:underline">
              {t('signIn')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
