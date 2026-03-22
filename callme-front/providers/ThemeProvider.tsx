'use client';

import { useEffect, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { themeApi } from '@/lib/api/theme';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { data: theme } = useQuery({
    queryKey: ['theme', 'web'],
    queryFn: () => themeApi.getConfig(),
    staleTime: 30 * 60 * 1000,
    retry: false,
  });

  useEffect(() => {
    const config = theme?.data;
    if (!config) return;

    const root = document.documentElement;
    root.style.setProperty('--callme-primary', config.primary_color);
    root.style.setProperty('--callme-secondary', config.secondary_color);
    root.style.setProperty('--callme-accent', config.accent_color);
    root.style.setProperty('--callme-background', config.background_color);
    root.style.setProperty('--callme-surface', config.surface_color);
    root.style.setProperty('--callme-text', config.text_color);
    root.style.setProperty('--callme-text-secondary', config.text_secondary_color);
    root.style.setProperty('--callme-border', config.border_color);
    root.style.setProperty('--callme-error', config.error_color);
    root.style.setProperty('--callme-success', config.success_color);
    root.style.setProperty('--callme-warning', config.warning_color);
    root.style.setProperty('--callme-font', config.font_family);
    root.style.setProperty('--callme-radius', config.border_radius);
  }, [theme]);

  return <>{children}</>;
}
