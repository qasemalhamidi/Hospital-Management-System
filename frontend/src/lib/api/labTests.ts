import { apiClient } from '../apiClient';
import { LabTest, LabTestListResponse } from '@/types';

export const labTestsApi = {
  list: async (params?: { page?: number; limit?: number; patientId?: number; status?: string }): Promise<LabTestListResponse> => {
    const res = await apiClient.get<LabTestListResponse>('/lab-tests', { params });
    return res.data;
  },
  get: async (id: number): Promise<LabTest> => {
    const res = await apiClient.get<LabTest>(`/lab-tests/${id}`);
    return res.data;
  },
  create: async (data: Partial<LabTest>): Promise<LabTest> => {
    const res = await apiClient.post<LabTest>('/lab-tests', data);
    return res.data;
  },
  update: async (id: number, data: Partial<LabTest>): Promise<LabTest> => {
    const res = await apiClient.patch<LabTest>(`/lab-tests/${id}`, data);
    return res.data;
  },
  remove: async (id: number): Promise<void> => {
    await apiClient.delete(`/lab-tests/${id}`);
  },
};
