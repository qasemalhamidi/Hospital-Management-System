import { apiClient } from '../apiClient';
import { Patient, PatientListResponse } from '@/types';

export const patientsApi = {
  list: async (params?: { search?: string; page?: number; limit?: number }): Promise<PatientListResponse> => {
    const res = await apiClient.get<PatientListResponse>('/patients', { params });
    return res.data;
  },
  get: async (id: number): Promise<Patient> => {
    const res = await apiClient.get<Patient>(`/patients/${id}`);
    return res.data;
  },
  create: async (data: Partial<Patient>): Promise<Patient> => {
    const res = await apiClient.post<Patient>('/patients', data);
    return res.data;
  },
  update: async (id: number, data: Partial<Patient>): Promise<Patient> => {
    const res = await apiClient.patch<Patient>(`/patients/${id}`, data);
    return res.data;
  },
  remove: async (id: number): Promise<void> => {
    await apiClient.delete(`/patients/${id}`);
  },
};
