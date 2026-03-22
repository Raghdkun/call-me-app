import { jsPDF } from 'jspdf';
import { formatUSD } from '@/lib/utils';
import type { ReceiptData } from '@/types';

export interface ReceiptPDFLabels {
  order: string;
  terminal: string;
  cashier: string;
  subtotal: string;
  tax: string;
  discount: string;
  total: string;
  tendered: string;
  change: string;
  customer: string;
  tel: string;
  thankYou: string;
  returnPolicy: string;
  each: string;
}

export function getDefaultReceiptLabels(): ReceiptPDFLabels {
  return {
    order: 'Order',
    terminal: 'Terminal',
    cashier: 'Cashier',
    subtotal: 'Subtotal',
    tax: 'Tax',
    discount: 'Discount',
    total: 'TOTAL',
    tendered: 'Tendered',
    change: 'Change',
    customer: 'Customer',
    tel: 'Tel',
    thankYou: 'Thank you for shopping at {storeName}!',
    returnPolicy: 'Exchange within 7 days with receipt',
    each: 'each',
  };
}

const PAGE_WIDTH = 80; // mm — thermal receipt
const MARGIN = 4;
const FONT_SIZE = 9;
const SMALL_FONT = 7;
const LINE_HEIGHT = 3.8;

function addCenteredText(
  doc: jsPDF,
  text: string,
  y: number,
  fontSize: number = FONT_SIZE,
  style: 'normal' | 'bold' = 'normal',
): number {
  doc.setFontSize(fontSize);
  doc.setFont('Courier', style);
  doc.text(text, PAGE_WIDTH / 2, y, { align: 'center' });
  return y + LINE_HEIGHT;
}

function addLeftRight(
  doc: jsPDF,
  left: string,
  right: string,
  y: number,
  fontSize: number = FONT_SIZE,
  style: 'normal' | 'bold' = 'normal',
): number {
  doc.setFontSize(fontSize);
  doc.setFont('Courier', style);
  doc.text(left, MARGIN, y);
  doc.text(right, PAGE_WIDTH - MARGIN, y, { align: 'right' });
  return y + LINE_HEIGHT;
}

function addDashedLine(doc: jsPDF, y: number): number {
  doc.setFontSize(SMALL_FONT);
  doc.setFont('Courier', 'normal');
  const dashes = '- '.repeat(24);
  doc.text(dashes, PAGE_WIDTH / 2, y, { align: 'center' });
  return y + LINE_HEIGHT;
}

/**
 * Generates and downloads a receipt PDF for the given receipt data.
 * Pass translated labels to support i18n; falls back to English defaults.
 */
export async function generateReceiptPDF(
  data: ReceiptData,
  labels?: Partial<ReceiptPDFLabels>,
  locale?: string,
): Promise<void> {
  const l = { ...getDefaultReceiptLabels(), ...labels };
  const dateLocale = locale ?? 'en-US';
  // Estimate height: header(~25) + items(items*4+8) + totals(~28) + payments(~16) + footer(~20)
  const estimatedHeight =
    30 +
    data.items.length * 5 +
    30 +
    data.payments.length * 5 +
    30 +
    (data.customer ? 10 : 0);

  const doc = new jsPDF({
    unit: 'mm',
    format: [PAGE_WIDTH, Math.max(estimatedHeight, 120)],
    orientation: 'portrait',
  });

  doc.setFont('Courier', 'normal');
  let y = MARGIN + 2;

  // ── Header ──
  y = addCenteredText(doc, data.store_name, y, 14, 'bold');
  y = addCenteredText(doc, data.store_address, y, SMALL_FONT);
  y = addCenteredText(doc, data.store_phone, y, SMALL_FONT);
  y += 1;

  // Date/time
  const dateObj = new Date(data.date);
  const dateStr = dateObj.toLocaleDateString(dateLocale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  const timeStr = dateObj.toLocaleTimeString(dateLocale, {
    hour: '2-digit',
    minute: '2-digit',
  });
  y = addCenteredText(doc, `${dateStr}  ${timeStr}`, y, SMALL_FONT);
  y += 1;

  // Order info
  y = addLeftRight(doc, `${l.order}: ${data.receipt_number}`, '', y, SMALL_FONT);
  y = addLeftRight(doc, `${l.terminal}: ${data.terminal}`, '', y, SMALL_FONT);
  y = addLeftRight(doc, `${l.cashier}: ${data.cashier}`, '', y, SMALL_FONT);

  y = addDashedLine(doc, y);

  // ── Items ──
  for (const item of data.items) {
    const label = `${item.quantity} x ${item.name}${item.variant ? ` (${item.variant})` : ''}`;
    const price = formatUSD(item.total);

    // Truncate long names
    const maxLabelLen = 28;
    const truncated =
      label.length > maxLabelLen ? label.slice(0, maxLabelLen - 1) + '…' : label;

    y = addLeftRight(doc, truncated, price, y, FONT_SIZE);

    if (item.quantity > 1) {
      y = addLeftRight(
        doc,
        `   @ ${formatUSD(item.unit_price)} ${l.each}`,
        '',
        y,
        SMALL_FONT,
      );
    }
  }

  y = addDashedLine(doc, y);

  // ── Totals ──
  y = addLeftRight(doc, l.subtotal, formatUSD(data.subtotal), y);
  y = addLeftRight(doc, l.tax, formatUSD(data.tax), y);

  if (data.discount > 0) {
    y = addLeftRight(doc, l.discount, `-${formatUSD(data.discount)}`, y);
  }

  y += 1;
  y = addLeftRight(doc, l.total, formatUSD(data.total), y, 12, 'bold');

  if (data.total_syr != null && data.exchange_rate != null) {
    y = addLeftRight(
      doc,
      `SYP (${data.exchange_rate})`,
      `${data.total_syr.toLocaleString()} S.P`,
      y,
      SMALL_FONT,
    );
  }

  y = addDashedLine(doc, y);

  // ── Payments ──
  for (const payment of data.payments) {
    y = addLeftRight(
      doc,
      payment.method.charAt(0).toUpperCase() + payment.method.slice(1),
      `${formatUSD(payment.amount)} ${payment.currency}`,
      y,
    );

    if (payment.tendered != null && payment.tendered > payment.amount) {
      y = addLeftRight(
        doc,
        `  ${l.tendered}`,
        formatUSD(payment.tendered),
        y,
        SMALL_FONT,
      );
    }
    if (payment.change != null && payment.change > 0) {
      y = addLeftRight(
        doc,
        `  ${l.change}`,
        formatUSD(payment.change),
        y,
        SMALL_FONT,
      );
    }
  }

  // ── Customer ──
  if (data.customer) {
    y = addDashedLine(doc, y);
    y = addLeftRight(doc, `${l.customer}: ${data.customer.name}`, '', y, SMALL_FONT);
    if (data.customer.phone) {
      y = addLeftRight(doc, `${l.tel}: ${data.customer.phone}`, '', y, SMALL_FONT);
    }
  }

  y = addDashedLine(doc, y);

  // ── Footer ──
  y += 1;
  y = addCenteredText(
    doc,
    l.thankYou.replace('{storeName}', data.store_name),
    y,
    SMALL_FONT,
    'bold',
  );
  y = addCenteredText(
    doc,
    data.return_policy ?? l.returnPolicy,
    y,
    6,
  );
  y += 2;

  // Barcode text
  y = addCenteredText(doc, data.receipt_number, y, FONT_SIZE, 'bold');

  // Save
  doc.save(`receipt-${data.receipt_number}.pdf`);
}
