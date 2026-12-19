'use client';
import { useState } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { doctorsApi } from '@/lib/api/doctors';
import { Doctor } from '@/types';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { useT } from '@/i18n/useT';
import { getErrorMessage } from '@/lib/getErrorMessage';

export default function DoctorsPage() {
  const t = useT();
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);

  const { data: doctors, isLoading } = useQuery({
    queryKey: ['doctors'],
    queryFn: () => doctorsApi.list(),
  });

  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm<any>();

  const createMutation = useMutation({
    mutationFn: (payload: any) => doctorsApi.create({ ...payload, userId: Number(payload.userId), consultationFee: Number(payload.consultationFee) || 0 }),
    onSuccess: () => {
      toast.success(t('save'));
      qc.invalidateQueries({ queryKey: ['doctors'] });
      setModalOpen(false);
      reset();
    },
    onError: (err: any) => {
      toast.error(getErrorMessage(err));
    },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('doctorsList')}</h1>
        <Button onClick={() => setModalOpen(true)} className="flex items-center gap-2">
          <Plus size={16} />
          {t('newDoctorBtn')}
        </Button>
      </div>

      <div className="card overflow-x-auto">
        {isLoading ? (
          <p className="text-sm text-gray-500">{t('loading')}</p>
        ) : !doctors?.length ? (
          <p className="text-sm text-gray-500">{t('noDoctors')}</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-start text-gray-500 border-b border-gray-100 dark:border-gray-700">
                <th className="py-2 pe-4">{t('fullNameLabel')}</th>
                <th className="py-2 pe-4">{t('specialization')}</th>
                <th className="py-2 pe-4">{t('department')}</th>
                <th className="py-2 pe-4">{t('workingHours')}</th>
                <th className="py-2 pe-4">{t('consultationFee')}</th>
              </tr>
            </thead>
            <tbody>
              {doctors.map((d: Doctor) => (
                <tr key={d.id} className="border-b border-gray-50 dark:border-gray-700/50">
                  <td className="py-2 pe-4">{d.user?.fullName ?? `#${d.userId}`}</td>
                  <td className="py-2 pe-4">{d.specialization}</td>
                  <td className="py-2 pe-4">{d.department}</td>
                  <td className="py-2 pe-4">{d.workingHours}</td>
                  <td className="py-2 pe-4">{d.consultationFee}</td>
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
              <h2 className="font-bold text-lg">{t('newDoctorBtn')}</h2>
              <button onClick={() => setModalOpen(false)}><X size={18} /></button>
            </div>
            <p className="text-xs text-gray-400">
              User ID must belong to an existing account with the &quot;doctor&quot; role (create it first under {t('usersList')}).
            </p>
            <form onSubmit={handleSubmit((data) => createMutation.mutate(data))} className="grid grid-cols-2 gap-3">
              <Input label="User ID" type="number" {...register('userId', { required: true })} />
              <Input label={t('specialization')} {...register('specialization', { required: true })} />
              <Input label={t('department')} {...register('department', { required: true })} />
              <Input label={t('phoneLabel')} {...register('phone')} />
              <Input label={t('workingHours')} placeholder="Sun-Thu 08:00-16:00" {...register('workingHours')} />
              <Input label={t('consultationFee')} type="number" {...register('consultationFee')} />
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
