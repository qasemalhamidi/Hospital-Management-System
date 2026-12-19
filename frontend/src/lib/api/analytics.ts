import { apiClient } from '../apiClient';
import { AnalyticsOverview, MonthlyCount, MonthlyRevenue, UpcomingAppointment } from '@/types';

export const analyticsApi = {
  overview: async (): Promise<AnalyticsOverview> => {
    const res = await apiClient.get<AnalyticsOverview>('/analytics/overview');
    return res.data;
  },
  appointmentsByMonth: async (): Promise<MonthlyCount[]> => {
    const res = await apiClient.get<MonthlyCount[]>('/analytics/appointments-by-month');
    return res.data;
  },
  revenueByMonth: async (): Promise<MonthlyRevenue[]> => {
    const res = await apiClient.get<MonthlyRevenue[]>('/analytics/revenue-by-month');
    return res.data;
  },
  upcomingAppointments: async (): Promise<UpcomingAppointment[]> => {
    const res = await apiClient.get<UpcomingAppointment[]>('/analytics/upcoming-appointments');
    return res.data;
  },
};
