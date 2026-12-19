'use client';
import { useState } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { Plus, X, Trash2, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';
import { useFieldArray, useForm } from 'react-hook-form';
import { billingApi } from '@/lib/api/billing';
import { patientsApi } from '@/lib/api/patients';
import { Invoice, InvoiceStatus, PaymentMethod } from '@/types';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { useT } from '@/i18n/useT';
import { getErrorMessage } from '@/lib/getErrorMessage';

const STATUS_COLORS: Record<InvoiceStatus, string> = {
  draft: 'bg-gray-200 text-gray-600',
  pending: 'bg-yellow-100 text-yellow-700',
  paid: 'bg-green-100 text-green-700',
  partial: 'bg-blue-100 text-blue-700',
  cancelled: 'bg-red-100 text-red-700',
};

export default function BillingPage() {
  const t = useT();
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [payingId, setPayingId] = useState<number | null>(null);

  const { data, isLoading } = useQuery({ queryKey: ['invoices'], queryFn: () => billingApi.list({ limit: 30 }) });
  const { data: patients } = useQuery({ queryKey: ['patients-lite'], queryFn: () => patientsApi.list({ limit: 100 }) });

  const { register, control, handleSubmit, reset, formState: { isSubmitting } } = useForm<any>({
    defaultValues: { items: [{ description: '', quantity: 1, unitPrice: 0 }] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'items' });

  const createMutation = useMutation({
    mutationFn: (payload: any) =>
      billingApi.create({
        ...payload,
        patientId: Number(payload.patientId),
        discount: Number(payload.discount) || 0,
        tax: Number(payload.tax) || 0,
        items: payload.items.map((i: any) => ({ ...i, quantity: Number(i.quantity), unitPrice: Number(i.unitPrice) })),
      }),
    onSuccess: () => {
      toast.success(t('save'));
      qc.invalidateQueries({ queryKey: ['invoices'] });
      setModalOpen(false);
      reset({ items: [{ description: '', quantity: 1, unitPrice: 0 }] });
    },
    onError: (err: any) => toast.error(getErrorMessage(err)),
  });

  const paymentForm = useForm<any>();
  const paymentMutation = useMutation({
    mutationFn: ({ id, ...rest }: any) => billingApi.addPayment(id, { ...rest, amount: Number(rest.amount) }),
    onSuccess: () => {
      toast.success(t('addPayment'));
      qc.invalidateQueries({ queryKey: ['invoices'] });
      setPayingId(null);
      paymentForm.reset();
    },
    onError: (err: any) => toast.error(getErrorMessage(err)),
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('invoicesList')}</h1>
        <Button onClick={() => setModalOpen(true)} className="flex items-center gap-2">
          <Plus size={16} />
          {t('newInvoiceBtn')}
        </Button>
      </div>

      <div className="card overflow-x-auto">
        {isLoading ? (
          <p className="text-sm text-gray-500">{t('loading')}</p>
        ) : !data?.items.length ? (
          <p className="text-sm text-gray-500">{t('noInvoices')}</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-start text-gray-500 border-b border-gray-100 dark:border-gray-700">
                <th className="py-2 pe-4">{t('invoiceNumber')}</th>
                <th className="py-2 pe-4">{t('patients')}</th>
                <th className="py-2 pe-4">{t('total')}</th>
                <th className="py-2 pe-4">{t('paidAmount')}</th>
                <th className="py-2 pe-4">{t('status')}</th>
                <th className="py-2 pe-4">{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((inv: Invoice) => (
                <tr key={inv.id} className="border-b border-gray-50 dark:border-gray-700/50">
                  <td className="py-2 pe-4">{inv.invoiceNumber}</td>
                  <td className="py-2 pe-4">{inv.patient?.firstName} {inv.patient?.lastName}</td>
                  <td className="py-2 pe-4">{inv.total}</td>
                  <td className="py-2 pe-4">{inv.paidAmount}</td>
                  <td className="py-2 pe-4">
                    <span className={`text-xs px-2 py-1 rounded ${STATUS_COLORS[inv.status]}`}>{t(inv.status)}</span>
                  </td>
                  <td className="py-2 pe-4">
                    {inv.status !== 'paid' && inv.status !== 'cancelled' && (
                      <button
                        className="text-primary-600 hover:underline text-xs flex items-center gap-1"
                        onClick={() => setPayingId(inv.id)}
                      >
                        <CreditCard size={14} /> {t('addPayment')}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* New invoice modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-2xl p-6 space-y-4 my-8">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-lg">{t('newInvoiceBtn')}</h2>
              <button onClick={() => setModalOpen(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit((data) => createMutation.mutate(data))} className="grid grid-cols-2 gap-3">
              <select className="input-field col-span-2" {...register('patientId', { required: true })}>
                <option value="">{t('patients')}</option>
                {patients?.items.map((p) => <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}
              </select>
              <Input label={t('issueDate')} type="date" {...register('issueDate', { required: true })} />
              <Input label="Due date" type="date" {...register('dueDate')} />

              <div className="col-span-2 border-t pt-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-sm">Items</span>
                  <button type="button" className="text-primary-600 text-xs flex items-center gap-1" onClick={() => append({ description: '', quantity: 1, unitPrice: 0 })}>
                    <Plus size={14} /> Item
                  </button>
                </div>
                {fields.map((field, idx) => (
                  <div key={field.id} className="grid grid-cols-4 gap-2 mb-2">
                    <input className="input-field col-span-2" placeholder="Description" {...register(`items.${idx}.description`, { required: true })} />
                    <input className="input-field" type="number" placeholder="Qty" {...register(`items.${idx}.quantity`)} />
                    <div className="flex gap-1">
                      <input className="input-field" type="number" step="0.01" placeholder={t('price')} {...register(`items.${idx}.unitPrice`)} />
                      <button type="button" onClick={() => remove(idx)}><Trash2 size={16} className="text-red-500" /></button>
                    </div>
                  </div>
                ))}
              </div>

              <Input label="Discount" type="number" step="0.01" {...register('discount')} />
              <Input label="Tax" type="number" step="0.01" {...register('tax')} />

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

      {/* Add payment modal */}
      {payingId !== null && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-lg">{t('addPayment')}</h2>
              <button onClick={() => setPayingId(null)}><X size={18} /></button>
            </div>
            <form
              onSubmit={paymentForm.handleSubmit((data) => paymentMutation.mutate({ id: payingId, ...data }))}
              className="space-y-3"
            >
              <Input label={t('amount')} type="number" step="0.01" {...paymentForm.register('amount', { required: true })} />
              <select className="input-field" {...paymentForm.register('method', { required: true })}>
                {(['cash', 'card', 'insurance', 'transfer'] as PaymentMethod[]).map((m) => (
                  <option key={m} value={m}>{t(m)}</option>
                ))}
              </select>
              <Input label="Reference" {...paymentForm.register('reference')} />
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" onClick={() => setPayingId(null)} className="bg-gray-200 text-gray-700 hover:bg-gray-300">
                  {t('cancel')}
                </Button>
                <Button type="submit">{t('save')}</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
