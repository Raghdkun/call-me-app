# Call Me — Point of Sale (callme-pos)

> **Version:** 1.0.0  
> **Last Updated:** 2026-03-03

---

## Table of Contents

1. [Overview](#overview)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Pages & Routes](#pages--routes)
5. [POS Terminal Interface](#pos-terminal-interface)
6. [Shift Management](#shift-management)
7. [Offline Mode](#offline-mode)
8. [Receipt Generation](#receipt-generation)
9. [Real-Time Sync](#real-time-sync)
10. [Barcode Scanner Integration](#barcode-scanner-integration)
11. [Localization & Feature Toggles](#localization--feature-toggles)
12. [Currency in POS](#currency-in-pos)
13. [Implementation Tasks](#implementation-tasks)

---

## Overview

The **callme-pos** is a Progressive Web App (PWA) designed for in-store point-of-sale operations. It provides a fast, touch-optimized interface for processing sales, managing inventory, and handling cash/card payments. The POS works offline and syncs when connectivity is restored.

**Key Features:**
- Touch-optimized UI for tablet and desktop
- Barcode scanning (camera + USB scanner)
- Offline-first with IndexedDB sync
- Shift open/close with cash reconciliation
- Receipt printing (thermal + PDF)
- Real-time inventory updates via Reverb
- Quick product search and category browsing
- Multiple payment methods (cash, card, split)
- Refund/return processing
- Hold and recall orders

---

## Tech Stack

| Technology | Version | Purpose |
|-----------|---------|---------|
| Next.js | 16 | React framework (App Router) |
| TypeScript | 5.x | Type safety |
| Tailwind CSS | 4 | Styling |
| Zustand | Latest | Client state management |
| TanStack Query | v5 | Server state + cache |
| Dexie.js | Latest | IndexedDB wrapper (offline) |
| html5-qrcode | Latest | Barcode/QR scanning |
| react-to-print | Latest | Receipt printing |
| jsPDF | Latest | PDF receipt generation |
| Laravel Echo | Latest | WebSocket (Reverb) |
| Workbox | Latest | Service worker |
| date-fns | Latest | Date utilities |

---

## Project Structure

```
callme-pos/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── pin/
│   │   │   └── page.tsx                    # Quick PIN login
│   │   └── layout.tsx
│   ├── (pos)/
│   │   ├── page.tsx                        # POS Terminal (main screen)
│   │   ├── shift/
│   │   │   ├── open/
│   │   │   │   └── page.tsx                # Open shift
│   │   │   ├── close/
│   │   │   │   └── page.tsx                # Close shift
│   │   │   └── history/
│   │   │       └── page.tsx                # Shift history
│   │   ├── orders/
│   │   │   ├── page.tsx                    # Today's orders
│   │   │   ├── [id]/
│   │   │   │   └── page.tsx                # Order detail
│   │   │   └── held/
│   │   │       └── page.tsx                # Held orders
│   │   ├── returns/
│   │   │   └── page.tsx                    # Process return
│   │   ├── inventory/
│   │   │   └── page.tsx                    # Quick stock check
│   │   ├── reports/
│   │   │   └── page.tsx                    # Shift report
│   │   └── layout.tsx                      # POS layout
│   ├── globals.css
│   ├── layout.tsx
│   └── manifest.ts                         # PWA manifest
├── components/
│   ├── pos/
│   │   ├── Terminal.tsx                    # Main POS terminal
│   │   ├── ProductGrid.tsx                # Product browsing grid
│   │   ├── ProductCard.tsx                # Individual product card
│   │   ├── CategoryBar.tsx                # Category quick nav
│   │   ├── Cart.tsx                       # Cart panel
│   │   ├── CartItem.tsx                   # Cart line item
│   │   ├── CartSummary.tsx                # Totals
│   │   ├── SearchBar.tsx                  # Product search
│   │   ├── BarcodeScanner.tsx             # Camera scanner
│   │   ├── NumPad.tsx                     # Numeric keypad
│   │   ├── QuantityEditor.tsx             # Qty +/- buttons
│   │   ├── DiscountDialog.tsx             # Apply discount
│   │   ├── CouponDialog.tsx               # Apply coupon
│   │   ├── CustomerSelector.tsx           # Attach customer
│   │   ├── NoteEditor.tsx                 # Add notes
│   │   ├── HoldOrderDialog.tsx            # Hold current order
│   │   └── VariantSelector.tsx            # Select product variant
│   ├── payment/
│   │   ├── PaymentDialog.tsx              # Payment flow
│   │   ├── CashPayment.tsx                # Cash calculator
│   │   ├── CardPayment.tsx                # Card/Stripe terminal
│   │   ├── SplitPayment.tsx               # Split payment
│   │   ├── ChangeCalculator.tsx           # Change due
│   │   └── PaymentComplete.tsx            # Success screen
│   ├── receipt/
│   │   ├── Receipt.tsx                    # Printable receipt
│   │   ├── ReceiptPreview.tsx             # Preview dialog
│   │   └── ReceiptPDF.tsx                 # PDF generation
│   ├── shift/
│   │   ├── OpenShiftForm.tsx              # Starting cash
│   │   ├── CloseShiftForm.tsx             # Cash reconciliation
│   │   ├── ShiftSummary.tsx               # Shift totals
│   │   └── CashCount.tsx                  # Denomination counter
│   ├── returns/
│   │   ├── ReturnForm.tsx                 # Process return
│   │   ├── OrderLookup.tsx                # Find original order
│   │   └── ReturnItemSelector.tsx         # Select items
│   ├── layout/
│   │   ├── POSHeader.tsx                  # Status bar
│   │   ├── ConnectionStatus.tsx           # Online/offline
│   │   ├── SyncStatus.tsx                 # Sync indicator
│   │   └── POSNav.tsx                     # Navigation
│   └── common/
│       ├── Button.tsx
│       ├── Dialog.tsx
│       ├── Toast.tsx
│       ├── Badge.tsx
│       ├── Input.tsx
│       └── LoadingSpinner.tsx
├── hooks/
│   ├── useAuth.ts
│   ├── useCart.ts
│   ├── useProducts.ts
│   ├── useShift.ts
│   ├── useBarcode.ts
│   ├── useOfflineSync.ts
│   ├── usePrint.ts
│   └── useWebSocket.ts
├── lib/
│   ├── api/
│   │   ├── client.ts
│   │   ├── products.ts
│   │   ├── orders.ts
│   │   ├── pos.ts
│   │   ├── inventory.ts
│   │   └── customers.ts
│   ├── db/
│   │   ├── index.ts                       # Dexie DB init
│   │   ├── products.ts                    # Cached products
│   │   ├── orders.ts                      # Pending orders
│   │   └── sync.ts                        # Sync logic
│   ├── echo.ts
│   ├── utils.ts
│   └── receipt.ts                         # Receipt formatter
├── providers/
│   ├── QueryProvider.tsx
│   ├── AuthProvider.tsx
│   ├── CartProvider.tsx
│   ├── ShiftProvider.tsx
│   └── OfflineProvider.tsx
├── stores/
│   ├── cartStore.ts
│   ├── shiftStore.ts
│   ├── authStore.ts
│   └── syncStore.ts
├── types/
│   └── ...
├── public/
│   ├── icons/
│   ├── receipt-logo.png
│   └── sounds/
│       ├── beep.mp3                       # Barcode scan
│       └── cash.mp3                       # Payment complete
├── workers/
│   ├── sw.ts                              # Service worker
│   └── sync-worker.ts                     # Background sync
├── middleware.ts
├── next.config.ts
├── package.json
├── Dockerfile
└── .env.local.example
```

---

## Pages & Routes

| Route | Page | Description |
|-------|------|-------------|
| `/login` | Login | Staff login |
| `/pin` | PIN Login | Quick PIN-based login |
| `/` | POS Terminal | Main sales terminal |
| `/shift/open` | Open Shift | Enter starting cash |
| `/shift/close` | Close Shift | Cash reconciliation |
| `/shift/history` | Shift History | Past shifts |
| `/orders` | Today's Orders | Orders from current shift |
| `/orders/[id]` | Order Detail | View order details |
| `/orders/held` | Held Orders | Recall held orders |
| `/returns` | Returns | Process returns/refunds |
| `/inventory` | Inventory | Quick stock check |
| `/reports` | Reports | Shift reports |

---

## POS Terminal Interface

### Layout

```
┌──────────────────────────────────────────────────────────────┐
│ [≡ Menu]  [🔍 Search]  [📷 Scan]  ● Online   John D.  [⏻]  │
├────────────────────────────────┬─────────────────────────────┤
│                                │                             │
│  ┌─────────────────────────┐   │   🛒 Current Sale           │
│  │ Category Bar (scrollable)│  │                             │
│  │ All | Phones | Cases    │   │   iPhone 15 Pro Max   ×1    │
│  │ | Chargers | Cables ... │   │   128GB Space Black         │
│  └─────────────────────────┘   │   $1,199.00          [−][+] │
│                                │                             │
│  ┌────┐ ┌────┐ ┌────┐ ┌────┐  │   Samsung Charger     ×2    │
│  │    │ │    │ │    │ │    │   │   25W USB-C                 │
│  │ 📱 │ │ 📱 │ │ 📱 │ │ 📱 │  │   $49.98             [−][+] │
│  │    │ │    │ │    │ │    │   │                             │
│  │$999│ │$899│ │$799│ │$699│   │   ─────────────────────     │
│  └────┘ └────┘ └────┘ └────┘   │                             │
│                                │   Subtotal:    $1,248.98    │
│  ┌────┐ ┌────┐ ┌────┐ ┌────┐  │   Tax (10%):     $124.90    │
│  │    │ │    │ │    │ │    │   │   ─────────────────────     │
│  │ 🔌 │ │ 🎧 │ │ 📱 │ │ 🔋 │  │   TOTAL:       $1,373.88   │
│  │    │ │    │ │    │ │    │   │                             │
│  │ $29│ │ $49│ │$199│ │ $19│   │                             │
│  └────┘ └────┘ └────┘ └────┘   │  [🗑 Clear] [⏸ Hold]       │
│                                │  [🏷 Discount] [🎟 Coupon]  │
│                                │  [👤 Customer]              │
│  ← Page 1 of 5 →              │                             │
│                                │  ┌─────────────────────┐    │
│                                │  │    💳 PAY NOW        │    │
│                                │  │    $1,373.88         │    │
│                                │  └─────────────────────┘    │
│                                │                             │
└────────────────────────────────┴─────────────────────────────┘
```

### Product Grid

- **Grid layout:** 4-5 columns on desktop, 3 on tablet
- **Product cards:** Image, name, price, stock badge
- **Quick add:** Single tap adds to cart
- **Variant products:** Tap opens variant selector dialog
- **Out of stock:** Greyed out, non-clickable
- **Search:** Real-time search by name, SKU, barcode
- **Category filter:** Horizontal scrollable category bar

### Cart Panel

- **Line items:** Product name, variant, qty, line total
- **Quantity controls:** +/– buttons, direct number input
- **Remove item:** Swipe left or X button
- **Item discount:** Per-item percentage or fixed discount
- **Order note:** Add notes to cart or individual items
- **Customer:** Attach customer for loyalty tracking
- **Coupon:** Apply coupon code
- **Summary:** Subtotal, discounts, tax, total

---

## Shift Management

### Open Shift

```typescript
interface ShiftOpen {
  starting_cash: number;         // Counted starting cash
  denominations?: {              // Optional denomination breakdown
    '100': number;
    '50': number;
    '20': number;
    '10': number;
    '5': number;
    '1': number;
    '0.25': number;
    '0.10': number;
    '0.05': number;
    '0.01': number;
  };
  notes?: string;
}
```

### Close Shift

```typescript
interface ShiftClose {
  counted_cash: number;          // Actual cash in register
  denominations?: object;
  notes?: string;
}

// System calculates:
interface ShiftSummary {
  opening_cash: number;
  total_cash_sales: number;
  total_card_sales: number;
  total_refunds: number;
  expected_cash: number;         // opening + cash_sales - cash_refunds
  counted_cash: number;
  difference: number;            // counted - expected
  total_transactions: number;
  items_sold: number;
  average_sale: number;
}
```

### Shift Flow

```
Manager opens shift → Enter starting cash → Terminal active
  ↓
Process sales throughout the day
  ↓
Manager closes shift → Count cash → System reconciles
  ↓
Difference report → Manager notes discrepancy → Shift closed
  ↓
New shift can be opened
```

### Rules

- Only one active shift per terminal at a time
- Cannot process sales without an open shift
- Only managers+ can open/close shifts
- Cashiers can only process sales within an open shift
- Shift report is automatically generated on close

---

## Offline Mode

### Architecture

```
┌─────────────────────┐     ┌─────────────────┐
│   POS Application   │     │  Laravel API     │
│                     │     │                  │
│  ┌──────────────┐   │     │                  │
│  │ Zustand      │   │ ──► │  POST /orders    │
│  │ (Active Cart)│   │     │                  │
│  └──────────────┘   │     └─────────┬────────┘
│                     │               │
│  ┌──────────────┐   │     ┌─────────▼────────┐
│  │ IndexedDB    │   │     │  PostgreSQL      │
│  │ (Dexie.js)   │   │     │                  │
│  │              │   │     └──────────────────┘
│  │ - products   │   │
│  │ - pending_   │   │
│  │   orders     │   │
│  │ - customers  │   │
│  │ - sync_queue │   │
│  └──────────────┘   │
│                     │
│  ┌──────────────┐   │
│  │ Service      │   │
│  │ Worker       │   │
│  │ (Workbox)    │   │
│  └──────────────┘   │
└─────────────────────┘
```

### Dexie.js Schema

```typescript
import Dexie from 'dexie';

class POSDatabase extends Dexie {
  products!: Table<CachedProduct>;
  pendingOrders!: Table<PendingOrder>;
  customers!: Table<CachedCustomer>;
  syncQueue!: Table<SyncQueueItem>;

  constructor() {
    super('callme-pos');
    this.version(1).stores({
      products: 'id, sku, barcode, name, category_id, *tags',
      pendingOrders: '++id, status, created_at',
      customers: 'id, phone, email',
      syncQueue: '++id, type, status, created_at',
    });
  }
}
```

### Sync Strategy

1. **Product Cache:** Full product catalog synced on shift open and periodically refreshed
2. **Pending Orders:** Offline orders stored in IndexedDB
3. **Sync Queue:** Failed API calls queued for retry
4. **Sync on Reconnect:** Automatic sync when connectivity restored

```typescript
// Sync flow
async function syncPendingOrders() {
  const pending = await db.pendingOrders
    .where('status')
    .equals('pending')
    .toArray();
  
  for (const order of pending) {
    try {
      await api.pos.createOrder(order);
      await db.pendingOrders.update(order.id, { status: 'synced' });
    } catch (error) {
      await db.syncQueue.add({
        type: 'order',
        data: order,
        status: 'failed',
        retries: 0,
        created_at: new Date(),
      });
    }
  }
}

// Listen for connectivity
window.addEventListener('online', () => {
  syncPendingOrders();
  syncInventoryUpdates();
});
```

### Offline Capabilities

| Feature | Online | Offline |
|---------|:------:|:-------:|
| Browse products | ✅ | ✅ (cached) |
| Search products | ✅ | ✅ (local) |
| Scan barcode | ✅ | ✅ (local lookup) |
| Add to cart | ✅ | ✅ |
| Apply discount | ✅ | ✅ |
| Cash payment | ✅ | ✅ |
| Card payment | ✅ | ❌ |
| Print receipt | ✅ | ✅ |
| Customer lookup | ✅ | ✅ (cached) |
| Real-time stock | ✅ | ❌ |
| Process return | ✅ | ❌ |
| Open/Close shift | ✅ | ❌ |

---

## Receipt Generation

### Receipt Template

```
        ╔══════════════════════════╗
        ║       CALL ME            ║
        ║    Tech & Accessories    ║
        ╚══════════════════════════╝
        
        123 Main Street
        City, State 12345
        Tel: (555) 123-4567
        
        ──────────────────────────
        Receipt #: POS-20260303-001
        Date: 2026-03-03 14:30:22
        Cashier: John Doe
        Terminal: POS-01
        ──────────────────────────
        
        iPhone 15 Pro Max
          128GB Space Black
          1 × $1,199.00    $1,199.00
        
        Samsung Charger 25W
          USB-C
          2 × $24.99          $49.98
        
        ──────────────────────────
        Subtotal:          $1,248.98
        Tax (10%):           $124.90
        ──────────────────────────
        TOTAL:             $1,373.88
        ──────────────────────────
        
        Payment: CASH
        Tendered:          $1,400.00
        Change:               $26.12
        
        ──────────────────────────
        Customer: Jane Smith
        Phone: (555) 987-6543
        
        Thank you for shopping
        at Call Me!
        
        Returns accepted within
        14 days with receipt.
        
        ──────────────────────────
        [BARCODE: POS-20260303-001]
```

### Print Methods

1. **Thermal Printer:** Direct print via `react-to-print` (USB/Bluetooth thermal printer through browser)
2. **PDF Receipt:** Generate PDF via `jsPDF` for email or digital receipt
3. **Screen Display:** Show receipt on screen for customer to snap photo

---

## Barcode Scanner Integration

### Input Methods

1. **USB Barcode Scanner:** Emulates keyboard, listens for rapid keystroke patterns
2. **Camera Scanner:** Uses `html5-qrcode` for camera-based scanning
3. **Manual Entry:** Type barcode/SKU directly

### USB Scanner Detection

```typescript
// Hook to detect USB barcode scanner input
function useBarcodeScanner(onScan: (code: string) => void) {
  const [buffer, setBuffer] = useState('');
  const timeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // USB scanners type very fast
      clearTimeout(timeoutRef.current);
      
      if (e.key === 'Enter' && buffer.length > 3) {
        onScan(buffer);
        setBuffer('');
        return;
      }
      
      if (e.key.length === 1) {
        setBuffer(prev => prev + e.key);
      }
      
      // Reset buffer if typing speed is human-like
      timeoutRef.current = setTimeout(() => {
        setBuffer('');
      }, 50); // Scanners type within 50ms
    };

    window.addEventListener('keypress', handleKeyPress);
    return () => window.removeEventListener('keypress', handleKeyPress);
  }, [buffer, onScan]);
}
```

### Camera Scanner

```typescript
// Camera barcode scanning component
<BarcodeScanner
  onScan={(code) => {
    playBeepSound();
    addProductByBarcode(code);
  }}
  formats={['EAN_13', 'EAN_8', 'UPC_A', 'UPC_E', 'CODE_128', 'QR_CODE']}
  scanDelay={300}
/>
```

---

## Real-Time Sync

### WebSocket Channels

```typescript
// POS listens for real-time events
echo.private(`pos.terminal.${terminalId}`)
  .listen('InventoryUpdated', (e) => {
    // Update local product stock counts
    updateLocalStock(e.product_id, e.variant_id, e.new_quantity);
  })
  .listen('PriceUpdated', (e) => {
    // Update local product prices
    updateLocalPrice(e.product_id, e.variant_id, e.new_price);
  })
  .listen('ProductDeactivated', (e) => {
    // Remove product from local cache
    removeFromLocalCache(e.product_id);
  })
  .listen('ForceSync', (e) => {
    // Admin triggered full sync
    fullProductSync();
  });

echo.private('pos.global')
  .listen('AnnouncementBroadcast', (e) => {
    showAnnouncement(e.message);
  });
```

---

## Localization & Feature Toggles

### Localization (AR/EN)

POS uses the same `next-intl` setup as the web store:

```typescript
// i18n/routing.ts — same pattern as callme-front
import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['en', 'ar'],
  defaultLocale: 'en',
});
```

**Key POS-specific translations:**

```json
// messages/en.json (POS-specific keys)
{
  "pos": {
    "terminal": "Terminal",
    "terminalId": "Terminal #{id}",
    "openShift": "Open Shift",
    "closeShift": "Close Shift",
    "shiftOpen": "Shift Open",
    "shiftClosed": "Shift Closed",
    "shiftDuration": "Shift Duration",
    "startingCash": "Starting Cash",
    "endingCash": "Ending Cash",
    "expectedCash": "Expected Cash",
    "cashDifference": "Difference",
    "cashIn": "Cash In",
    "cashOut": "Cash Out",
    "cashInAmount": "Cash In Amount",
    "cashOutAmount": "Cash Out Amount",
    "cashInReason": "Reason for Cash In",
    "cashOutReason": "Reason for Cash Out",
    "subtotal": "Subtotal",
    "tax": "Tax",
    "discount": "Discount",
    "total": "Total",
    "charge": "Charge",
    "hold": "Hold",
    "recall": "Recall",
    "return": "Return",
    "receipt": "Receipt",
    "printReceipt": "Print Receipt",
    "emailReceipt": "Email Receipt",
    "noReceipt": "No Receipt",
    "offlineMode": "Offline Mode",
    "onlineMode": "Online",
    "syncPending": "{count, plural, =0 {All synced} one {# order pending sync} other {# orders pending sync}}",
    "syncing": "Syncing...",
    "syncComplete": "Sync Complete",
    "syncFailed": "Sync Failed - Will retry",
    "productSearch": "Search products...",
    "scanBarcode": "Scan Barcode",
    "scanCamera": "Camera Scan",
    "noProductFound": "No product found for barcode: {code}",
    "addCustomer": "Add Customer",
    "walkInCustomer": "Walk-in Customer",
    "selectCustomer": "Select Customer",
    "orderNotes": "Order Notes",
    "orderNotesHint": "Add notes for this order...",
    "heldOrders": "Held Orders",
    "noHeldOrders": "No held orders",
    "recallOrder": "Recall Order",
    "deleteHeld": "Delete Held Order",
    "paymentTitle": "Payment",
    "paymentCash": "Cash",
    "paymentCard": "Card",
    "paymentSplit": "Split Payment",
    "cashReceived": "Cash Received",
    "changeDue": "Change Due",
    "processingPayment": "Processing...",
    "paymentSuccess": "Payment Successful!",
    "paymentFailed": "Payment Failed",
    "newSale": "New Sale",
    "returnTitle": "Process Return",
    "returnReason": "Return Reason",
    "returnReasonHint": "Select or enter a reason...",
    "returnItems": "Select Items to Return",
    "returnQty": "Return Qty",
    "returnRefundMethod": "Refund Method",
    "returnRefundCash": "Cash Refund",
    "returnRefundCard": "Card Refund",
    "returnRefundStore": "Store Credit",
    "returnProcessed": "Return Processed",
    "orderLookup": "Order Lookup",
    "enterOrderNumber": "Enter Order #",
    "denominations": "Denominations",
    "count": "Count",
    "amount": "Amount",
    "shiftReport": "Shift Report",
    "totalSales": "Total Sales",
    "totalReturns": "Total Returns",
    "totalCashPayments": "Cash Payments",
    "totalCardPayments": "Card Payments",
    "orderCount": "Orders",
    "averageOrder": "Average Order",
    "shiftHistory": "Shift History",
    "cashManagement": "Cash Management",
    "quickAmount": "Quick Amount",
    "exact": "Exact",
    "clear": "Clear",
    "allProducts": "All Products",
    "category": "Category",
    "inStock": "In Stock",
    "lowStockWarning": "Low Stock: {count} left",
    "outOfStock": "Out of Stock",
    "priceOverride": "Price Override",
    "manualDiscount": "Manual Discount",
    "percentDiscount": "% Discount",
    "fixedDiscount": "Fixed Discount",
    "applyDiscount": "Apply Discount",
    "removeDiscount": "Remove Discount",
    "itemDiscount": "Item Discount",
    "orderDiscount": "Order Discount",
    "pinRequired": "Enter PIN to continue",
    "pinInvalid": "Invalid PIN",
    "loggedInAs": "Logged in as {name}",
    "switchUser": "Switch User",
    "connectionLost": "Connection lost. Working offline.",
    "connectionRestored": "Connection restored. Syncing..."
  }
}
```

```json
// messages/ar.json (POS-specific keys)
{
  "pos": {
    "terminal": "نقطة البيع",
    "terminalId": "نقطة بيع #{id}",
    "openShift": "فتح وردية",
    "closeShift": "إغلاق وردية",
    "shiftOpen": "الوردية مفتوحة",
    "shiftClosed": "الوردية مغلقة",
    "shiftDuration": "مدة الوردية",
    "startingCash": "النقد الأولي",
    "endingCash": "النقد النهائي",
    "expectedCash": "النقد المتوقع",
    "cashDifference": "الفرق",
    "cashIn": "إيداع نقدي",
    "cashOut": "سحب نقدي",
    "cashInAmount": "مبلغ الإيداع",
    "cashOutAmount": "مبلغ السحب",
    "cashInReason": "سبب الإيداع",
    "cashOutReason": "سبب السحب",
    "subtotal": "المجموع الفرعي",
    "tax": "الضريبة",
    "discount": "الخصم",
    "total": "الإجمالي",
    "charge": "تحصيل",
    "hold": "تعليق",
    "recall": "استرجاع",
    "return": "مرتجع",
    "receipt": "إيصال",
    "printReceipt": "طباعة الإيصال",
    "emailReceipt": "إرسال الإيصال",
    "noReceipt": "بدون إيصال",
    "offlineMode": "وضع عدم الاتصال",
    "onlineMode": "متصل",
    "syncPending": "{count, plural, =0 {تمت المزامنة} one {طلب واحد في الانتظار} two {طلبان في الانتظار} few {# طلبات في الانتظار} many {# طلباً في الانتظار} other {# طلب في الانتظار}}",
    "syncing": "جاري المزامنة...",
    "syncComplete": "تمت المزامنة",
    "syncFailed": "فشلت المزامنة - ستتم المحاولة لاحقاً",
    "productSearch": "البحث عن منتجات...",
    "scanBarcode": "مسح الباركود",
    "scanCamera": "مسح بالكاميرا",
    "noProductFound": "لم يتم العثور على منتج للباركود: {code}",
    "addCustomer": "إضافة عميل",
    "walkInCustomer": "عميل زائر",
    "selectCustomer": "اختيار عميل",
    "orderNotes": "ملاحظات الطلب",
    "orderNotesHint": "أضف ملاحظات لهذا الطلب...",
    "heldOrders": "الطلبات المعلقة",
    "noHeldOrders": "لا توجد طلبات معلقة",
    "recallOrder": "استرجاع طلب",
    "deleteHeld": "حذف الطلب المعلق",
    "paymentTitle": "الدفع",
    "paymentCash": "نقداً",
    "paymentCard": "بطاقة",
    "paymentSplit": "دفع مقسم",
    "cashReceived": "المبلغ المستلم",
    "changeDue": "المبلغ المتبقي",
    "processingPayment": "جاري المعالجة...",
    "paymentSuccess": "تم الدفع بنجاح!",
    "paymentFailed": "فشل الدفع",
    "newSale": "بيع جديد",
    "returnTitle": "معالجة المرتجع",
    "returnReason": "سبب الإرجاع",
    "returnReasonHint": "اختر أو أدخل السبب...",
    "returnItems": "اختر العناصر المراد إرجاعها",
    "returnQty": "كمية الإرجاع",
    "returnRefundMethod": "طريقة الاسترداد",
    "returnRefundCash": "استرداد نقدي",
    "returnRefundCard": "استرداد على البطاقة",
    "returnRefundStore": "رصيد متجر",
    "returnProcessed": "تمت معالجة المرتجع",
    "orderLookup": "البحث عن طلب",
    "enterOrderNumber": "أدخل رقم الطلب",
    "denominations": "الفئات النقدية",
    "count": "العدد",
    "amount": "المبلغ",
    "shiftReport": "تقرير الوردية",
    "totalSales": "إجمالي المبيعات",
    "totalReturns": "إجمالي المرتجعات",
    "totalCashPayments": "المدفوعات النقدية",
    "totalCardPayments": "المدفوعات بالبطاقة",
    "orderCount": "الطلبات",
    "averageOrder": "متوسط الطلب",
    "shiftHistory": "سجل الورديات",
    "cashManagement": "إدارة النقد",
    "quickAmount": "مبلغ سريع",
    "exact": "المبلغ بالضبط",
    "clear": "مسح",
    "allProducts": "جميع المنتجات",
    "category": "القسم",
    "inStock": "متوفر",
    "lowStockWarning": "مخزون منخفض: بقي {count}",
    "outOfStock": "نفد من المخزون",
    "priceOverride": "تعديل السعر",
    "manualDiscount": "خصم يدوي",
    "percentDiscount": "خصم %",
    "fixedDiscount": "خصم ثابت",
    "applyDiscount": "تطبيق الخصم",
    "removeDiscount": "إزالة الخصم",
    "itemDiscount": "خصم على المنتج",
    "orderDiscount": "خصم على الطلب",
    "pinRequired": "أدخل رمز PIN للمتابعة",
    "pinInvalid": "رمز PIN غير صحيح",
    "loggedInAs": "مسجل الدخول كـ {name}",
    "switchUser": "تبديل المستخدم",
    "connectionLost": "انقطع الاتصال. العمل في وضع عدم الاتصال.",
    "connectionRestored": "تم استعادة الاتصال. جاري المزامنة..."
  }
}
```

**RTL for POS:** The terminal grid, receipt layout, and keyboard shortcuts remain functional in RTL. Number pad stays LTR.

### Feature Toggle Consumption

POS checks feature toggles to conditionally enable:

```typescript
// hooks/useFeature.ts
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export function useFeature(key: string): boolean {
  const { data } = useQuery({
    queryKey: ['features'],
    queryFn: () => api.get('/features', { params: { app: 'pos' } }),
    staleTime: 5 * 60 * 1000,
  });
  return data?.data?.find((f: any) => f.key === key)?.is_enabled ?? false;
}

// Usage:
// const showTax = useFeature('taxes');
// const showBarcode = useFeature('barcode_scanner');
// const offlineEnabled = useFeature('pos_offline');
```

| Feature Toggle | POS Impact |
|---------------|------------|
| `taxes` | Show/hide tax line in cart |
| `barcode_scanner` | Show/hide scan button |
| `pos_offline` | Enable/disable offline mode |
| `coupons` | Show/hide discount input |

---

## Currency in POS

### Dual Currency Display

POS terminals in Syria commonly display prices in both USD and SYR. The POS supports:

```typescript
// hooks/usePOSCurrency.ts
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export function usePOSCurrency() {
  const { data: rates } = useQuery({
    queryKey: ['pos-rates'],
    queryFn: () => api.get('/currencies/rates', { params: { base: 'USD', targets: 'SYR' } }),
    staleTime: 5 * 60 * 1000,
    refetchInterval: 5 * 60 * 1000, // auto-refresh every 5 min
  });

  const rate = rates?.data?.rates?.SYR?.rate ?? 14500;
  const buyRate = rates?.data?.rates?.SYR?.buy_rate;
  const sellRate = rates?.data?.rates?.SYR?.sell_rate;

  const toSYR = (usd: number) => Math.round(usd * rate);
  const toUSD = (syr: number) => +(syr / rate).toFixed(2);

  const formatSYR = (amount: number) =>
    `${amount.toLocaleString()} \u0644.\u0633`;
  const formatUSD = (amount: number) =>
    `$${amount.toFixed(2)}`;

  return { rate, buyRate, sellRate, toSYR, toUSD, formatSYR, formatUSD };
}
```

### POS Cart Display

```tsx
// In the POS cart panel — dual currency view
const { toSYR, formatSYR, formatUSD, rate } = usePOSCurrency();

<div className="border-t pt-3 space-y-1">
  <div className="flex justify-between text-lg font-bold">
    <span>Total</span>
    <div className="text-right">
      <div>{formatUSD(cart.total)}</div>
      <div className="text-sm text-muted-foreground">
        ≈ {formatSYR(toSYR(cart.total))}
      </div>
    </div>
  </div>
  <div className="text-xs text-muted-foreground">
    Rate: 1 USD = {rate.toLocaleString()} SYR
  </div>
</div>
```

### POS Cash Payment in SYR

When customer pays in SYR:

```typescript
// Scenario: Total is $20 USD, customer pays in SYR
const totalUSD = 20;
const totalSYR = toSYR(totalUSD);         // 290,000 SYR
const cashReceivedSYR = 300000;            // Customer gives 300,000 SYR
const changeSYR = cashReceivedSYR - totalSYR; // 10,000 SYR change
// Receipt shows both currencies
```

### POS Receipt Currency

Receipts display:
- Product prices in base currency (USD)
- Total in both USD and SYR
- Exchange rate used
- Payment received in customer’s currency
- Change due in customer’s currency

---

## Implementation Tasks

### Phase 1: Foundation & Project Setup

- [ ] Initialize Next.js 16 project at `callme-pos/` with App Router (`app/` directory) and TypeScript strict mode
- [ ] Configure Tailwind CSS 4 with POS-specific design tokens: touch-target sizing (`min-h-12`), dense spacing, monospace font for prices, high-contrast palette for terminal readability
- [ ] Create `POSLayout` component (`app/layout.tsx`): full-screen layout with no scrolling, header bar (shift status, user, clock, connection indicator), main area split into product grid (left 60%) and cart panel (right 40%)
- [ ] Auth integration: `PinLoginScreen` component with numeric keypad for PIN entry, fallback to email/password form; call `POST /auth/pos-login` (PIN) or `POST /auth/login` (password); store JWT in memory (not localStorage for security)
- [ ] Create Zustand stores: `useCartStore` (items, addItem, removeItem, updateQty, applyDiscount, clearCart, holdOrder, recallOrder), `useShiftStore` (currentShift, openShift, closeShift, cashMovements), `useAuthStore` (user, terminal, login, logout, switchUser), `usePOSSettingsStore` (locale, printerConfig, soundEnabled)
- [ ] Configure TanStack Query with `QueryClientProvider`, defaults: `staleTime: 2 * 60 * 1000`, `retry: 2`, global error handler showing toast
- [ ] Create API client (`lib/api.ts`): Axios instance with base URL from `NEXT_PUBLIC_API_URL`, JWT interceptor, offline request queuing
- [ ] Create `Dockerfile` (Node 22 Alpine, multi-stage build) and `docker-compose.yml` service entry on port 3002
- [ ] Build touch-optimized base components in `components/ui/`: `POSButton` (large tap target 48px+), `NumPad`, `POSDialog` (full-screen on mobile), `POSToast`, `POSInput` (large font), `POSCard`
- [ ] Configure environment variables: `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_WS_URL`, `NEXT_PUBLIC_TERMINAL_ID`, `NEXT_PUBLIC_DEFAULT_LOCALE`

**Tests:**
- [ ] **Unit/Vitest:** Test each Zustand store action (addItem, removeItem, updateQty, clearCart, holdOrder, recallOrder; openShift, closeShift; login, logout)
- [ ] **Unit/Vitest:** Test API client interceptors (JWT attachment, error transformation, offline queue)
- [ ] **Component/RTL:** Render `PinLoginScreen`, simulate PIN entry via keypad clicks, verify `POST /auth/pos-login` called with correct PIN
- [ ] **Component/RTL:** Render `POSLayout`, verify header, product grid area, and cart panel are present
- [ ] **E2E/Playwright:** Full login flow — enter PIN → verify terminal loads with shift status

### Phase 2: Core Terminal & Cart

- [ ] `ProductGrid` component: CSS Grid (4-6 columns responsive), virtual scrolling for large catalogs using `@tanstack/react-virtual`, product cards with lazy-loaded images via `next/image`
- [ ] `CategoryBar` component: horizontal scrollable tab bar with `allProducts` + categories from `GET /categories?type=pos`; touch-swipeable; active category highlighted
- [ ] `ProductCard` component: product image (80×80 thumbnail), name (2-line truncate), price (`formatUSD` + `formatSYR`), stock badge (green = in stock, yellow = low, red = out); `onClick` → add to cart or open `VariantSelector` if product has variants
- [ ] `ProductSearch` component: debounced (`300ms`) text input at top of product grid; filters products client-side from cached list; barcode icon button to trigger scanner; clear button
- [ ] `CartPanel` component: scrollable list of `CartItem` components, subtotal/tax/discount/total summary at bottom, action buttons (Hold, Charge, Clear)
- [ ] `CartItem` component: product name, variant label, unit price, qty controls (`QuantityEditor`), line total, swipe-to-remove gesture, tap item to open `ItemOptionsSheet` (discount, notes, remove)
- [ ] `QuantityEditor` component: minus/plus buttons with long-press for fast increment, direct numeric input on tap of quantity number, min=1
- [ ] `VariantSelector` dialog: triggered when adding a product with variants; grid of variant options (size, color); fetch from `GET /products/{id}/variants`; select variant → add to cart with variant info
- [ ] Discount system: `DiscountDialog` component with tabs for Percentage / Fixed Amount / Coupon Code; `applyItemDiscount(itemId, type, value)` and `applyOrderDiscount(type, value)` in `useCartStore`; visual indicators on discounted items (strikethrough original price)
- [ ] `CouponDialog` component: enter coupon code → `POST /coupons/validate` → apply returned discount; show error toast if invalid
- [ ] `CustomerSelector` dialog: search customers by name/phone via `GET /customers?search=`; select customer → attach to order; "Walk-in Customer" default option; show loyalty points if applicable
- [ ] `OrderNotes` component: expandable text area at bottom of cart; stored in `useCartStore`; submitted with order
- [ ] Hold / Recall: `useCartStore.holdOrder()` saves current cart + customer to `heldOrders[]` with timestamp; `HeldOrdersSheet` lists held orders with customer name + total + time held; tap to recall, swipe to delete

**Tests:**
- [ ] **Unit/Vitest:** `useCartStore` — add item, update qty, remove item, apply item discount (percentage + fixed), apply order discount, hold order, recall order, clear cart; verify subtotal/tax/total calculations
- [ ] **Unit/Vitest:** `useCartStore` — add variant item, ensure variant ID and attributes stored correctly
- [ ] **Component/RTL:** Render `ProductGrid` with mock products, verify cards rendered with correct name/price/stock
- [ ] **Component/RTL:** Render `ProductSearch`, type search term, verify product list filters after debounce
- [ ] **Component/RTL:** Render `CartPanel` with items, click +/- buttons, verify qty updates and total recalculates
- [ ] **Component/RTL:** Render `VariantSelector` with mock variants, select variant, verify `addItem` called with variant info
- [ ] **Component/RTL:** Render `DiscountDialog`, apply 10% discount, verify item price shows strikethrough and new total
- [ ] **Component/RTL:** Render `HeldOrdersSheet` with held orders, tap to recall, verify cart populated
- [ ] **E2E/Playwright:** Browse products → search → add to cart → change qty → apply discount → charge flow
- [ ] **E2E/Playwright:** Add items → hold order → start new sale → recall held order → verify cart restored

### Phase 3: Payment Processing

- [ ] `PaymentDialog` component: full-screen overlay showing order summary at top (items count, total), payment method tabs (Cash / Card / Split), dynamic content area below based on selected method
- [ ] `CashPayment` component: display total due prominently; `NumPad` for entering cash received; quick-amount buttons ($5, $10, $20, $50, $100, Exact); real-time change calculation displayed below; `Charge` button enabled only when cashReceived >= total
- [ ] `CardPayment` component: integrate with Stripe Terminal SDK (`@stripe/terminal-js`); reader status indicator (connected / disconnected / processing); "Tap, Insert, or Swipe" instruction display; handle `payment_intent` lifecycle (create → collect → process → capture); error handling for declined/timeout
- [ ] `SplitPayment` component: two-panel layout — assign partial amount to Cash and remainder to Card (or vice versa); each panel has its own input; validation that sum equals total
- [ ] `PaymentSuccessScreen` component: success animation (checkmark), receipt options (Print / Email / No Receipt), `New Sale` button to reset terminal; auto-dismiss after 10 seconds if no action
- [ ] Order submission: `POST /orders` with payload `{ items, customer_id, discounts, notes, payments: [{ method, amount, currency, reference }], terminal_id, shift_id }`; handle 201 (success), 422 (validation), 500 (server error)
- [ ] `SYRCashPayment` support: when customer pays in SYR, enter amount in SYR numpad; `usePOSCurrency().toUSD()` to convert and verify covers total; change calculated and displayed in SYR

**Tests:**
- [ ] **Unit/Vitest:** Change calculation: total=$15.50, cashReceived=$20 → change=$4.50; total=$10, exact → change=$0
- [ ] **Unit/Vitest:** Split payment validation: total=$50, cash=$30, card=$20 → valid; cash=$30, card=$10 → invalid (sum ≠ total)
- [ ] **Unit/Vitest:** SYR cash payment: total=20 USD, rate=14500, cashReceivedSYR=300000 → changeSYR=10000
- [ ] **Component/RTL:** Render `CashPayment` with total=$25; click quick-amount $50; verify change shows $25; verify Charge button enabled
- [ ] **Component/RTL:** Render `PaymentSuccessScreen`; verify receipt option buttons rendered; click "Print Receipt" → verify print handler called
- [ ] **E2E/Playwright:** Full payment flow — add items → charge → cash payment → enter amount → confirm → success screen → new sale
- [ ] **E2E/Playwright:** Split payment flow — assign $15 cash + $10 card → complete both → success

### Phase 4: Shift Management

- [ ] `OpenShiftDialog` component: form with starting cash amount input (NumPad), optional denomination breakdown table (bills × count = amount per denomination), notes field; submit → `POST /shifts` with `{ terminal_id, starting_cash, denominations, opened_by }`; on success store in `useShiftStore`
- [ ] `CloseShiftDialog` component: cash counting form with denomination table (each bill type × count); auto-calculate total counted; display expected cash (starting + cash sales - cash refunds + cashIn - cashOut); difference display (over/short, highlighted red if mismatch > threshold); notes field; submit → `PUT /shifts/{id}/close` with `{ ending_cash, denominations, notes }`
- [ ] `ShiftSummaryReport` component: displayed after closing shift — total sales count, total revenue, breakdown by payment method (cash / card), total returns, total discounts given, cash movements (in/out), starting vs ending cash, difference, hourly sales chart (simple bar chart)
- [ ] `ShiftIndicator` component (header): green dot + "Shift Open" when active, time elapsed, cashier name; red dot + "No Shift" when closed; click to view current shift details
- [ ] `CashMovementDialog` component: for mid-shift cash in/out; amount input + reason dropdown (petty cash, float adjustment, bank deposit, other) + custom reason text; submit → `POST /shifts/{id}/cash-movements` with `{ type: 'in'|'out', amount, reason }`
- [ ] `ShiftHistoryPage` component: table of past shifts with date, cashier, duration, total sales, cash difference; click row → view full shift report; accessible from POS settings menu
- [ ] Block terminal operations if no shift is open: `useShiftGuard()` hook wraps terminal, shows `OpenShiftDialog` if `useShiftStore.currentShift` is null

**Tests:**
- [ ] **Unit/Vitest:** `useShiftStore` — openShift sets currentShift, closeShift clears it, addCashMovement updates cash total
- [ ] **Unit/Vitest:** Denomination calculation: 5×$100 + 3×$50 + 10×$20 + 5×$10 = $900
- [ ] **Unit/Vitest:** Cash difference: expected=$500, counted=$485 → difference=-$15 (short)
- [ ] **Component/RTL:** Render `OpenShiftDialog`, enter starting cash, submit, verify `POST /shifts` called with correct payload
- [ ] **Component/RTL:** Render `CloseShiftDialog` with mock shift data, fill denominations, verify auto-calculated total and difference display
- [ ] **Component/RTL:** Render `ShiftIndicator` with active shift → shows green dot + time; without shift → shows red dot
- [ ] **E2E/Playwright:** Open shift → process sales → cash in → close shift → verify summary matches expectations
- [ ] **E2E/Playwright:** Attempt to process sale without open shift → verify blocked and shift dialog appears

### Phase 5: Receipt & Barcode Scanner

- [ ] `ReceiptTemplate` component: structured layout matching 80mm thermal paper width — store header (logo, name, address, phone), receipt number + date, cashier name, items table (name, qty, unit price, total), subtotal/discount/tax/total, payment method + amount tendered + change, dual currency totals (USD + SYR with rate), footer (thank you message, exchange policy, store URL)
- [ ] Thermal printer integration using `react-to-print`: `usePrintReceipt()` hook wraps `ReceiptTemplate` in hidden div, triggers `window.print()` with thermal-printer-compatible CSS (`@media print` with 80mm width, no margins, monospace font)
- [ ] PDF receipt generation using `jsPDF`: `generateReceiptPDF(order)` function creates PDF matching thermal layout; used for email receipts and customer-facing review
- [ ] `ReceiptPreviewDialog` component: shows `ReceiptTemplate` in a dialog with buttons: Print, Email to Customer (input email), Download PDF, Close
- [ ] `ReceiptOptionsSheet` component (post-payment): quick action sheet — Print Receipt / Email Receipt / No Receipt; default action configurable in POS settings
- [ ] USB barcode scanner integration: `useBarcodeScanner()` hook listens for rapid keypress sequences (chars arriving <50ms apart) ending with Enter; extracts barcode string; calls `GET /products?barcode={code}`; if found → add to cart; if not → show `noProductFound` toast with scanned code
- [ ] Camera barcode scanner: `CameraScannerDialog` using `@aspect-software/barcode-reader` or `html5-qrcode`; opens device camera, continuously scans for barcodes; on detection → lookup product → add to cart → close dialog; supports Code128, EAN-13, UPC-A, QR
- [ ] Audio feedback: `useSoundEffects()` hook — beep on successful scan, error sound on failed scan, cash register sound on payment success; sounds configurable (on/off) in POS settings; use `Howler.js` or Web Audio API

**Tests:**
- [ ] **Unit/Vitest:** `useBarcodeScanner` — simulate rapid keypresses "1234567890\n" → verify barcode "1234567890" extracted; slow keypresses → ignored
- [ ] **Unit/Vitest:** `generateReceiptPDF` — pass mock order, verify PDF blob created with correct page dimensions
- [ ] **Component/RTL:** Render `ReceiptTemplate` with mock order data, verify store name, items, totals, dual currency all rendered
- [ ] **Component/RTL:** Render `ReceiptPreviewDialog`, click Print → verify `window.print` called; click Email → verify email input shown
- [ ] **Component/RTL:** Render `ReceiptOptionsSheet`, select "No Receipt" → verify dialog closes without printing
- [ ] **E2E/Playwright:** Mock barcode input → product found → added to cart → verify cart item
- [ ] **E2E/Playwright:** Complete sale → receipt options → click Print → verify print dialog triggered

### Phase 6: Offline Mode & PWA

- [ ] Setup Dexie.js (`lib/db.ts`): define IndexedDB schema with tables: `products` (id, barcode, name, price, stock, category_id, variants, image_url), `categories` (id, name, sort_order), `pendingOrders` (id, payload, created_at, status, retries, error), `shifts` (id, data), `settings` (key, value)
- [ ] Product caching on shift open: `useCacheProducts()` hook calls `GET /products?per_page=all&fields=id,barcode,name,price,stock,category_id,variants,image_url` and bulk-inserts into Dexie `products` table; shows progress indicator during initial cache
- [ ] Offline product browsing: when offline, `useProducts()` hook falls back to Dexie query instead of API; `useLiveQuery` from Dexie for reactive updates; search uses Dexie `.where('name').startsWithIgnoreCase()` or `.filter()`
- [ ] Offline order creation: when `navigator.onLine === false`, `POST /orders` is intercepted; order payload saved to `pendingOrders` table with `status: 'pending'`; optimistic success shown to cashier; order number generated client-side with prefix `OFF-`
- [ ] Sync queue: `SyncService` class manages `pendingOrders`; on reconnect, processes queue FIFO; for each order: attempt `POST /orders`, on success → mark `status: 'synced'` + delete; on failure → increment `retries`, if retries > 5 → mark `status: 'failed'` for manual review
- [ ] Auto-sync on reconnect: `useOnlineStatus()` hook listens for `online`/`offline` events; on `online` → trigger `SyncService.processQueue()`; show toast "Connection restored. Syncing..."
- [ ] Service Worker with Workbox (`next-pwa`): precache app shell, cache API responses (products, categories) with stale-while-revalidate strategy; skip caching auth/order endpoints
- [ ] PWA manifest (`public/manifest.json`): `name: "Call Me POS"`, `display: "standalone"`, `orientation: "landscape"`, POS-specific icon set (192×512), `theme_color` matching POS header
- [ ] `ConnectionIndicator` component (header): green dot "Online" / red dot "Offline Mode" with pulse animation; tooltip shows last sync time
- [ ] `SyncStatusIndicator` component (header): shows pending order count badge; click to open `SyncQueueSheet` listing pending/failed orders with retry/delete actions

**Tests:**
- [ ] **Unit/Vitest:** `SyncService` — add order to queue, process on reconnect, verify `POST /orders` called; retry logic (fail 3 times then succeed on 4th)
- [ ] **Unit/Vitest:** `SyncService` — order exceeds max retries → status set to 'failed'
- [ ] **Unit/Vitest:** Dexie product cache — bulk insert 1000 products, query by barcode, query by category, search by name
- [ ] **Unit/Vitest:** Offline order numbering — verify `OFF-` prefix and sequential IDs
- [ ] **Component/RTL:** Render `ConnectionIndicator` with online → green dot; offline → red dot
- [ ] **Component/RTL:** Render `SyncStatusIndicator` with 3 pending → shows badge "3"; click → opens sheet with 3 items
- [ ] **E2E/Playwright:** Go offline (mock) → create order → verify saved locally → go online → verify synced to server
- [ ] **E2E/Playwright:** Offline search — cache products → disconnect → search by name → verify results from Dexie
- [ ] **PWA:** Verify manifest loads correctly, service worker registers, app installable on Chrome/Edge

### Phase 7: Real-Time Updates & Returns

- [ ] WebSocket integration: `useWebSocket()` hook connects to Laravel Reverb at `WS_URL`; subscribe to channels: `pos.terminal.{terminal_id}` (terminal-specific messages), `pos.products` (stock/price updates), `pos.features` (feature toggle updates), `pos.rates` (currency rate updates)
- [ ] Real-time stock updates: listen for `StockUpdated` event on `pos.products` channel; payload `{ product_id, new_stock }`; update Dexie cache + TanStack Query cache; if stock hits 0 for a product in current cart → show warning toast "Item X is now out of stock"
- [ ] Real-time price updates: listen for `PriceUpdated` event; payload `{ product_id, new_price, variant_prices }`; update caches; if product in current cart → show notification "Price updated for X" with option to accept new price or keep current
- [ ] `ReturnDialog` component: full-screen dialog for processing returns; `OrderLookupInput` at top — enter order number → `GET /orders/{number}` → display original order items
- [ ] `ReturnItemSelector` component: list of original order items with checkboxes and return quantity spinners; only show items not already fully returned; real-time refund total calculation
- [ ] `ReturnReasonSelector` component: dropdown with preset reasons (Defective, Wrong Item, Customer Changed Mind, Damaged in Transit, Other) + free-text input for "Other"
- [ ] `RefundMethodSelector` component: radio buttons — Cash Refund / Card Refund / Store Credit; default matches original payment method
- [ ] Return submission: `POST /orders/{id}/returns` with `{ items: [{ product_id, variant_id, qty, reason }], refund_method, refund_amount, notes }`; on success → show confirmation + receipt; if cash refund → record as cash movement on shift
- [ ] `ReturnReceiptTemplate` component: similar to sale receipt but labeled "RETURN / مرتجع", shows returned items, refund method, refund amount

**Tests:**
- [ ] **Unit/Vitest:** WebSocket message handling: receive `StockUpdated` → verify Dexie product stock updated; receive `PriceUpdated` → verify cache updated
- [ ] **Unit/Vitest:** Return refund calculation: 2 of 3 items returned → correct partial refund; full order returned → full refund
- [ ] **Unit/Vitest:** Return with item discount: original item had 10% discount → refund amount reflects discounted price, not original
- [ ] **Component/RTL:** Render `ReturnDialog`, enter order number, mock API returns order, verify items displayed with checkboxes
- [ ] **Component/RTL:** Select 2 of 3 items for return, set qty, verify refund total updates correctly
- [ ] **Component/RTL:** Render `RefundMethodSelector` with original method "Card" → verify Card pre-selected
- [ ] **E2E/Playwright:** Full return flow — lookup order → select items → choose reason → select refund method → submit → verify return receipt
- [ ] **E2E/Playwright:** Real-time stock update — simulate WebSocket message → verify product card stock badge updates

### Phase 8: Polish & UX

- [ ] Touch gesture support: swipe-left on cart item to reveal delete button (using `react-swipeable`); long-press on product card for quick-view; pinch-to-zoom on receipt preview
- [ ] Keyboard shortcuts: `F1` = New Sale, `F2` = Hold Order, `F3` = Recall Order, `F4` = Payment, `F5` = Returns, `F8` = Barcode Scanner, `F10` = Open/Close Shift, `Esc` = Close dialogs, number keys = numpad input; `KeyboardShortcutsHelp` overlay (press `?`); `useKeyboardShortcuts()` hook
- [ ] Responsive design: landscape tablet (1024×768) = side-by-side layout; portrait tablet = stacked layout (products on top, cart bottom half); desktop (1280+) = spacious grid with larger cards; all layouts touch-friendly with minimum 44px tap targets
- [ ] Accessibility: all interactive elements have `aria-label` using `t()` keys; `role="grid"` on product grid with arrow-key navigation; focus management in dialogs (trap focus, return focus on close); screen reader announcements for cart changes, payment status, sync status; high-contrast mode toggle
- [ ] Loading states: `ProductGridSkeleton` (grid of pulsing card placeholders), `CartPanelSkeleton`, `ShiftDialogSkeleton`; skeleton components match exact layout of loaded state
- [ ] Error states: `POSErrorBoundary` wrapping terminal with "Something went wrong" + "Retry" button; API error toasts with retry action; form validation errors inline; network error → automatic offline mode transition
- [ ] Sound effects system: `SoundManager` singleton with sounds: `scan_success.mp3`, `scan_error.mp3`, `payment_success.mp3`, `notification.mp3`; preloaded on app init; volume control in settings; mute toggle in header

**Tests:**
- [ ] **Unit/Vitest:** `useKeyboardShortcuts` — simulate F4 keypress → verify payment handler called; Esc → verify close handler called
- [ ] **Unit/Vitest:** `SoundManager` — play sound, verify Howler.js or Audio API called; mute → verify no sound played
- [ ] **Component/RTL:** Render `ProductGridSkeleton`, verify correct number of skeleton elements
- [ ] **Component/RTL:** Render `POSErrorBoundary` with error state, verify error message and retry button displayed
- [ ] **Accessibility/axe:** Run axe-core on main terminal view → zero violations; verify all buttons have accessible names
- [ ] **Accessibility/axe:** Keyboard-only navigation: Tab through product grid → cart → action buttons → verify logical focus order
- [ ] **E2E/Playwright:** Test keyboard shortcut F4 → payment dialog opens; Esc → closes; F2 → order held
- [ ] **Visual regression:** Screenshot tests for terminal layout at 1024×768, 1280×800, 1920×1080

### Phase 9: Localization & Feature Toggles

- [ ] Install and configure `next-intl`: add `next-intl` package; create `i18n/request.ts` with `getRequestConfig`; wrap app in `NextIntlClientProvider`; create `messages/en.json` and `messages/ar.json` with all POS keys (90+ keys per language as specified in Localization section above)
- [ ] `LocaleSwitcher` component in POS settings: toggle between EN/AR; persist selection in `localStorage` + `usePOSSettingsStore`; apply immediately without page reload using `next-intl` `useRouter` + `usePathname`
- [ ] RTL layout support: Tailwind `dir` attribute on `<html>`; `rtl:` variant for mirrored layouts; product grid remains LTR reading order but flows RTL; cart panel swaps to left side in RTL; receipt template supports RTL text alignment; NumPad remains LTR
- [ ] Localize all POS surfaces: every button label, dialog title, toast message, receipt text, placeholder, and error message uses `t('pos.key')` — no hardcoded strings; verify with ESLint `no-raw-text` rule
- [ ] `DateTimeFormatter` utility: use `Intl.DateTimeFormat` with current locale for shift times, receipt dates, order timestamps; Arabic uses Eastern Arabic numerals option
- [ ] Fetch feature toggles from API: `useFeatureToggles()` hook calls `GET /features?app=pos` on mount; caches in TanStack Query with `staleTime: 5min`; provides `isEnabled(key)` helper
- [ ] Conditionally render based on toggles: `taxes` → show/hide tax line in cart summary; `barcode_scanner` → show/hide scan buttons; `coupons` → show/hide coupon input; `pos_offline` → enable/disable offline mode and service worker; `returns` → show/hide returns button; `split_payment` → show/hide split option
- [ ] Listen for `FeatureToggleUpdated` WebSocket event on `pos.features` channel: on toggle change → invalidate TanStack Query `['features']` → re-render affected components immediately
- [ ] Feature toggle indicator: small icon in POS header settings showing active features count; useful for troubleshooting

**Tests:**
- [ ] **Unit/Vitest:** `useFeatureToggles` — mock API response with toggles, verify `isEnabled('taxes')` returns correct boolean
- [ ] **Unit/Vitest:** `DateTimeFormatter` — format date in EN → "Jan 15, 2025", in AR → "١٥ يناير ٢٠٢٥"
- [ ] **Component/RTL:** Render terminal in AR locale → verify all labels are Arabic, layout direction is RTL, cart panel on left
- [ ] **Component/RTL:** Render cart with `taxes` toggle OFF → verify no tax line; toggle ON → tax line appears
- [ ] **Component/RTL:** Render terminal with `barcode_scanner` OFF → verify scan button hidden
- [ ] **E2E/Playwright:** Switch locale EN→AR → verify full UI translated; switch back AR→EN → verify restored
- [ ] **E2E/Playwright:** Simulate `FeatureToggleUpdated` WebSocket → verify UI updates without page reload
- [ ] **i18n completeness:** Automated test that all keys in `en.json` exist in `ar.json` and vice versa; no missing translations

### Phase 10: Currency in POS

- [ ] `usePOSCurrency()` hook implementation: fetch rates from `GET /currencies/rates?base=USD&targets=SYR`; memoize conversion functions `toSYR(usd)`, `toUSD(syr)`, `formatSYR(amount)` (with `ل.س` suffix and thousands separator), `formatUSD(amount)` (with `$` prefix); expose `rate`, `buyRate`, `sellRate`, `lastUpdated`
- [ ] Dual currency display in cart: each cart item shows price in USD with SYR equivalent below in muted text; subtotal/tax/discount/total all show dual currency; `DualPrice` component: `<DualPrice usd={amount} />` renders both values
- [ ] Exchange rate indicator in POS header: `RateIndicator` component showing `1 USD = 14,500 SYR`; last-updated timestamp; yellow warning if rate is >1 hour old; red warning if >4 hours old
- [ ] Cash payment in SYR mode: `CashPaymentSYR` component — toggle between USD/SYR numpad; when SYR selected, total displays in SYR, numpad inputs SYR, change calculated in SYR; conversion uses current rate
- [ ] Receipt dual currency: `ReceiptTemplate` updated to show totals in both currencies; exchange rate line: "Exchange Rate / سعر الصرف: 1 USD = 14,500 SYR"; payment received and change in customer's payment currency
- [ ] Auto-refresh rates: TanStack Query `refetchInterval: 5 * 60 * 1000` (every 5 minutes); toast notification when rate changes significantly (>2% difference)
- [ ] Listen for `ExchangeRateUpdated` WebSocket event on `pos.rates` channel: immediately update rate in TanStack Query cache; show toast "Exchange rate updated: 1 USD = {newRate} SYR"
- [ ] Admin configurable currencies: fetch POS currency settings from `GET /settings/pos-currencies`; support showing/hiding SYR equivalent; support additional currencies if needed in future
- [ ] Offline rate fallback: cache latest rate in Dexie `settings` table; when offline, use cached rate with visual indicator "Rate from {timestamp}" in amber; log a warning

**Tests:**
- [ ] **Unit/Vitest:** `usePOSCurrency` — toSYR(20) with rate=14500 → 290000; toUSD(290000) → 20; formatSYR(290000) → "290,000 ل.س"; formatUSD(20) → "$20.00"
- [ ] **Unit/Vitest:** Change calculation in SYR: total=20 USD=290,000 SYR, received=300,000 SYR → change=10,000 SYR
- [ ] **Unit/Vitest:** Rate staleness detection: lastUpdated 2 hours ago → warning; 5 hours ago → critical
- [ ] **Component/RTL:** Render `DualPrice` with usd=25 → verify "$25.00" and "≈ 362,500 ل.س" displayed
- [ ] **Component/RTL:** Render `RateIndicator` with fresh rate → green; stale rate → yellow warning badge
- [ ] **Component/RTL:** Render `CashPaymentSYR` → toggle to SYR → enter 300000 → verify change calculated in SYR
- [ ] **E2E/Playwright:** Full sale with SYR payment — total in USD → switch to SYR numpad → enter SYR amount → verify change in SYR → verify receipt shows both currencies
- [ ] **E2E/Playwright:** Simulate `ExchangeRateUpdated` WebSocket with new rate → verify header indicator updates → verify cart recalculates SYR amounts
