'use client';

import { useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { SearchBar } from './SearchBar';
import { CategoryBar } from './CategoryBar';
import { ProductGrid } from './ProductGrid';
import { Cart } from './Cart';
import { useBarcodeScanner } from '@/hooks/useBarcode';
import { useShiftStore } from '@/stores/shiftStore';
import { toast } from 'sonner';

export function POSTerminal() {
  const t = useTranslations('pos');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const { currentShift } = useShiftStore();

  const handleBarcodeScan = useCallback(
    (code: string) => {
      // Barcode scan will be handled by fetching product by barcode
      // For now, show a toast
      toast.info(t('scanned', { code }));
    },
    [],
  );

  useBarcodeScanner(handleBarcodeScan);

  if (!currentShift) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-xl text-muted-foreground">{t('shiftRequired')}</p>
          <a href="shift/open" className="text-primary underline">
            {t('openShift')}
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="grid h-full grid-cols-[1fr_320px] md:grid-cols-[1fr_360px] lg:grid-cols-[1fr_420px]">
      {/* Product browsing panel */}
      <div className="flex min-w-0 flex-col border-r">
        <SearchBar value={searchTerm} onChange={setSearchTerm} />
        <CategoryBar selected={selectedCategory} onSelect={setSelectedCategory} />
        <ProductGrid searchTerm={searchTerm} categoryId={selectedCategory} />
      </div>
      {/* Cart panel */}
      <div className="flex flex-col overflow-hidden">
        <Cart />
      </div>
    </div>
  );
}
