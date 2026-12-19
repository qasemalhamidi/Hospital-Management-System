import { apiClient } from '../apiClient';
import { Appointment, AppointmentListResponse } from '@/types';

export const appointmentsApi = {
  list: async (params?: {
    page?: number; limit?: number; doctorId?: number; patientId?: number; date?: string; status?: string;
  }): Promise<AppointmentListResponse> => {
    const res = await apiClient.get<AppointmentListResponse>('/appointments', { params });
    return res.data;
  },
  get: async (id: number): Promise<Appointment> => {
    const res = await apiClient.get<Appointment>(`/appointments/${id}`);
    return res.data;
  },
  create: async (data: Partial<Appointment>): Promise<Appointment> => {
    const res = await apiClient.post<Appointment>('/appointments', data);
    return res.data;
  },
  update: async (id: number, data: Partial<Appointment>): Promise<Appointment> => {
    const res = await apiClient.patch<Appointment>(`/appointments/${id}`, data);
    return res.data;
  },
  remove: async (id: number): Promise<void> => {
    await apiClient.delete(`/appointments/${id}`);
  },
};
