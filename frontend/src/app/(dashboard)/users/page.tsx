'use client';
import { useState } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { usersApi } from '@/lib/api/users';
import { User, UserRole } from '@/types';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { useT } from '@/i18n/useT';
import { getErrorMessage } from '@/lib/getErrorMessage';

const ROLES: UserRole[] = ['admin', 'doctor', 'nurse', 'receptionist', 'lab_technician', 'pharmacist', 'patient'];

export default function UsersPage() {
  const t = useT();
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);

  const { data: users, isLoading } = useQuery({ queryKey: ['users'], queryFn: () => usersApi.list() });
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm<any>();

  const createMutation = useMutation({
    mutationFn: (payload: any) => usersApi.create(payload),
    onSuccess: () => {
      toast.success(t('save'));
      qc.invalidateQueries({ queryKey: ['users'] });
      setModalOpen(false);
      reset();
    },
    onError: (err: any) => toast.error(getErrorMessage(err)),
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('usersList')}</h1>
        <Button onClick={() => setModalOpen(true)} className="flex items-center gap-2">
          <Plus size={16} />
          {t('newUserBtn')}
        </Button>
      </div>

      <div className="card overflow-x-auto">
        {isLoading ? (
          <p className="text-sm text-gray-500">{t('loading')}</p>
        ) : !users?.length ? (
          <p className="text-sm text-gray-500">{t('noUsers')}</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-start text-gray-500 border-b border-gray-100 dark:border-gray-700">
                <th className="py-2 pe-4">{t('fullNameLabel')}</th>
                <th className="py-2 pe-4">{t('emailLabel')}</th>
                <th className="py-2 pe-4">{t('roleLabel')}</th>
                <th className="py-2 pe-4">{t('isActive')}</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u: User) => (
                <tr key={u.id} className="border-b border-gray-50 dark:border-gray-700/50">
                  <td className="py-2 pe-4">{u.fullName}</td>
                  <td className="py-2 pe-4">{u.email}</td>
                  <td className="py-2 pe-4">{t(u.role)}</td>
                  <td className="py-2 pe-4">{u.isActive ? '✅' : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-lg">{t('newUserBtn')}</h2>
              <button onClick={() => setModalOpen(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit((data) => createMutation.mutate(data))} className="grid grid-cols-2 gap-3">
              <Input label={t('fullNameLabel')} {...register('fullName', { required: true })} />
              <Input label={t('emailLabel')} type="email" {...register('email', { required: true })} />
              <Input label={t('phoneLabel')} {...register('phone')} />
              <Input label={t('passwordLabel')} type="password" {...register('password', { required: true, minLength: 6 })} />
              <select className="input-field col-span-2" {...register('role', { required: true })}>
                {ROLES.map((r) => <option key={r} value={r}>{t(r)}</option>)}
              </select>
              <div className="col-span-2 flex justify-end gap-2 pt-2">
                <Button type="button" onClick={() => setModalOpen(false)} className="bg-gray-200 text-gray-700 hover:bg-gray-300">
                  {t('cancel')}
                </Button>
                <Button type="submit" disabled={isSubmitting}>{t('save')}</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
