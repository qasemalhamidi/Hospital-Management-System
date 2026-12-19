import { apiClient } from '../apiClient';
import { Invoice, InvoiceListResponse } from '@/types';

export const billingApi = {
  list: async (params?: { page?: number; limit?: number; patientId?: number; status?: string }): Promise<InvoiceListResponse> => {
    const res = await apiClient.get<InvoiceListResponse>('/billing/invoices', { params });
    return res.data;
  },
  get: async (id: number): Promise<Invoice> => {
    const res = await apiClient.get<Invoice>(`/billing/invoices/${id}`);
    return res.data;
  },
  create: async (data: any): Promise<Invoice> => {
    const res = await apiClient.post<Invoice>('/billing/invoices', data);
    return res.data;
  },
  addPayment: async (id: number, data: { amount: number; method: string; reference?: string; notes?: string }): Promise<Invoice> => {
    const res = await apiClient.post<Invoice>(`/billing/invoices/${id}/payments`, data);
    return res.data;
  },
  cancel: async (id: number): Promise<Invoice> => {
    const res = await apiClient.patch<Invoice>(`/billing/invoices/${id}/cancel`);
    return res.data;
  },
};
