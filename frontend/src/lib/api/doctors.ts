import { apiClient } from '../apiClient';
import { Doctor } from '@/types';

export const doctorsApi = {
  list: async (activeOnly = false): Promise<Doctor[]> => {
    const res = await apiClient.get<Doctor[]>('/doctors', { params: { activeOnly } });
    return res.data;
  },
  get: async (id: number): Promise<Doctor> => {
    const res = await apiClient.get<Doctor>(`/doctors/${id}`);
    return res.data;
  },
  create: async (data: Partial<Doctor> & { userId: number }): Promise<Doctor> => {
    const res = await apiClient.post<Doctor>('/doctors', data);
    return res.data;
  },
  update: async (id: number, data: Partial<Doctor>): Promise<Doctor> => {
    const res = await apiClient.patch<Doctor>(`/doctors/${id}`, data);
    return res.data;
  },
  remove: async (id: number): Promise<void> => {
    await apiClient.delete(`/doctors/${id}`);
  },
};
