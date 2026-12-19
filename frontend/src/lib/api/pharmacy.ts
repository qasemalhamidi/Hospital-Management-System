import { apiClient } from '../apiClient';
import { Medicine, Dispense } from '@/types';

export const pharmacyApi = {
  listMedicines: async (search?: string, lowStockOnly?: boolean): Promise<Medicine[]> => {
    const res = await apiClient.get<Medicine[]>('/pharmacy/medicines', { params: { search, lowStockOnly } });
    return res.data;
  },
  createMedicine: async (data: Partial<Medicine>): Promise<Medicine> => {
    const res = await apiClient.post<Medicine>('/pharmacy/medicines', data);
    return res.data;
  },
  updateMedicine: async (id: number, data: Partial<Medicine>): Promise<Medicine> => {
    const res = await apiClient.patch<Medicine>(`/pharmacy/medicines/${id}`, data);
    return res.data;
  },
  removeMedicine: async (id: number): Promise<void> => {
    await apiClient.delete(`/pharmacy/medicines/${id}`);
  },
  listDispenses: async (status?: string): Promise<Dispense[]> => {
    const res = await apiClient.get<Dispense[]>('/pharmacy/dispenses', { params: { status } });
    return res.data;
  },
  createDispense: async (data: { prescriptionId: number; medicineId: number; quantity: number; notes?: string }): Promise<Dispense> => {
    const res = await apiClient.post<Dispense>('/pharmacy/dispenses', data);
    return res.data;
  },
  completeDispense: async (id: number): Promise<Dispense> => {
    const res = await apiClient.patch<Dispense>(`/pharmacy/dispenses/${id}/complete`);
    return res.data;
  },
};
