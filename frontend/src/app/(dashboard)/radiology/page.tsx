'use client';
import { useState } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { radiologyApi } from '@/lib/api/radiology';
import { patientsApi } from '@/lib/api/patients';
import { doctorsApi } from '@/lib/api/doctors';
import { RadiologyScan, ScanStatus } from '@/types';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { useT } from '@/i18n/useT';
import { getErrorMessage } from '@/lib/getErrorMessage';

export default function RadiologyPage() {
  const t = useT();
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);

  const { data, isLoading } = useQuery({ queryKey: ['radiology'], queryFn: () => radiologyApi.list({ limit: 30 }) });
  const { data: patients } = useQuery({ queryKey: ['patients-lite'], queryFn: () => patientsApi.list({ limit: 100 }) });
  const { data: doctors } = useQuery({ queryKey: ['doctors'], queryFn: () => doctorsApi.list() });

  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm<any>();

  const createMutation = useMutation({
    mutationFn: (payload: any) =>
      radiologyApi.create({ ...payload, patientId: Number(payload.patientId), doctorId: Number(payload.doctorId) }),
    onSuccess: () => {
      toast.success(t('save'));
      qc.invalidateQueries({ queryKey: ['radiology'] });
      setModalOpen(false);
      reset();
    },
    onError: (err: any) => toast.error(getErrorMessage(err)),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...rest }: any) => radiologyApi.update(id, rest),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['radiology'] }),
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('radiologyList')}</h1>
        <Button onClick={() => setModalOpen(true)} className="flex items-center gap-2">
          <Plus size={16} />
          {t('newScanBtn')}
        </Button>
      </div>

      <div className="card overflow-x-auto">
        {isLoading ? (
          <p className="text-sm text-gray-500">{t('loading')}</p>
        ) : !data?.items.length ? (
          <p className="text-sm text-gray-500">{t('noScans')}</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-start text-gray-500 border-b border-gray-100 dark:border-gray-700">
                <th className="py-2 pe-4">{t('patients')}</th>
                <th className="py-2 pe-4">{t('scanType')}</th>
                <th className="py-2 pe-4">{t('scanDate')}</th>
                <th className="py-2 pe-4">{t('status')}</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((s: RadiologyScan) => (
                <tr key={s.id} className="border-b border-gray-50 dark:border-gray-700/50">
                  <td className="py-2 pe-4">{s.patient?.firstName} {s.patient?.lastName}</td>
                  <td className="py-2 pe-4">{s.scanType}</td>
                  <td className="py-2 pe-4">{s.scanDate}</td>
                  <td className="py-2 pe-4">
                    <select
                      className="input-field text-xs py-1"
                      value={s.status}
                      onChange={(e) => updateMutation.mutate({ id: s.id, status: e.target.value as ScanStatus })}
                    >
                      {(['ordered', 'scheduled', 'completed', 'cancelled'] as ScanStatus[]).map((st) => (
                        <option key={st} value={st}>{t(st)}</option>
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
              <h2 className="font-bold text-lg">{t('newScanBtn')}</h2>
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
              <Input label={t('scanType')} {...register('scanType', { required: true })} />
              <Input label={t('scanDate')} type="date" {...register('scanDate', { required: true })} />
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
