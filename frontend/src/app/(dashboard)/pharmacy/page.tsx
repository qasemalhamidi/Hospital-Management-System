'use client';
import { useState } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { Plus, X, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { pharmacyApi } from '@/lib/api/pharmacy';
import { Medicine } from '@/types';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { useT } from '@/i18n/useT';
import { getErrorMessage } from '@/lib/getErrorMessage';

export default function PharmacyPage() {
  const t = useT();
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [lowStockOnly, setLowStockOnly] = useState(false);

  const { data: medicines, isLoading } = useQuery({
    queryKey: ['medicines', lowStockOnly],
    queryFn: () => pharmacyApi.listMedicines(undefined, lowStockOnly),
  });

  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm<any>();

  const createMutation = useMutation({
    mutationFn: (payload: any) =>
      pharmacyApi.createMedicine({
        ...payload,
        stock: Number(payload.stock) || 0,
        minStock: Number(payload.minStock) || 10,
        price: Number(payload.price) || 0,
      }),
    onSuccess: () => {
      toast.success(t('save'));
      qc.invalidateQueries({ queryKey: ['medicines'] });
      setModalOpen(false);
      reset();
    },
    onError: (err: any) => toast.error(getErrorMessage(err)),
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('medicinesList')}</h1>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-gray-600">
            <input type="checkbox" checked={lowStockOnly} onChange={(e) => setLowStockOnly(e.target.checked)} />
            {t('lowStock')}
          </label>
          <Button onClick={() => setModalOpen(true)} className="flex items-center gap-2">
            <Plus size={16} />
            {t('newMedicineBtn')}
          </Button>
        </div>
      </div>

      <div className="card overflow-x-auto">
        {isLoading ? (
          <p className="text-sm text-gray-500">{t('loading')}</p>
        ) : !medicines?.length ? (
          <p className="text-sm text-gray-500">{t('noMedicines')}</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-start text-gray-500 border-b border-gray-100 dark:border-gray-700">
                <th className="py-2 pe-4">{t('medicineNameCol')}</th>
                <th className="py-2 pe-4">{t('category')}</th>
                <th className="py-2 pe-4">{t('stock')}</th>
                <th className="py-2 pe-4">{t('price')}</th>
                <th className="py-2 pe-4">{t('expiryDate')}</th>
              </tr>
            </thead>
            <tbody>
              {medicines.map((m: Medicine) => (
                <tr key={m.id} className="border-b border-gray-50 dark:border-gray-700/50">
                  <td className="py-2 pe-4">{m.name}</td>
                  <td className="py-2 pe-4">{m.category}</td>
                  <td className="py-2 pe-4 flex items-center gap-1">
                    {m.stock}
                    {m.stock <= m.minStock && <AlertTriangle size={14} className="text-amber-500" />}
                  </td>
                  <td className="py-2 pe-4">{m.price}</td>
                  <td className="py-2 pe-4">{m.expiryDate}</td>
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
              <h2 className="font-bold text-lg">{t('newMedicineBtn')}</h2>
              <button onClick={() => setModalOpen(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit((data) => createMutation.mutate(data))} className="grid grid-cols-2 gap-3">
              <Input label={t('medicineNameCol')} {...register('name', { required: true })} />
              <Input label={t('category')} {...register('category')} />
              <Input label={t('stock')} type="number" {...register('stock')} />
              <Input label={t('minStock')} type="number" {...register('minStock')} />
              <Input label={t('price')} type="number" step="0.01" {...register('price')} />
              <Input label={t('expiryDate')} type="date" {...register('expiryDate')} />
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
