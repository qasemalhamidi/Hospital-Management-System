'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard, Users, UserCog, Calendar, FileText, FlaskConical,
  Scan, Pill, Receipt, LogOut, Sun, Moon, Languages,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useT, useDir } from '@/i18n/useT';
import { UserRole } from '@/types';

const NAV_ITEMS: { href: string; key: any; icon: any; roles: UserRole[] }[] = [
  { href: '/dashboard', key: 'dashboard', icon: LayoutDashboard, roles: ['admin', 'doctor', 'nurse', 'receptionist', 'lab_technician', 'pharmacist', 'patient'] },
  { href: '/patients', key: 'patients', icon: Users, roles: ['admin', 'doctor', 'nurse', 'receptionist'] },
  { href: '/doctors', key: 'doctors', icon: UserCog, roles: ['admin', 'receptionist'] },
  { href: '/appointments', key: 'appointments', icon: Calendar, roles: ['admin', 'doctor', 'nurse', 'receptionist', 'patient'] },
  { href: '/records', key: 'records', icon: FileText, roles: ['admin', 'doctor', 'nurse'] },
  { href: '/lab', key: 'lab', icon: FlaskConical, roles: ['admin', 'doctor', 'lab_technician'] },
  { href: '/radiology', key: 'radiology', icon: Scan, roles: ['admin', 'doctor'] },
  { href: '/pharmacy', key: 'pharmacy', icon: Pill, roles: ['admin', 'pharmacist', 'doctor'] },
  { href: '/billing', key: 'billing', icon: Receipt, roles: ['admin', 'receptionist'] },
  { href: '/users', key: 'users', icon: Users, roles: ['admin'] },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const t = useT();
  const dir = useDir();
  const { user, logout } = useAuthStore();
  const { theme, toggleTheme, toggleLang, lang } = useSettingsStore();

  const visible = NAV_ITEMS.filter((item) => user && item.roles.includes(user.role));

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950">
      <aside
        className={`w-64 bg-gray-900 text-white flex flex-col h-screen fixed top-0 z-40 ${
          dir === 'rtl' ? 'right-0' : 'left-0'
        }`}
      >
        {/* Logo */}
        <div className="px-6 py-5 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-primary-600 rounded-lg flex items-center justify-center text-lg shrink-0">🏥</div>
            <div className="min-w-0">
              <p className="font-semibold text-sm leading-tight truncate">{t('systemName')}</p>
              <p className="text-xs text-gray-400 capitalize">{user?.role ? t(user.role) : ''}</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto space-y-0.5">
          {visible.map(({ href, key, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                pathname === href
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              }`}
            >
              <Icon size={18} />
              <span>{t(key)}</span>
            </Link>
          ))}
        </nav>

        {/* Theme + Lang toggles */}
        <div className="px-3 py-3 border-t border-gray-700 flex gap-2">
          <button
            onClick={toggleTheme}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs text-gray-300 hover:bg-gray-800 transition-colors"
          >
            {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
            {theme === 'light' ? 'Dark' : 'Light'}
          </button>
          <button
            onClick={toggleLang}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs text-gray-300 hover:bg-gray-800 transition-colors"
          >
            <Languages size={15} />
            {lang === 'ar' ? 'EN' : 'عربي'}
          </button>
        </div>

        {/* User info + logout */}
        <div className="px-3 py-4 border-t border-gray-700 space-y-1">
          <div className="px-3 py-2 rounded-lg bg-gray-800">
            <p className="text-sm font-medium text-white truncate">{user?.fullName}</p>
            <p className="text-xs text-gray-400 truncate">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-300 hover:bg-red-900/40 hover:text-red-300 transition-colors"
          >
            <LogOut size={18} />
            {t('signOut')}
          </button>
        </div>
      </aside>

      <main className={`flex-1 overflow-y-auto ${dir === 'rtl' ? 'mr-64' : 'ml-64'}`}>
        <div className="sticky top-0 z-30 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 px-6 py-3 flex items-center justify-end gap-3">
          <span className="text-xs text-gray-400">{user?.email}</span>
        </div>
        <div className="p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
