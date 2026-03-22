'use client';

import { useAuthStore } from '@/stores/authStore';
import { useCallback } from 'react';

export function usePermission() {
  const user = useAuthStore((s) => s.user);

  const hasPermission = useCallback(
    (permission: string): boolean => {
      if (!user) return false;
      if (user.role?.name === 'super_admin') return true;
      return user.permissions?.includes(permission) ?? false;
    },
    [user]
  );

  const hasAnyPermission = useCallback(
    (permissions: string[]): boolean => {
      return permissions.some((p) => hasPermission(p));
    },
    [hasPermission]
  );

  return { hasPermission, hasAnyPermission, user };
}
