import { apiClient } from '../apiClient';
import { User } from '@/types';

export const usersApi = {
  list: async (): Promise<User[]> => {
    const res = await apiClient.get<User[]>('/users');
    return res.data;
  },
  get: async (id: number): Promise<User> => {
    const res = await apiClient.get<User>(`/users/${id}`);
    return res.data;
  },
  create: async (data: any): Promise<User> => {
    const res = await apiClient.post<User>('/users', data);
    return res.data;
  },
  update: async (id: number, data: Partial<User>): Promise<User> => {
    const res = await apiClient.patch<User>(`/users/${id}`, data);
    return res.data;
  },
  remove: async (id: number): Promise<void> => {
    await apiClient.delete(`/users/${id}`);
  },
};
