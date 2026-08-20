import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { UnifiedLoginPage } from '../auth/UnifiedLoginPage';
import { RefreshCw, ShoppingBag } from 'lucide-react';
import { User } from '../../types';

interface ResellerGuardProps {
  children: React.ReactNode;
  onAdminLoginSuccess?: (user: User) => void;
  onLoginSuccess?: (user: User) => void;
}

export const ResellerGuard: React.FC<ResellerGuardProps> = ({
  children,
  onAdminLoginSuccess,
  onLoginSuccess
}) => {
  const { isResellerAuthenticated, resellerUser, isLoading, setDirectReseller } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-4 text-center">
        <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white mb-3 shadow-lg shadow-blue-600/30 animate-pulse">
          <ShoppingBag className="w-6 h-6" />
        </div>
        <p className="text-xs text-slate-500 font-medium flex items-center gap-2">
          <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-600" />
          <span>Verifying credentials...</span>
        </p>
      </div>
    );
  }

  if (!isResellerAuthenticated || !resellerUser) {
    return (
      <UnifiedLoginPage
        initialRole="reseller"
        onResellerLoginSuccess={(user) => {
          setDirectReseller(user);
          if (onLoginSuccess) onLoginSuccess(user);
        }}
        onAdminLoginSuccess={(user) => {
          if (onAdminLoginSuccess) onAdminLoginSuccess(user);
        }}
      />
    );
  }

  return <>{children}</>;
};
