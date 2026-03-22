'use client';

import { usePermission } from '@/hooks/usePermission';

interface PermissionGateProps {
  permission: string | string[];
  fallback?: React.ReactNode;
  children: React.ReactNode;
  requireAll?: boolean;
}

export function PermissionGate({ permission, fallback = null, children, requireAll = false }: PermissionGateProps) {
  const { hasPermission, hasAnyPermission } = usePermission();

  const permissions = Array.isArray(permission) ? permission : [permission];

  const hasAccess = requireAll ? permissions.every((p) => hasPermission(p)) : hasAnyPermission(permissions);

  if (!hasAccess) return <>{fallback}</>;

  return <>{children}</>;
}
