# POS App — Comprehensive i18n / Translation Audit

> Generated from a full code review of every page, component, layout, and translation file in `callme-pos/`.

---

## 1. Translation Files

| File | Namespaces | Key Count |
|------|-----------|-----------|
| `messages/en.json` | `common` (17), `auth` (12), `pos` (160) | **189 total** |
| `messages/ar.json` | `common` (17), `auth` (12), `pos` (160) | **189 total** |

Both files have **identical key structures** — no key exists in one but not the other. Arabic translations are present for every key.

### i18n Configuration

| File | Status |
|------|--------|
| `i18n/routing.ts` | OK — `locales: ['en', 'ar'], defaultLocale: 'en'` |
| `i18n/request.ts` | OK — dynamic message import by locale |
| `middleware.ts` | OK — auth check + `createMiddleware` from next-intl |
| `app/[locale]/layout.tsx` | OK — sets `dir="rtl"` for Arabic, `NextIntlClientProvider` |

---

## 2. All Component & Page Files (83 total)

### Pages (17)

| # | File | i18n Status |
|---|------|-------------|
| 1 | `app/[locale]/(auth)/layout.tsx` | OK |
| 2 | `app/[locale]/(auth)/login/page.tsx` | OK |
| 3 | `app/[locale]/(auth)/pin/page.tsx` | OK |
| 4 | `app/[locale]/(pos)/layout.tsx` | OK |
| 5 | `app/[locale]/(pos)/page.tsx` | OK |
| 6 | `app/[locale]/(pos)/orders/page.tsx` | OK |
| 7 | `app/[locale]/(pos)/orders/[id]/page.tsx` | **HARDCODED** — "Back" button text (line ~39) |
| 8 | `app/[locale]/(pos)/orders/held/page.tsx` | OK |
| 9 | `app/[locale]/(pos)/returns/page.tsx` | OK |
| 10 | `app/[locale]/(pos)/inventory/page.tsx` | OK |
| 11 | `app/[locale]/(pos)/reports/page.tsx` | OK |
| 12 | `app/[locale]/(pos)/shift/open/page.tsx` | OK |
| 13 | `app/[locale]/(pos)/shift/close/page.tsx` | OK |
| 14 | `app/[locale]/(pos)/shift/history/page.tsx` | OK |
| 15 | `app/[locale]/(pos)/shift/report/page.tsx` | OK |
| 16 | `app/[locale]/layout.tsx` | OK |
| 17 | `app/manifest.ts` | OK (no user-facing text) |

### Components — POS (40)

| # | File | i18n Status |
|---|------|-------------|
| 1 | `Terminal.tsx` | HARDCODED + LAYOUT |
| 2 | `Cart.tsx` | OK |
| 3 | `ProductGrid.tsx` | OK |
| 4 | `ProductCard.tsx` | OK (minor layout) |
| 5 | `CartItem.tsx` | OK (minor layout) |
| 6 | `CartSummary.tsx` | OK |
| 7 | `SearchBar.tsx` | OK |
| 8 | `CategoryBar.tsx` | OK |
| 9 | `PaymentDialog.tsx` | OK |
| 10 | `CashPayment.tsx` | OK |
| 11 | `CardPayment.tsx` | OK |
| 12 | `SplitPayment.tsx` | OK |
| 13 | `PaymentComplete.tsx` | OK |
| 14 | `NumPad.tsx` | **HARDCODED** |
| 15 | `ChangeCalculator.tsx` | OK |
| 16 | `QuantityEditor.tsx` | OK (no text) |
| 17 | `DualPrice.tsx` | OK (no text) |
| 18 | `CurrencyToggle.tsx` | OK |
| 19 | `ExchangeRateIndicator.tsx` | **HARDCODED** |
| 20 | `BarcodeScanner.tsx` | **HARDCODED** |
| 21 | `DiscountDialog.tsx` | OK |
| 22 | `CouponDialog.tsx` | OK |
| 23 | `HoldOrderDialog.tsx` | OK |
| 24 | `HeldOrders.tsx` | **MISSING KEYS** |
| 25 | `CustomerSelector.tsx` | **SEMANTIC MISUSE** |
| 26 | `OrdersList.tsx` | **MISSING KEYS** |
| 27 | `OrderDetail.tsx` | **MISSING KEYS** |
| 28 | `OrderLookup.tsx` | **MISSING KEYS** (uses `?? 'fallback'` pattern) |
| 29 | `ReturnForm.tsx` | **MISSING KEYS** |
| 30 | `ReturnItemSelector.tsx` | **MISSING KEYS** (uses `?? 'fallback'` pattern) |
| 31 | `Receipt.tsx` | **HARDCODED** |
| 32 | `ReceiptPreview.tsx` | **HARDCODED** |
| 33 | `ReceiptPDF.ts` | **ENTIRELY HARDCODED** (no i18n) |
| 34 | `VariantSelector.tsx` | OK |
| 35 | `InventoryCheck.tsx` | **MISSING KEYS** |
| 36 | `OpenShiftForm.tsx` | **MISSING KEYS** |
| 37 | `CloseShiftForm.tsx` | **MISSING KEYS** |
| 38 | `ShiftReport.tsx` | **MISSING KEYS** |
| 39 | `ShiftSummary.tsx` | **MISSING KEYS** |
| 40 | `ShiftHistory.tsx` | **MISSING KEYS** |
| 41 | `DailySummary.tsx` | **MISSING KEYS** |
| 42 | `CashMovementDialog.tsx` | **MISSING KEYS** |
| 43 | `CashCount.tsx` | **MISSING KEYS** |

### Components — Layout (4)

| # | File | i18n Status |
|---|------|-------------|
| 1 | `POSLayout.tsx` | OK (no text) |
| 2 | `POSHeader.tsx` | OK |
| 3 | `POSNav.tsx` | OK |
| 4 | `ConnectionStatus.tsx` | OK |
| 5 | `SyncStatus.tsx` | OK (no text, only badge count) |

### Components — Auth (2)

| # | File | i18n Status |
|---|------|-------------|
| 1 | `LoginForm.tsx` | OK |
| 2 | `PinLoginForm.tsx` | OK |

---

## 3. Hardcoded Strings (require immediate translation)

### 3.1 Terminal.tsx
| Line | Hardcoded Text | Fix |
|------|---------------|-----|
| ~23 | `` toast.info(`Scanned: ${code}`) `` | Use `t('scannedBarcode', { code })` |
| ~55 | `w-100` fixed width on cart panel | Responsive issue (see §5) |

### 3.2 NumPad.tsx
| Line | Hardcoded Text | Fix |
|------|---------------|-----|
| ~19 | `enterLabel = 'Enter'` (default prop) | Use translation as default |
| ~72 | `"Clear"` button text | Use `t('clear')` — key exists in `pos` namespace |

### 3.3 BarcodeScanner.tsx
| Line | Hardcoded Text | Fix |
|------|---------------|-----|
| ~174 | `'Starting camera...'` | Add key `pos.startingCamera` |
| ~178 | `'Camera permission denied. Please allow camera access in your browser settings.'` | Add key `pos.cameraPermissionDenied` |
| ~180 | `'No camera found. Please connect a camera and try again.'` | Add key `pos.noCameraFound` |
| ~182 | `'Failed to start camera'` | Add key `pos.cameraStartFailed` |
| ~196 | `'Retry'` button text | Use `t('retry')` or `common.retry` |
| ~212 | `'Scanning...'` | Add key `pos.scanning` |
| ~220 | `'Point the camera at a barcode (EAN-13, UPC-A, Code128)'` | Add key `pos.barcodeScanHint` |

### 3.4 ExchangeRateIndicator.tsx
| Line | Hardcoded Text | Fix |
|------|---------------|-----|
| ~func | `'just now'` | Add key `pos.justNow` |
| ~func | `` `${minutes}m ago` `` | Add key `pos.minutesAgo` with interpolation |
| ~func | `` `${hours}h ago` `` | Add key `pos.hoursAgo` with interpolation |
| ~func | `` `${days}d ago` `` | Add key `pos.daysAgo` with interpolation |
| ~func | `'Loading rates…'` used as fallback (invalid `t()` syntax) | Fix: `t('loadingRates')` — key exists |

### 3.5 Receipt.tsx
| Line | Hardcoded Text | Fix |
|------|---------------|-----|
| ~66 | `Cashier: {data.cashier}` | Use `t('cashier')` + `: {data.cashier}` |
| ~86 | `@ {formatUSD(item.unit_price)} each` | Add key `pos.priceEach` |
| ~164 | `Tendered: ...` | Add key `pos.tendered` |
| ~169 | `Change: ...` | Add key `pos.change` |
| ~180 | `Tel: {data.customer.phone}` | Add key `pos.tel` or `pos.phone` |
| ~186 | `Thank you for shopping at {data.store_name}!` | Add key `pos.receiptFooter` with interpolation |
| ~189 | `'Exchange within 7 days with receipt'` (fallback) | Add key `pos.returnPolicy` |

### 3.6 ReceiptPreview.tsx
| Line | Hardcoded Text | Fix |
|------|---------------|-----|
| ~35 | `toast.error('Failed to print receipt')` | Add key `pos.printFailed` |
| ~43 | `toast.success('Receipt PDF downloaded')` | Add key `pos.pdfDownloaded` |
| ~45 | `toast.error('Failed to generate PDF')` | Add key `pos.pdfFailed` |
| ~53 | `'— coming soon'` appended to t() | Add key `pos.comingSoon` |
| ~94 | `'Download PDF'` button text | Add key `pos.downloadPDF` |

### 3.7 ReceiptPDF.ts (ENTIRE FILE — no i18n)
| Line | Hardcoded Text |
|------|---------------|
| ~86 | `'Order: '` |
| ~87 | `'Terminal: '` |
| ~88 | `'Cashier: '` |
| ~122 | `'Subtotal'` |
| ~123 | `'Tax'` |
| ~126 | `'Discount'` |
| ~130 | `'TOTAL'` |
| ~155 | `'Tendered'` |
| ~162 | `'Change'` |
| ~171 | `'Customer: '` |
| ~173 | `'Tel: '` |
| ~182 | `'Thank you for shopping at ...'` |
| ~187 | `'Exchange within 7 days with receipt'` |

> **Note:** `ReceiptPDF.ts` has zero i18n integration. All strings are hardcoded English. This is the single largest i18n gap in the app.

### 3.8 Orders/[id]/page.tsx
| Line | Hardcoded Text | Fix |
|------|---------------|-----|
| ~39 | `"Back"` button text | Use `t('back')` from common namespace |

---

## 4. Missing Translation Keys

Keys referenced via `t('key')` in code but **not present** in `messages/en.json` or `messages/ar.json`.

### 4.1 ShiftReport.tsx (~30 missing keys)
```
shift, printReport, cashier, shiftTime, ongoing, duration,
overview, products, hourly, salesSummary, totalOrders,
paymentBreakdown, returnsSummary, returns, totalRefunded,
cashMovements, balanceSummary, openingBalance, cashSales,
cashRefunds, actualCash, difference, topSellingProducts, sold,
itemsSummary, totalItemsSold, avgItemsPerOrder, hourlySales, peakHour
```

### 4.2 ReturnForm.tsx (~22 missing keys)
```
returnProcessedDesc, returnId, refundAmount, refundMethod,
itemsReturned, newReturn, done, findOrder, selectItems,
reviewProcess, orderSummary, itemsToReturn, refundCash,
refundCard, refundStoreCredit, returnReasonPlaceholder,
additionalNotes, additionalNotesPlaceholder, totalRefund,
back, reviewReturn, processing, processReturn
```

### 4.3 CloseShiftForm.tsx (~19 missing keys)
```
noOpenShift, shiftReportDescription, done, openedAt, orders,
countYourCash, actualCash, numpad, countCash, reviewAndClose,
reviewShiftClose, openingBalance, cashSales, cardSales,
closeShiftNotesPlaceholder, back, closingShift,
shiftClosedSuccess, shiftCloseError
```

### 4.4 OrdersList.tsx (~16 missing keys)
```
partiallyRefunded, completed, refunded, searchOrderPlaceholder,
dateRange, today, thisWeek, custom, all, orders, noOrdersFound,
noOrdersFoundHint, item, previous, pageOf, next
```

### 4.5 CashMovementDialog.tsx (~14 missing keys)
```
cashMovement, cashMovementDescription, cashInSuccess, cashOutSuccess,
cashMovementError, reason, reasonPlaceholder,
reason_pettyCashReturn, reason_tipDeposit, reason_changeFloat,
reason_other, reason_pettyCash, reason_supplies, reason_bankDeposit
```

### 4.6 InventoryCheck.tsx (~12 missing keys)
```
searchProductSkuBarcode, allCategories, productsFound,
tryDifferentSearch, noImage, sku, barcode, price,
currentStock, lowStockThreshold, variants
```
Also uses `t(badge.label)` where label values = `'inStock'`/`'lowStock'`/`'outOfStock'` — `inStock` exists but `lowStock` does not (only `lowStockWarning` exists).

### 4.7 ShiftSummary.tsx (~12 missing keys)
```
openedAt, closedAt, currentDuration, duration, financialSummary,
openingBalance, cashSales, cardSales, totalOrders, averageSale,
cashMovements, closingDetails
```

### 4.8 HeldOrders.tsx (~9 missing keys)
```
justNow, minutesAgo, hoursAgo, daysAgo, noHeldOrdersHint,
recallWarning, heldOrder, item, deleteHeldOrderConfirm
```

### 4.9 OpenShiftForm.tsx (~8 missing keys)
```
invalidAmount, shiftOpenedSuccess, shiftOpenError, openingBalance,
numpad, countCash, openShiftNotesPlaceholder, openingShift
```

### 4.10 OrderDetail.tsx (~8 missing keys)
```
partiallyRefunded, completed, refunded, storeCredit,
tendered, change, processReturn, payments
```

### 4.11 OrderLookup.tsx (~8 missing keys)
Uses `t('key') ?? 'fallback'` pattern:
```
searchOrderPlaceholder, searchResults, recentOrders,
orderNotFound, orderNotFoundHint, item, items, select
```
Note: `items` key exists, but `item` (singular) does not.

### 4.12 ReturnItemSelector.tsx (~7 missing keys)
Uses `t('key') ?? 'fallback'` pattern:
```
deselectAll, selectAll, selected, deselect, select,
originalQty, estimatedRefund, selectReason,
returnReasonDefective, returnReasonWrongItem,
returnReasonChangedMind, returnReasonSizeColorWrong, returnReasonOther
```

### 4.13 DailySummary.tsx (~4 missing keys)
```
orders, avgOrder, returns, shift
```
Note: `orders` overlaps with `orderCount` key. Some keys like `totalSales`, `cash`, `card` exist.

### 4.14 ShiftHistory.tsx (~5 missing keys)
```
searchShifts, from, to, match, noShiftsFound,
page, shifts, shiftDetails
```

### 4.15 CashCount.tsx (~1 missing key)
```
reset
```
Note: `reset` does not exist in `pos` namespace. `common.delete` or similar could be used.

**Total estimated missing keys: ~175+**

---

## 5. Responsiveness / Layout Issues

| File | Issue | Details |
|------|-------|---------|
| `Terminal.tsx` (line ~55) | Fixed `w-100` on cart panel | Should use responsive `w-full lg:w-100` or flex-based sizing |
| `ProductCard.tsx` | Fixed `h-20 w-20` image container | May be too small on large screens, too large on mobile |
| `CartItem.tsx` | Fixed `w-20` on image | Should consider responsive width |
| `Receipt.tsx` | Fixed `w-75.5` on receipt wrapper | Intentional for thermal receipt simulation — acceptable |
| `OrderLookup.tsx` | Fixed `h-105` on ScrollArea | Should use `max-h-[calc(100vh-...)]` or similar |
| `ReturnItemSelector.tsx` | Fixed `h-95` on ScrollArea | Same as above |
| `ShiftHistory.tsx` | Fixed `w-[160px]` on date inputs | May clip on mobile |
| `POSHeader.tsx` | Mobile nav uses fixed `w-64` sidebar | OK but no transition/animation for open/close |

---

## 6. Semantic / Architectural i18n Issues

### 6.1 CustomerSelector uses wrong translation keys
- Uses `t('productSearch')` → should be `t('searchCustomers')` (key exists!)
- Uses `t('noProductFound')` → should be `t('noCustomerFound')` (key missing)

### 6.2 `t('key') ?? 'fallback'` anti-pattern
Multiple components use `t('key') ?? 'English fallback'` as a workaround for missing keys:
- `OrderLookup.tsx` (10+ instances)
- `ReturnItemSelector.tsx` (8+ instances)
- `ReturnForm.tsx` (20+ instances)

This pattern **silently hides missing translations** and defeats the purpose of i18n — next-intl will show the key name (not `null`) when a key is missing, so `??` never triggers. The fallbacks are dead code.

### 6.3 SyncStatus.tsx uses non-existent Badge variant
- `<Badge variant="warning">` — shadcn/ui Badge doesn't have a `warning` variant by default.

### 6.4 ReceiptPDF.ts has no i18n capability
- Being a non-component `.ts` file, it cannot use `useTranslations()` hook.
- Needs refactoring to accept translated strings as parameters or use `getTranslations()` from next-intl's server utilities.

### 6.5 Dynamic translation keys
- `CashMovementDialog.tsx` uses `t(`reason_${key}`)` with dynamic keys — these must all be added to translation files.
- `InventoryCheck.tsx` uses `t(badge.label)` where `badge.label` is computed at runtime — fragile.
- `ReturnItemSelector.tsx` uses `t(r.labelKey)` from a constant array — keys must be added.

---

## 7. Summary of Required Translation Keys to Add

Below is the **consolidated, deduplicated** list of all missing keys that need to be added to both `en.json` and `ar.json` under the `pos` namespace:

```json
{
  "shift": "Shift",
  "printReport": "Print Report",
  "cashier": "Cashier",
  "shiftTime": "Shift Time",
  "ongoing": "Ongoing",
  "duration": "Duration",
  "overview": "Overview",
  "products": "Products",
  "hourly": "Hourly",
  "salesSummary": "Sales Summary",
  "totalOrders": "Total Orders",
  "paymentBreakdown": "Payment Breakdown",
  "returnsSummary": "Returns Summary",
  "returns": "Returns",
  "totalRefunded": "Total Refunded",
  "cashMovements": "Cash Movements",
  "balanceSummary": "Balance Summary",
  "openingBalance": "Opening Balance",
  "cashSales": "Cash Sales",
  "cardSales": "Card Sales",
  "cashRefunds": "Cash Refunds",
  "actualCash": "Actual Cash",
  "difference": "Difference",
  "topSellingProducts": "Top Selling Products",
  "sold": "Sold",
  "itemsSummary": "Items Summary",
  "totalItemsSold": "Total Items Sold",
  "avgItemsPerOrder": "Avg Items/Order",
  "hourlySales": "Hourly Sales",
  "peakHour": "Peak Hour",
  "returnProcessedDesc": "Return has been processed successfully",
  "returnId": "Return ID",
  "refundAmount": "Refund Amount",
  "refundMethod": "Refund Method",
  "itemsReturned": "Items Returned",
  "newReturn": "New Return",
  "done": "Done",
  "findOrder": "Find Order",
  "selectItems": "Select Items",
  "reviewProcess": "Review & Process",
  "orderSummary": "Order Summary",
  "itemsToReturn": "Items to Return",
  "refundCash": "Cash",
  "refundCard": "Card",
  "refundStoreCredit": "Store Credit",
  "returnReasonPlaceholder": "Select a reason...",
  "additionalNotes": "Additional Notes",
  "additionalNotesPlaceholder": "Enter additional notes...",
  "totalRefund": "Total Refund",
  "back": "Back",
  "reviewReturn": "Review Return",
  "processing": "Processing...",
  "processReturn": "Process Return",
  "noOpenShift": "No open shift found",
  "shiftReportDescription": "Review your shift before closing",
  "openedAt": "Opened At",
  "closedAt": "Closed At",
  "orders": "Orders",
  "countYourCash": "Count Your Cash",
  "numpad": "Numpad",
  "countCash": "Count Cash",
  "reviewAndClose": "Review & Close",
  "reviewShiftClose": "Review Shift Close",
  "closeShiftNotesPlaceholder": "Add closing notes...",
  "closingShift": "Closing Shift...",
  "shiftClosedSuccess": "Shift closed successfully",
  "shiftCloseError": "Failed to close shift",
  "partiallyRefunded": "Partially Refunded",
  "completed": "Completed",
  "refunded": "Refunded",
  "searchOrderPlaceholder": "Search by order number or customer...",
  "dateRange": "Date Range",
  "today": "Today",
  "thisWeek": "This Week",
  "custom": "Custom",
  "all": "All",
  "noOrdersFound": "No orders found",
  "noOrdersFoundHint": "Try adjusting your search or filters",
  "item": "item",
  "previous": "Previous",
  "pageOf": "Page {current} of {total}",
  "next": "Next",
  "cashMovement": "Cash Movement",
  "cashMovementDescription": "Record a cash movement",
  "cashInSuccess": "Cash added successfully",
  "cashOutSuccess": "Cash removed successfully",
  "cashMovementError": "Failed to record cash movement",
  "reason": "Reason",
  "reasonPlaceholder": "Select a reason...",
  "reason_pettyCashReturn": "Petty Cash Return",
  "reason_tipDeposit": "Tip Deposit",
  "reason_changeFloat": "Change Float",
  "reason_other": "Other",
  "reason_pettyCash": "Petty Cash",
  "reason_supplies": "Supplies",
  "reason_bankDeposit": "Bank Deposit",
  "searchProductSkuBarcode": "Search product, SKU, or barcode...",
  "allCategories": "All Categories",
  "productsFound": "products found",
  "tryDifferentSearch": "Try a different search",
  "noImage": "No Image",
  "sku": "SKU",
  "barcode": "Barcode",
  "price": "Price",
  "currentStock": "Current Stock",
  "lowStockThreshold": "Low Stock Threshold",
  "variants": "Variants",
  "lowStock": "Low Stock",
  "currentDuration": "Current Duration",
  "financialSummary": "Financial Summary",
  "averageSale": "Average Sale",
  "closingDetails": "Closing Details",
  "justNow": "just now",
  "minutesAgo": "{count}m ago",
  "hoursAgo": "{count}h ago",
  "daysAgo": "{count}d ago",
  "noHeldOrdersHint": "Orders you put on hold will appear here",
  "recallWarning": "This will replace your current cart",
  "heldOrder": "Held Order",
  "deleteHeldOrderConfirm": "Delete this held order?",
  "invalidAmount": "Please enter a valid amount",
  "shiftOpenedSuccess": "Shift opened successfully",
  "shiftOpenError": "Failed to open shift",
  "openShiftNotesPlaceholder": "Add opening notes...",
  "openingShift": "Opening Shift...",
  "storeCredit": "Store Credit",
  "tendered": "Tendered",
  "change": "Change",
  "payments": "Payments",
  "searchResults": "Search Results",
  "recentOrders": "Recent Orders",
  "orderNotFound": "Order not found",
  "orderNotFoundHint": "Try a different order number or scan the receipt barcode",
  "select": "Select",
  "deselectAll": "Deselect All",
  "selectAll": "Select All",
  "selected": "selected",
  "deselect": "Deselect",
  "originalQty": "Qty",
  "estimatedRefund": "Estimated Refund",
  "selectReason": "Select reason",
  "returnReasonDefective": "Defective",
  "returnReasonWrongItem": "Wrong Item",
  "returnReasonChangedMind": "Customer Changed Mind",
  "returnReasonSizeColorWrong": "Size/Color Wrong",
  "returnReasonOther": "Other",
  "avgOrder": "Avg Order",
  "searchShifts": "Search shifts...",
  "from": "From",
  "to": "To",
  "match": "Match",
  "noShiftsFound": "No shifts found",
  "page": "Page",
  "shifts": "Shifts",
  "shiftDetails": "Shift Details",
  "reset": "Reset",
  "addCashIn": "Add Cash In",
  "addCashOut": "Add Cash Out",
  "startingCamera": "Starting camera...",
  "cameraPermissionDenied": "Camera permission denied. Please allow camera access.",
  "noCameraFound": "No camera found. Please connect a camera.",
  "cameraStartFailed": "Failed to start camera",
  "scanning": "Scanning...",
  "barcodeScanHint": "Point the camera at a barcode",
  "scannedBarcode": "Scanned: {code}",
  "priceEach": "@ {price} each",
  "tel": "Tel",
  "receiptFooter": "Thank you for shopping at {store}!",
  "returnPolicy": "Exchange within 7 days with receipt",
  "printFailed": "Failed to print receipt",
  "pdfDownloaded": "Receipt PDF downloaded",
  "pdfFailed": "Failed to generate PDF",
  "downloadPDF": "Download PDF",
  "comingSoon": "Coming soon",
  "noCustomerFound": "No customer found"
}
```

**Total new keys needed: ~155**

---

## 8. Priority Action Items

### P0 — Critical (breaks Arabic users)
1. **Add ~155 missing translation keys** to both `en.json` and `ar.json`
2. **Refactor `ReceiptPDF.ts`** to accept pre-translated strings (it renders entirely in English)
3. **Fix `Receipt.tsx`** — 7 hardcoded English strings on customer-facing receipt

### P1 — High (visible English in Arabic mode)
4. **Fix `BarcodeScanner.tsx`** — 7 hardcoded English strings
5. **Fix `NumPad.tsx`** — hardcoded "Clear" and default "Enter"
6. **Fix `ExchangeRateIndicator.tsx`** — hardcoded time-ago strings
7. **Fix `Terminal.tsx`** — hardcoded toast message
8. **Fix `ReceiptPreview.tsx`** — 4 hardcoded strings in toasts and button

### P2 — Medium (code quality)
9. **Remove `t('key') ?? 'fallback'` anti-pattern** — the fallbacks are dead code with next-intl
10. **Fix `CustomerSelector.tsx`** — uses wrong translation keys (`productSearch` instead of `searchCustomers`)
11. **Fix `InventoryCheck.tsx`** — `lowStock` key doesn't exist (only `lowStockWarning`)

### P3 — Low (layout polish)
12. Fix `Terminal.tsx` fixed `w-100` cart panel for responsive layout
13. Review fixed ScrollArea heights (`h-95`, `h-105`) across components
14. Add transition animation to mobile nav overlay in `POSHeader.tsx`
