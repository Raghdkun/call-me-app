'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Ticket, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CouponDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApply: (code: string) => void;
  className?: string;
}

export function CouponDialog({ open, onOpenChange, onApply, className }: CouponDialogProps) {
  const t = useTranslations('pos');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleApply = async () => {
    if (!code.trim()) return;

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      // Simulate coupon validation (replace with API call)
      await new Promise((resolve) => setTimeout(resolve, 800));

      // For mock: accept any code with 4+ characters
      if (code.trim().length < 4) {
        setError(t('invalidCoupon'));
        return;
      }

      setSuccess(true);
      // Delay briefly to show success state, then apply
      setTimeout(() => {
        onApply(code.trim().toUpperCase());
        resetState();
      }, 600);
    } catch {
      setError(t('invalidCoupon'));
    } finally {
      setLoading(false);
    }
  };

  const resetState = () => {
    setCode('');
    setError(null);
    setSuccess(false);
    setLoading(false);
  };

  const handleOpenChange = (val: boolean) => {
    if (!val) resetState();
    onOpenChange(val);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className={cn('max-w-sm', className)}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Ticket className="h-5 w-5" />
            {t('couponCode')}
          </DialogTitle>
          <DialogDescription>{t('enterCoupon')}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          <Input
            value={code}
            onChange={(e) => {
              setCode(e.target.value.toUpperCase());
              setError(null);
              setSuccess(false);
            }}
            placeholder={t('enterCoupon')}
            className="text-center text-lg tracking-wider uppercase"
            error={!!error}
            disabled={loading || success}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleApply();
            }}
          />

          {/* Error message */}
          {error && (
            <div className="flex items-center gap-2 text-sm text-destructive">
              <AlertCircle className="h-4 w-4" />
              {error}
            </div>
          )}

          {/* Success message */}
          {success && (
            <div className="flex items-center gap-2 text-sm text-green-600">
              <CheckCircle className="h-4 w-4" />
              {t('couponApplied')}
            </div>
          )}

          <Button
            className="w-full"
            onClick={handleApply}
            disabled={!code.trim() || loading || success}
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {t('applyCoupon')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
