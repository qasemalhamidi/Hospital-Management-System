import { apiClient } from '../apiClient';
import { RadiologyScan, RadiologyListResponse } from '@/types';

export const radiologyApi = {
  list: async (params?: { page?: number; limit?: number; patientId?: number }): Promise<RadiologyListResponse> => {
    const res = await apiClient.get<RadiologyListResponse>('/radiology', { params });
    return res.data;
  },
  get: async (id: number): Promise<RadiologyScan> => {
    const res = await apiClient.get<RadiologyScan>(`/radiology/${id}`);
    return res.data;
  },
  create: async (data: Partial<RadiologyScan>): Promise<RadiologyScan> => {
    const res = await apiClient.post<RadiologyScan>('/radiology', data);
    return res.data;
  },
  update: async (id: number, data: Partial<RadiologyScan>): Promise<RadiologyScan> => {
    const res = await apiClient.patch<RadiologyScan>(`/radiology/${id}`, data);
    return res.data;
  },
  remove: async (id: number): Promise<void> => {
    await apiClient.delete(`/radiology/${id}`);
  },
};
