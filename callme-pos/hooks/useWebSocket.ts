'use client';
import { useEffect } from 'react';

export function useWebSocket() {
  useEffect(() => {
    // TODO: Integrate with Laravel Reverb WebSocket
    // echo.private(`pos.terminal.${terminalId}`)...
  }, []);
}

export function useStockUpdates(onUpdate: (productId: number, newStock: number) => void) {
  useEffect(() => {
    // TODO: Listen for StockUpdated events
  }, [onUpdate]);
}
