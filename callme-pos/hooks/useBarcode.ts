'use client';
import { useEffect, useRef, useState } from 'react';

export function useBarcodeScanner(onScan: (code: string) => void) {
  const [buffer, setBuffer] = useState('');
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(null);
  const onScanRef = useRef(onScan);

  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (timeoutRef.current) clearTimeout(timeoutRef.current);

      if (e.key === 'Enter' && buffer.length > 3) {
        onScanRef.current(buffer);
        setBuffer('');
        return;
      }

      if (e.key.length === 1) {
        setBuffer(prev => prev + e.key);
      }

      timeoutRef.current = setTimeout(() => setBuffer(''), 50);
    };

    window.addEventListener('keypress', handleKeyPress);
    return () => window.removeEventListener('keypress', handleKeyPress);
  }, [buffer]);
}
