'use client';
import { useState } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { appointmentsApi } from '@/lib/api/appointments';
import { patientsApi } from '@/lib/api/patients';
import { doctorsApi } from '@/lib/api/doctors';
import { Appointment, AppointmentStatus } from '@/types';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { useT } from '@/i18n/useT';
import { getErrorMessage } from '@/lib/getErrorMessage';

const STATUS_COLORS: Record<AppointmentStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-blue-100 text-blue-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
  no_show: 'bg-gray-200 text-gray-600',
};

export default function AppointmentsPage() {
  const t = useT();
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['appointments'],
    queryFn: () => appointmentsApi.list({ page: 1, limit: 30 }),
  });
  const { data: patients } = useQuery({ queryKey: ['patients-lite'], queryFn: () => patientsApi.list({ limit: 100 }) });
  const { data: doctors } = useQuery({ queryKey: ['doctors'], queryFn: () => doctorsApi.list() });

  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm<any>();

  const createMutation = useMutation({
    mutationFn: (payload: any) =>
      appointmentsApi.create({ ...payload, patientId: Number(payload.patientId), doctorId: Number(payload.doctorId) }),
    onSuccess: () => {
      toast.success(t('save'));
      qc.invalidateQueries({ queryKey: ['appointments'] });
      setModalOpen(false);
      reset();
    },
    onError: (err: any) => toast.error(getErrorMessage(err)),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: AppointmentStatus }) =>
      appointmentsApi.update(id, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['appointments'] }),
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('appointmentsList')}</h1>
        <Button onClick={() => setModalOpen(true)} className="flex items-center gap-2">
          <Plus size={16} />
          {t('newAppointmentBtn')}
        </Button>
      </div>

      <div className="card overflow-x-auto">
        {isLoading ? (
          <p className="text-sm text-gray-500">{t('loading')}</p>
        ) : !data?.items.length ? (
          <p className="text-sm text-gray-500">{t('noAppointments')}</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-start text-gray-500 border-b border-gray-100 dark:border-gray-700">
                <th className="py-2 pe-4">{t('patients')}</th>
                <th className="py-2 pe-4">{t('doctors')}</th>
                <th className="py-2 pe-4">{t('apptDate')}</th>
                <th className="py-2 pe-4">{t('apptTime')}</th>
                <th className="py-2 pe-4">{t('status')}</th>
                <th className="py-2 pe-4">{t('reason')}</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((a: Appointment) => (
                <tr key={a.id} className="border-b border-gray-50 dark:border-gray-700/50">
                  <td className="py-2 pe-4">{a.patient?.firstName} {a.patient?.lastName}</td>
                  <td className="py-2 pe-4">{a.doctor?.user?.fullName}</td>
                  <td className="py-2 pe-4">{a.apptDate}</td>
                  <td className="py-2 pe-4">{a.apptTime}</td>
                  <td className="py-2 pe-4">
                    <select
                      className={`rounded px-2 py-1 text-xs border-0 ${STATUS_COLORS[a.status]}`}
                      value={a.status}
                      onChange={(e) => statusMutation.mutate({ id: a.id, status: e.target.value as AppointmentStatus })}
                    >
                      {(['pending', 'confirmed', 'completed', 'cancelled', 'no_show'] as AppointmentStatus[]).map((s) => (
                        <option key={s} value={s}>{t(s)}</option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2 pe-4">{a.reason}</td>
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
              <h2 className="font-bold text-lg">{t('newAppointmentBtn')}</h2>
              <button onClick={() => setModalOpen(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit((data) => createMutation.mutate(data))} className="grid grid-cols-2 gap-3">
              <select className="input-field col-span-2" {...register('patientId', { required: true })}>
                <option value="">{t('patients')}</option>
                {patients?.items.map((p) => (
                  <option key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.patientNumber})</option>
                ))}
              </select>
              <select className="input-field col-span-2" {...register('doctorId', { required: true })}>
                <option value="">{t('doctors')}</option>
                {doctors?.map((d) => (
                  <option key={d.id} value={d.id}>{d.user?.fullName} — {d.specialization}</option>
                ))}
              </select>
              <Input label={t('apptDate')} type="date" {...register('apptDate', { required: true })} />
              <Input label={t('apptTime')} type="time" {...register('apptTime', { required: true })} />
              <div className="col-span-2">
                <Input label={t('reason')} {...register('reason')} />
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
