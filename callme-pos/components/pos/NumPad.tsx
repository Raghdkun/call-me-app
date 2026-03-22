'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Delete } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NumPadProps {
  onInput: (value: string) => void;
  onClear: () => void;
  onBackspace: () => void;
  onEnter?: () => void;
  showDecimal?: boolean;
  showEnter?: boolean;
  enterLabel?: string;
  className?: string;
}

export function NumPad({
  onInput,
  onClear,
  onBackspace,
  onEnter,
  showDecimal = true,
  showEnter = false,
  enterLabel,
  className,
}: NumPadProps) {
  const t = useTranslations('common');
  const tp = useTranslations('pos');
  const keys = ['7', '8', '9', '4', '5', '6', '1', '2', '3'];

  return (
    <div className={cn('grid grid-cols-3 gap-2', className)}>
      {keys.map((key) => (
        <Button
          key={key}
          variant="outline"
          size="lg"
          className="h-14 text-xl font-bold active:scale-95 transition-transform"
          onClick={() => onInput(key)}
        >
          {key}
        </Button>
      ))}
      {showDecimal ? (
        <Button
          variant="outline"
          size="lg"
          className="h-14 text-xl font-bold active:scale-95 transition-transform"
          onClick={() => onInput('.')}
        >
          .
        </Button>
      ) : (
        <Button
          variant="outline"
          size="lg"
          className="h-14 text-xl font-bold active:scale-95 transition-transform"
          onClick={onClear}
        >
          C
        </Button>
      )}
      <Button
        variant="outline"
        size="lg"
        className="h-14 text-xl font-bold active:scale-95 transition-transform"
        onClick={() => onInput('0')}
      >
        0
      </Button>
      <Button
        variant="outline"
        size="lg"
        className="h-14 active:scale-95 transition-transform"
        onClick={onBackspace}
        aria-label={tp('backspaceButton')}
      >
        <Delete className="h-5 w-5" />
      </Button>
      {showDecimal && (
        <Button
          variant="ghost"
          size="lg"
          className="col-span-2 h-14 active:scale-95 transition-transform"
          onClick={onClear}
        >
          {t('clear')}
        </Button>
      )}
      {showEnter && (
        <Button
          size="lg"
          className="col-span-3 h-14 text-lg font-bold active:scale-95 transition-transform"
          onClick={onEnter}
        >
          {enterLabel ?? t('enter')}
        </Button>
      )}
    </div>
  );
}
