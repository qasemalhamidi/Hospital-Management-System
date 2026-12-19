'use client';
import { useState } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { Plus, Search, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { patientsApi } from '@/lib/api/patients';
import { Patient } from '@/types';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { useT } from '@/i18n/useT';
import { getErrorMessage } from '@/lib/getErrorMessage';

const GENDER_COLORS: Record<string, string> = {
  male: 'bg-blue-100 text-blue-700',
  female: 'bg-pink-100 text-pink-700',
  other: 'bg-gray-100 text-gray-600',
};

export default function PatientsPage() {
  const t = useT();
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['patients', search],
    queryFn: () => patientsApi.list({ search, page: 1, limit: 20 }),
  });

  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm<Partial<Patient>>();

  const createMutation = useMutation({
    mutationFn: (payload: Partial<Patient>) => patientsApi.create(payload),
    onSuccess: () => {
      toast.success(t('save'));
      qc.invalidateQueries({ queryKey: ['patients'] });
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
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('registeredPatients')}</h1>
        <Button onClick={() => setModalOpen(true)} className="flex items-center gap-2">
          <Plus size={16} />
          {t('newPatientBtn')}
        </Button>
      </div>

      <div className="card mb-4">
        <div className="relative">
          <div className="absolute inset-y-0 start-0 ps-3 flex items-center text-gray-400">
            <Search size={16} />
          </div>
          <input
            className="input-field ps-10"
            placeholder={t('searchPlaceholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
          </div>
        ) : !data?.items.length ? (
          <p className="text-sm text-gray-400 text-center py-16">{t('noPatients')}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800/60 border-b border-gray-100 dark:border-gray-800">
                <tr className="text-start text-xs text-gray-500 uppercase tracking-wider">
                  <th className="px-6 py-3 font-medium">{t('firstName')}</th>
                  <th className="px-6 py-3 font-medium">{t('patientId')}</th>
                  <th className="px-6 py-3 font-medium">{t('ageGender')}</th>
                  <th className="px-6 py-3 font-medium">{t('bloodType')}</th>
                  <th className="px-6 py-3 font-medium">{t('phoneLabel')}</th>
                  <th className="px-6 py-3 font-medium">{t('actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-gray-800/60">
                {data.items.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center text-primary-700 dark:text-primary-300 font-semibold text-sm shrink-0">
                          {p.firstName.charAt(0)}
                        </div>
                        <span className="font-medium text-gray-900 dark:text-white">{p.firstName} {p.lastName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-500 font-mono text-xs">{p.patientNumber}</td>
                    <td className="px-6 py-4">
                      <span className={`badge ${GENDER_COLORS[p.gender]}`}>
                        {p.gender === 'male' ? t('male') : p.gender === 'female' ? t('female') : t('other')}
                      </span>
                    </td>
                    <td className="px-6 py-4">{p.bloodType}</td>
                    <td className="px-6 py-4">{p.phone}</td>
                    <td className="px-6 py-4">
                      <button className="text-primary-600 hover:underline text-xs font-medium">{t('view')}</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-lg">{t('registerPatient')}</h2>
              <button onClick={() => setModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form
              onSubmit={handleSubmit((data) => createMutation.mutate(data))}
              className="grid grid-cols-2 gap-3"
            >
              <Input label={t('firstName')} {...register('firstName', { required: true })} />
              <Input label={t('lastName')} {...register('lastName', { required: true })} />
              <Input label={t('dateOfBirth')} type="date" {...register('dateOfBirth', { required: true })} />
              <select className="input-field" {...register('gender', { required: true })}>
                <option value="male">{t('male')}</option>
                <option value="female">{t('female')}</option>
                <option value="other">{t('other')}</option>
              </select>
              <Input label={t('phoneLabel')} {...register('phone', { required: true })} />
              <Input label={t('emailLabel')} type="email" {...register('email')} />
              <div className="col-span-2">
                <Input label={t('address')} {...register('address')} />
              </div>
              <div className="col-span-2 flex justify-end gap-2 pt-2">
                <Button type="button" onClick={() => setModalOpen(false)} className="bg-gray-200 text-gray-700 hover:bg-gray-300">
                  {t('cancel')}
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {t('save')}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
