import { createBrowserRouter, redirect } from 'react-router-dom';
import { Layout } from './components/Layout';
import { LoginPage } from './components/login/LoginPage';
import { DashboardPage } from './components/dashboard/DashboardPage';
import { RoomsPage } from './components/rooms/RoomsPage';
import { RoomDetailPage } from './components/rooms/RoomDetailPage';
import { DevicesPage } from './components/devices/DevicesPage';
import { DeviceSettingsPage } from './components/devices/DeviceSettingsPage';
import { AutomationsPage } from './components/automations/AutomationsPage';
import { AnalyticsPage } from './components/analytics/AnalyticsPage';

function requireAuth() {
  const isAuth = localStorage.getItem('nexus_auth');
  if (!isAuth) return redirect('/login');
  return null;
}

export const router = createBrowserRouter([
  {
    path: '/login',
    Component: LoginPage,
  },
  {
    path: '/',
    Component: Layout,
    loader: requireAuth,
    children: [
      { index: true, loader: () => redirect('/dashboard') },
      { path: 'dashboard', Component: DashboardPage },
      { path: 'rooms', Component: RoomsPage },
      { path: 'rooms/:id', Component: RoomDetailPage },
      { path: 'devices', Component: DevicesPage },
      { path: 'devices/:id/settings', Component: DeviceSettingsPage },
      { path: 'automations', Component: AutomationsPage },
      { path: 'analytics', Component: AnalyticsPage },
    ],
  },
]);
