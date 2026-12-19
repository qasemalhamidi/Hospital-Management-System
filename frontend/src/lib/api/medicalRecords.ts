import { apiClient } from '../apiClient';
import { MedicalRecord, MedicalRecordListResponse } from '@/types';

export const medicalRecordsApi = {
  list: async (params?: { page?: number; limit?: number; patientId?: number; doctorId?: number }): Promise<MedicalRecordListResponse> => {
    const res = await apiClient.get<MedicalRecordListResponse>('/medical-records', { params });
    return res.data;
  },
  get: async (id: number): Promise<MedicalRecord> => {
    const res = await apiClient.get<MedicalRecord>(`/medical-records/${id}`);
    return res.data;
  },
  create: async (data: Partial<MedicalRecord>): Promise<MedicalRecord> => {
    const res = await apiClient.post<MedicalRecord>('/medical-records', data);
    return res.data;
  },
  update: async (id: number, data: Partial<MedicalRecord>): Promise<MedicalRecord> => {
    const res = await apiClient.patch<MedicalRecord>(`/medical-records/${id}`, data);
    return res.data;
  },
  remove: async (id: number): Promise<void> => {
    await apiClient.delete(`/medical-records/${id}`);
  },
};
