import { Badge, type BadgeProps } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { OrderStatus, PaymentStatus } from '@/types';
import { orderStatusColor, paymentStatusColor, stockStatusColor } from '@/lib/utils';
import { useTranslations } from 'next-intl';

interface StatusBadgeProps {
  status: string;
  type?: 'order' | 'payment' | 'stock' | 'custom';
  className?: string;
}

const statusVariantMap: Record<string, BadgeProps['variant']> = {
  green: 'success',
  blue: 'info',
  yellow: 'warning',
  red: 'destructive',
  gray: 'secondary',
  purple: 'default',
};

export function StatusBadge({ status, type = 'custom', className }: StatusBadgeProps) {
  const t = useTranslations('common');
  let color = 'gray';
  let label = status;

  switch (type) {
    case 'order':
      color = orderStatusColor(status as OrderStatus);
      label = status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
      break;
    case 'payment':
      color = paymentStatusColor(status as PaymentStatus);
      label = status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
      break;
    case 'stock':
      const qty = parseInt(status, 10);
      color = stockStatusColor(qty);
      label = qty <= 0 ? t('outOfStock') : qty <= 10 ? t('lowStock') : t('inStock');
      break;
    default:
      label = status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  }

  const variant = statusVariantMap[color] || 'secondary';

  return (
    <Badge variant={variant} className={cn('capitalize', className)}>
      {label}
    </Badge>
  );
}
