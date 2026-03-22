'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Camera, CameraOff, X, Loader2 } from 'lucide-react';

interface BarcodeScannerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onScan: (barcode: string) => void;
}

type ScannerStatus = 'initializing' | 'scanning' | 'error' | 'stopped';

export function BarcodeScanner({ open, onOpenChange, onScan }: BarcodeScannerProps) {
  const t = useTranslations('pos');
  const scannerRef = useRef<import('html5-qrcode').Html5Qrcode | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<ScannerStatus>('initializing');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const scannerIdRef = useRef(`barcode-scanner-${Date.now()}`);
  const isMountedRef = useRef(false);

  const stopScanner = useCallback(async () => {
    try {
      if (scannerRef.current) {
        const state = scannerRef.current.getState();
        // Html5QrcodeScannerState: SCANNING = 2
        if (state === 2) {
          await scannerRef.current.stop();
        }
        scannerRef.current.clear();
        scannerRef.current = null;
      }
    } catch {
      // Ignore cleanup errors
      scannerRef.current = null;
    }
  }, []);

  const startScanner = useCallback(async () => {
    if (!open || scannerRef.current) return;

    setStatus('initializing');
    setErrorMessage('');

    try {
      const { Html5Qrcode } = await import('html5-qrcode');

      if (!isMountedRef.current) return;

      const scanner = new Html5Qrcode(scannerIdRef.current);
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 280, height: 150 },
          aspectRatio: 1.777,
        },
        (decodedText) => {
          // Successful scan
          onScan(decodedText);
          // Auto-close after scan
          onOpenChange(false);
        },
        // Ignore scan failures (no barcode detected in frame)
        undefined,
      );

      if (isMountedRef.current) {
        setStatus('scanning');
      }
    } catch (err) {
      if (!isMountedRef.current) return;

      const message =
        err instanceof Error ? err.message : t('cameraStartFailed');

      // Check for common permission errors
      if (
        message.includes('NotAllowedError') ||
        message.includes('Permission')
      ) {
        setErrorMessage(
          t('cameraPermissionDenied'),
        );
      } else if (
        message.includes('NotFoundError') ||
        message.includes('no camera')
      ) {
        setErrorMessage(
          t('noCameraFound'),
        );
      } else {
        setErrorMessage(message);
      }

      setStatus('error');
    }
  }, [open, onScan, onOpenChange]);

  // Start scanner when dialog opens
  useEffect(() => {
    isMountedRef.current = true;

    if (open) {
      // Small delay to let the dialog DOM mount
      const timer = setTimeout(() => {
        startScanner();
      }, 300);
      return () => {
        clearTimeout(timer);
      };
    }

    return () => {
      isMountedRef.current = false;
    };
  }, [open, startScanner]);

  // Cleanup on unmount or close
  useEffect(() => {
    if (!open) {
      stopScanner();
      setStatus('initializing');
      setErrorMessage('');
    }

    return () => {
      stopScanner();
    };
  }, [open, stopScanner]);

  const handleClose = () => {
    onOpenChange(false);
  };

  const handleRetry = () => {
    stopScanner().then(() => {
      startScanner();
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5" />
            {t('scanBarcode')}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Scanner viewport */}
          <div
            className={cn(
              'relative w-full rounded-lg overflow-hidden bg-black',
              'min-h-60',
            )}
          >
            <div
              id={scannerIdRef.current}
              ref={containerRef}
              className="w-full"
            />

            {/* Loading overlay */}
            {status === 'initializing' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 text-white gap-3">
                <Loader2 className="h-8 w-8 animate-spin" />
                <p className="text-sm">{t('startingCamera')}</p>
              </div>
            )}

            {/* Error overlay */}
            {status === 'error' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 text-white gap-3 p-6">
                <CameraOff className="h-10 w-10 text-red-400" />
                <p className="text-sm text-center text-red-300">
                  {errorMessage}
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleRetry}
                  className="gap-2"
                >
                  <Camera className="h-4 w-4" />
                  {t('retry')}
                </Button>
              </div>
            )}

            {/* Scanning indicator */}
            {status === 'scanning' && (
              <div className="absolute bottom-2 left-0 right-0 text-center">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-green-600/80 px-3 py-1 text-xs text-white">
                  <span className="h-2 w-2 rounded-full bg-green-300 animate-pulse" />
                  {t('scanning')}
                </span>
              </div>
            )}
          </div>

          {/* Help text */}
          <p className="text-xs text-muted-foreground text-center">
            {t('barcodeScanHint')}
          </p>

          {/* Close button */}
          <Button
            variant="outline"
            onClick={handleClose}
            className="w-full gap-2"
          >
            <X className="h-4 w-4" />
            {t('cancel')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
