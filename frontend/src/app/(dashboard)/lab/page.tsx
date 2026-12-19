'use client';
import { useState } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { labTestsApi } from '@/lib/api/labTests';
import { patientsApi } from '@/lib/api/patients';
import { doctorsApi } from '@/lib/api/doctors';
import { LabTest, LabStatus } from '@/types';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { useT } from '@/i18n/useT';
import { getErrorMessage } from '@/lib/getErrorMessage';

export default function LabPage() {
  const t = useT();
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);

  const { data, isLoading } = useQuery({ queryKey: ['lab-tests'], queryFn: () => labTestsApi.list({ limit: 30 }) });
  const { data: patients } = useQuery({ queryKey: ['patients-lite'], queryFn: () => patientsApi.list({ limit: 100 }) });
  const { data: doctors } = useQuery({ queryKey: ['doctors'], queryFn: () => doctorsApi.list() });

  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm<any>();

  const createMutation = useMutation({
    mutationFn: (payload: any) =>
      labTestsApi.create({ ...payload, patientId: Number(payload.patientId), doctorId: Number(payload.doctorId) }),
    onSuccess: () => {
      toast.success(t('save'));
      qc.invalidateQueries({ queryKey: ['lab-tests'] });
      setModalOpen(false);
      reset();
    },
    onError: (err: any) => toast.error(getErrorMessage(err)),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...rest }: any) => labTestsApi.update(id, rest),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['lab-tests'] }),
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('labTestsList')}</h1>
        <Button onClick={() => setModalOpen(true)} className="flex items-center gap-2">
          <Plus size={16} />
          {t('newLabTestBtn')}
        </Button>
      </div>

      <div className="card overflow-x-auto">
        {isLoading ? (
          <p className="text-sm text-gray-500">{t('loading')}</p>
        ) : !data?.items.length ? (
          <p className="text-sm text-gray-500">{t('noLabTests')}</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-start text-gray-500 border-b border-gray-100 dark:border-gray-700">
                <th className="py-2 pe-4">{t('patients')}</th>
                <th className="py-2 pe-4">{t('testType')}</th>
                <th className="py-2 pe-4">{t('testDate')}</th>
                <th className="py-2 pe-4">{t('result')}</th>
                <th className="py-2 pe-4">{t('status')}</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((lt: LabTest) => (
                <tr key={lt.id} className="border-b border-gray-50 dark:border-gray-700/50">
                  <td className="py-2 pe-4">{lt.patient?.firstName} {lt.patient?.lastName}</td>
                  <td className="py-2 pe-4">{lt.testType}</td>
                  <td className="py-2 pe-4">{lt.testDate}</td>
                  <td className="py-2 pe-4">
                    <input
                      className="input-field text-xs py-1"
                      defaultValue={lt.result ?? ''}
                      onBlur={(e) => e.target.value !== (lt.result ?? '') && updateMutation.mutate({ id: lt.id, result: e.target.value })}
                    />
                  </td>
                  <td className="py-2 pe-4">
                    <select
                      className="input-field text-xs py-1"
                      value={lt.status}
                      onChange={(e) => updateMutation.mutate({ id: lt.id, status: e.target.value as LabStatus })}
                    >
                      {(['ordered', 'collected', 'processing', 'completed', 'cancelled'] as LabStatus[]).map((s) => (
                        <option key={s} value={s}>{t(s)}</option>
                      ))}
                    </select>
                  </td>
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
              <h2 className="font-bold text-lg">{t('newLabTestBtn')}</h2>
              <button onClick={() => setModalOpen(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit((data) => createMutation.mutate(data))} className="grid grid-cols-2 gap-3">
              <select className="input-field col-span-2" {...register('patientId', { required: true })}>
                <option value="">{t('patients')}</option>
                {patients?.items.map((p) => <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}
              </select>
              <select className="input-field col-span-2" {...register('doctorId', { required: true })}>
                <option value="">{t('doctors')}</option>
                {doctors?.map((d) => <option key={d.id} value={d.id}>{d.user?.fullName}</option>)}
              </select>
              <Input label={t('testType')} {...register('testType', { required: true })} />
              <Input label={t('testDate')} type="date" {...register('testDate', { required: true })} />
              <Input label={t('normalRange')} {...register('normalRange')} />
              <Input label={t('unit')} {...register('unit')} />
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
