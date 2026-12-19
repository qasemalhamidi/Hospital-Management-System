'use client';
import { useQuery } from '@tanstack/react-query';
import { Users, CalendarCheck, Wallet, FlaskConical } from 'lucide-react';
import { analyticsApi } from '@/lib/api/analytics';
import { useT, useDir } from '@/i18n/useT';
import { useAuthStore } from '@/store/authStore';

function StatCard({ icon: Icon, label, value }: { icon: any; label: string; value: string | number }) {
  return (
    <div className="card flex items-center gap-4">
      <div className="w-10 h-10 rounded-lg bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center text-primary-600">
        <Icon size={20} />
      </div>
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-xl font-bold text-gray-900 dark:text-white">{value}</p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const t = useT();
  const dir = useDir();
  const { user } = useAuthStore();

  const { data: overview, isLoading } = useQuery({
    queryKey: ['analytics-overview'],
    queryFn: () => analyticsApi.overview(),
  });
  const { data: monthly } = useQuery({
    queryKey: ['analytics-appts-month'],
    queryFn: () => analyticsApi.appointmentsByMonth(),
  });
  const { data: upcoming } = useQuery({
    queryKey: ['analytics-upcoming'],
    queryFn: () => analyticsApi.upcomingAppointments(),
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{t('dashboard')}</h1>
      <p className="text-gray-500 mb-6">{user?.fullName}</p>

      {isLoading ? (
        <p className="text-sm text-gray-500">{t('loading')}</p>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <StatCard icon={Users} label={t('totalPatients')} value={overview?.patients.total ?? 0} />
            <StatCard icon={CalendarCheck} label={t('todayAppointments')} value={overview?.appointments.today ?? 0} />
            <StatCard icon={Wallet} label={t('monthRevenue')} value={(overview?.revenue.thisMonth ?? 0).toFixed(2)} />
            <StatCard icon={FlaskConical} label={t('pendingLabTests')} value={overview?.lab.pending ?? 0} />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="card">
              <h2 className="font-medium mb-3">{t('appointmentsPerMonth')}</h2>
              {!monthly?.length ? (
                <p className="text-sm text-gray-500">{t('noAppointments')}</p>
              ) : (
                <div className="space-y-2">
                  {monthly.map((m) => (
                    <div key={`${m.year}-${m.monthEn}`} className="flex items-center gap-2">
                      <span className="text-xs w-10 text-gray-500">{dir === 'rtl' ? m.monthAr : m.monthEn}</span>
                      <div className="flex-1 bg-gray-100 dark:bg-gray-700 rounded h-3 overflow-hidden">
                        <div
                          className="bg-primary-500 h-3"
                          style={{ width: `${Math.min(100, (m.count / Math.max(...monthly.map((x) => x.count), 1)) * 100)}%` }}
                        />
                      </div>
                      <span className="text-xs w-6 text-gray-500">{m.count}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card">
              <h2 className="font-medium mb-3">{t('upcomingAppointments')}</h2>
              {!upcoming?.length ? (
                <p className="text-sm text-gray-500">{t('noAppointments')}</p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {upcoming.map((a) => (
                    <li key={a.id} className="flex justify-between border-b border-gray-50 dark:border-gray-700/50 pb-1">
                      <span>{a.patientName} — {a.doctorName}</span>
                      <span className="text-gray-400">{a.apptDate} {a.apptTime}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
