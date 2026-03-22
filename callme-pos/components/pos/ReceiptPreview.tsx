'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Receipt } from './Receipt';
import { usePrintReceipt } from '@/hooks/usePrint';
import { generateReceiptPDF } from './ReceiptPDF';
import type { ReceiptPDFLabels } from './ReceiptPDF';
import { Printer, Download, Mail, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import type { ReceiptData } from '@/types';

interface ReceiptPreviewProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data: ReceiptData;
}

export function ReceiptPreview({ open, onOpenChange, data }: ReceiptPreviewProps) {
  const t = useTranslations('pos');
  const locale = useLocale();
  const { printRef, handlePrint } = usePrintReceipt();
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  const pdfLabels: ReceiptPDFLabels = {
    order: t('receiptOrder'),
    terminal: t('terminal'),
    cashier: t('cashier'),
    subtotal: t('subtotal'),
    tax: t('tax'),
    discount: t('discount'),
    total: t('total'),
    tendered: t('tendered'),
    change: t('change'),
    customer: t('customer'),
    tel: t('tel'),
    thankYou: t('thankYou', { storeName: '{storeName}' }),
    returnPolicy: t('defaultReturnPolicy'),
    each: t('each'),
  };

  const onPrint = () => {
    try {
      handlePrint();
    } catch {
      toast.error(t('printFailed'));
    }
  };

  const onDownloadPDF = async () => {
    setIsGeneratingPDF(true);
    try {
      await generateReceiptPDF(data, pdfLabels, locale === 'ar' ? 'ar-SY' : 'en-US');
      toast.success(t('pdfDownloaded'));
    } catch {
      toast.error(t('pdfFailed'));
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const onEmailReceipt = () => {
    // Placeholder — integrate with email API
    toast.info(t('emailComingSoon'));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{t('receipt')}</DialogTitle>
        </DialogHeader>

        {/* Scrollable receipt preview */}
        <div className="flex-1 overflow-y-auto border rounded-md bg-white">
          <div className="flex justify-center py-4">
            <Receipt ref={printRef} data={data} />
          </div>
        </div>

        <Separator />

        {/* Actions */}
        <div className="flex flex-col gap-2 pt-2">
          <Button onClick={onPrint} className="w-full gap-2">
            <Printer className="h-4 w-4" />
            {t('printReceipt')}
          </Button>

          <Button
            variant="outline"
            onClick={onDownloadPDF}
            disabled={isGeneratingPDF}
            className="w-full gap-2"
          >
            {isGeneratingPDF ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            {t('downloadPdf')}
          </Button>

          <Button
            variant="ghost"
            onClick={onEmailReceipt}
            className="w-full gap-2"
          >
            <Mail className="h-4 w-4" />
            {t('emailReceipt')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
