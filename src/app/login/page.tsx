import React from 'react';
import { UnifiedLoginPage } from '../../components/auth/UnifiedLoginPage';
import { useAuth } from '../../context/AuthContext';

export default function LoginPage() {
  const { setDirectReseller } = useAuth();

  return (
    <UnifiedLoginPage
      initialRole="reseller"
      onResellerLoginSuccess={(user) => {
        setDirectReseller(user);
        if (typeof window !== 'undefined') {
          window.location.href = '/place-order';
        }
      }}
      onAdminLoginSuccess={() => {
        if (typeof window !== 'undefined') {
          window.location.href = '/admin/dashboard';
        }
      }}
    />
  );
}

export { UnifiedLoginPage };
