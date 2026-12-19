'use client';
import { useState } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { Plus, X, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useFieldArray, useForm } from 'react-hook-form';
import { medicalRecordsApi } from '@/lib/api/medicalRecords';
import { patientsApi } from '@/lib/api/patients';
import { doctorsApi } from '@/lib/api/doctors';
import { MedicalRecord } from '@/types';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { useT } from '@/i18n/useT';
import { getErrorMessage } from '@/lib/getErrorMessage';

export default function RecordsPage() {
  const t = useT();
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);

  const { data, isLoading } = useQuery({ queryKey: ['records'], queryFn: () => medicalRecordsApi.list({ limit: 30 }) });
  const { data: patients } = useQuery({ queryKey: ['patients-lite'], queryFn: () => patientsApi.list({ limit: 100 }) });
  const { data: doctors } = useQuery({ queryKey: ['doctors'], queryFn: () => doctorsApi.list() });

  const { register, control, handleSubmit, reset, formState: { isSubmitting } } = useForm<any>({
    defaultValues: { prescriptions: [] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'prescriptions' });

  const createMutation = useMutation({
    mutationFn: (payload: any) =>
      medicalRecordsApi.create({ ...payload, patientId: Number(payload.patientId), doctorId: Number(payload.doctorId) }),
    onSuccess: () => {
      toast.success(t('save'));
      qc.invalidateQueries({ queryKey: ['records'] });
      setModalOpen(false);
      reset({ prescriptions: [] });
    },
    onError: (err: any) => toast.error(getErrorMessage(err)),
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('recordsList')}</h1>
        <Button onClick={() => setModalOpen(true)} className="flex items-center gap-2">
          <Plus size={16} />
          {t('newRecordBtn')}
        </Button>
      </div>

      <div className="space-y-3">
        {isLoading ? (
          <p className="text-sm text-gray-500">{t('loading')}</p>
        ) : !data?.items.length ? (
          <p className="text-sm text-gray-500 card">{t('noRecords')}</p>
        ) : (
          data.items.map((r: MedicalRecord) => (
            <div key={r.id} className="card">
              <div className="flex justify-between text-sm mb-2">
                <span className="font-medium">{r.patient?.firstName} {r.patient?.lastName}</span>
                <span className="text-gray-400">{r.visitDate}</span>
              </div>
              <p className="text-sm"><b>{t('diagnosis')}:</b> {r.diagnosis}</p>
              {r.treatment && <p className="text-sm text-gray-600"><b>{t('treatment')}:</b> {r.treatment}</p>}
              {r.prescriptions?.length > 0 && (
                <ul className="text-xs text-gray-500 mt-2 list-disc ms-4">
                  {r.prescriptions.map((p, i) => (
                    <li key={i}>{p.medicineName} — {p.dosage} — {p.frequency}</li>
                  ))}
                </ul>
              )}
            </div>
          ))
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-2xl p-6 space-y-4 my-8">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-lg">{t('newRecordBtn')}</h2>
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
              <Input label={t('visitDate')} type="date" {...register('visitDate', { required: true })} />
              <Input label={t('followUpDate')} type="date" {...register('followUpDate')} />
              <div className="col-span-2">
                <Input label={t('chiefComplaint')} {...register('chiefComplaint')} />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('diagnosis')}</label>
                <textarea className="input-field" rows={2} {...register('diagnosis', { required: true })} />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('treatment')}</label>
                <textarea className="input-field" rows={2} {...register('treatment')} />
              </div>

              <div className="col-span-2 border-t pt-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-sm">{t('prescriptions')}</span>
                  <button
                    type="button"
                    className="text-primary-600 text-xs flex items-center gap-1"
                    onClick={() => append({ medicineName: '', dosage: '', frequency: '', duration: '' })}
                  >
                    <Plus size={14} /> {t('prescriptions')}
                  </button>
                </div>
                {fields.map((field, idx) => (
                  <div key={field.id} className="grid grid-cols-4 gap-2 mb-2 items-end">
                    <input className="input-field" placeholder={t('medicineName')} {...register(`prescriptions.${idx}.medicineName`)} />
                    <input className="input-field" placeholder={t('dosage')} {...register(`prescriptions.${idx}.dosage`)} />
                    <input className="input-field" placeholder={t('frequency')} {...register(`prescriptions.${idx}.frequency`)} />
                    <div className="flex gap-1">
                      <input className="input-field" placeholder={t('duration')} {...register(`prescriptions.${idx}.duration`)} />
                      <button type="button" onClick={() => remove(idx)}><Trash2 size={16} className="text-red-500" /></button>
                    </div>
                  </div>
                ))}
              </div>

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
