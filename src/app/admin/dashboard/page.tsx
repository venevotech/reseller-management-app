import React from 'react';
import { AdminDashboard } from '../../../components/admin/AdminDashboard';

export default function AdminDashboardPage() {
  const handleNavigateTab = (tabId: string) => {
    if (typeof window !== 'undefined') {
      if (tabId === 'overview') {
        window.location.href = '/admin/dashboard';
      } else {
        window.location.href = `/admin/${tabId}`;
      }
    }
  };

  return <AdminDashboard onNavigateTab={handleNavigateTab} />;
}

export { AdminDashboard };
