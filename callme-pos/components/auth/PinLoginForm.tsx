'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { NumPad } from '@/components/pos/NumPad';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { KeyRound } from 'lucide-react';

const PIN_LENGTH = 4;

export function PinLoginForm() {
  const t = useTranslations('auth');
  const tp = useTranslations('pos');
  const locale = useLocale();
  const router = useRouter();
  const { pinLogin, isLoggingIn } = useAuth();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [shaking, setShaking] = useState(false);
  const hiddenInputRef = useRef<HTMLInputElement>(null);

  const handleInput = useCallback(
    (value: string) => {
      if (pin.length < PIN_LENGTH) {
        setPin((prev) => prev + value);
        setError('');
      }
    },
    [pin.length]
  );

  const handleClear = useCallback(() => {
    setPin('');
    setError('');
  }, []);

  const handleBackspace = useCallback(() => {
    setPin((prev) => prev.slice(0, -1));
    setError('');
  }, []);

  // Handle physical keyboard input
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key >= '0' && e.key <= '9') {
        handleInput(e.key);
      } else if (e.key === 'Backspace') {
        handleBackspace();
      } else if (e.key === 'Escape') {
        handleClear();
      }
      e.preventDefault();
    },
    [handleInput, handleBackspace, handleClear]
  );

  // Focus hidden input on mount
  useEffect(() => {
    hiddenInputRef.current?.focus();
  }, []);

  // Auto-submit when 4 digits entered
  useEffect(() => {
    if (pin.length !== PIN_LENGTH) return;

    const submit = async () => {
      try {
        await pinLogin({ pin, terminal_id: 'default' });
        router.push(`/${locale}`);
      } catch {
        setError(t('invalidCredentials'));
        setShaking(true);
        setTimeout(() => setShaking(false), 500);
        setPin('');
      }
    };

    submit();
  }, [pin, pinLogin, router, locale, t]);

  return (
    <Card className="w-full shadow-xl border-border/50">
      <CardHeader className="text-center pb-4 pt-8 px-8">
        <div className="flex items-center justify-center mb-5">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary shadow-lg shadow-primary/25">
            <KeyRound className="h-8 w-8 text-primary-foreground" />
          </div>
        </div>
        <CardTitle className="text-2xl font-bold tracking-tight">
          {t('pinTitle')}
        </CardTitle>
        <CardDescription className="text-sm mt-1">
          {t('pinDescription')}
        </CardDescription>
      </CardHeader>

      <CardContent className="px-8 pb-8 space-y-6">
        {/* Hidden input for physical keyboard */}
        <input
          ref={hiddenInputRef}
          type="password"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={PIN_LENGTH}
          className="sr-only"
          aria-label={t('pinTitle')}
          onKeyDown={handleKeyDown}
          onBlur={() => hiddenInputRef.current?.focus()}
          value={pin}
          readOnly
        />

        {/* PIN dot indicators */}
        <div
          className={cn(
            'flex items-center justify-center gap-5',
            shaking && 'animate-shake'
          )}
          aria-live="polite"
          aria-label={`${pin.length} of ${PIN_LENGTH} digits entered`}
        >
          {Array.from({ length: PIN_LENGTH }).map((_, i) => (
            <div
              key={i}
              className={cn(
                'h-4 w-4 rounded-full border-2 transition-all duration-200',
                i < pin.length
                  ? 'border-primary bg-primary scale-125'
                  : 'border-muted-foreground/40'
              )}
            />
          ))}
        </div>

        {error && (
          <div
            className="rounded-lg bg-destructive/10 px-4 py-3 text-center text-sm text-destructive"
            role="alert"
            aria-live="assertive"
          >
            {error}
          </div>
        )}

        {isLoggingIn && (
          <p className="text-center text-sm text-muted-foreground" role="status" aria-live="polite">
            {tp('verifyingPin')}
          </p>
        )}

        <NumPad
          onInput={handleInput}
          onClear={handleClear}
          onBackspace={handleBackspace}
          showDecimal={false}
          className="mx-auto max-w-xs"
        />

        <p className="text-center text-sm text-muted-foreground pt-1">
          <Link
            href={`/${locale}/login`}
            className="font-medium text-primary hover:underline"
          >
            {t('login')}
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
