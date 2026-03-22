'use client';

import { useState, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn, formatUSD } from '@/lib/utils';
import type { Product, ProductVariant, Category } from '@/types';
import {
  Search,
  ScanBarcode,
  Package,
  PackageOpen,
  ChevronDown,
  X,
  Box,
  Tag,
  Layers,
  ImageOff,
} from 'lucide-react';

// ── Mock categories ──
const MOCK_CATEGORIES: Category[] = [
  { id: 1, name: 'Beverages', slug: 'beverages', sort_order: 1, products_count: 6 },
  { id: 2, name: 'Food', slug: 'food', sort_order: 2, products_count: 4 },
  { id: 3, name: 'Merchandise', slug: 'merchandise', sort_order: 3, products_count: 3 },
  { id: 4, name: 'Accessories', slug: 'accessories', sort_order: 4, products_count: 2 },
];

// ── Mock product data (15 products with varying stock) ──
const MOCK_PRODUCTS: Product[] = [
  {
    id: 1, name: 'Espresso', slug: 'espresso', sku: 'BEV-001', barcode: '1000000001',
    price: 3.50, status: 'published', is_featured: false, is_taxable: true,
    track_inventory: true, stock_quantity: 120, low_stock_threshold: 10,
    category_id: 1, category: MOCK_CATEGORIES[0],
    images: [], variants: [], tags: ['hot', 'coffee'], created_at: '', updated_at: '',
  },
  {
    id: 2, name: 'Cappuccino', slug: 'cappuccino', sku: 'BEV-002', barcode: '1000000002',
    price: 4.50, status: 'published', is_featured: true, is_taxable: true,
    track_inventory: true, stock_quantity: 80, low_stock_threshold: 10,
    category_id: 1, category: MOCK_CATEGORIES[0],
    images: [], variants: [], tags: ['hot', 'coffee'], created_at: '', updated_at: '',
  },
  {
    id: 3, name: 'Iced Latte', slug: 'iced-latte', sku: 'BEV-003', barcode: '1000000003',
    price: 5.25, status: 'published', is_featured: true, is_taxable: true,
    track_inventory: true, stock_quantity: 7, low_stock_threshold: 10,
    category_id: 1, category: MOCK_CATEGORIES[0],
    images: [],
    variants: [
      { id: 1, product_id: 3, name: 'Small', sku: 'BEV-003-S', price: 5.25, stock_quantity: 3, attributes: { size: 'Small' } },
      { id: 2, product_id: 3, name: 'Large', sku: 'BEV-003-L', price: 6.25, stock_quantity: 4, attributes: { size: 'Large' } },
    ],
    tags: ['cold', 'coffee'], created_at: '', updated_at: '',
  },
  {
    id: 4, name: 'Green Tea', slug: 'green-tea', sku: 'BEV-004', barcode: '1000000004',
    price: 3.00, status: 'published', is_featured: false, is_taxable: true,
    track_inventory: true, stock_quantity: 45, low_stock_threshold: 10,
    category_id: 1, category: MOCK_CATEGORIES[0],
    images: [], variants: [], tags: ['hot', 'tea'], created_at: '', updated_at: '',
  },
  {
    id: 5, name: 'Fresh Orange Juice', slug: 'fresh-oj', sku: 'BEV-005', barcode: '1000000005',
    price: 4.00, status: 'published', is_featured: false, is_taxable: true,
    track_inventory: true, stock_quantity: 0, low_stock_threshold: 5,
    category_id: 1, category: MOCK_CATEGORIES[0],
    images: [], variants: [], tags: ['cold', 'juice'], created_at: '', updated_at: '',
  },
  {
    id: 6, name: 'Matcha Latte', slug: 'matcha-latte', sku: 'BEV-006', barcode: '1000000006',
    price: 5.50, status: 'published', is_featured: true, is_taxable: true,
    track_inventory: true, stock_quantity: 22, low_stock_threshold: 10,
    category_id: 1, category: MOCK_CATEGORIES[0],
    images: [], variants: [], tags: ['hot', 'tea'], created_at: '', updated_at: '',
  },
  {
    id: 7, name: 'Croissant', slug: 'croissant', sku: 'FD-001', barcode: '2000000001',
    price: 2.75, status: 'published', is_featured: false, is_taxable: true,
    track_inventory: true, stock_quantity: 8, low_stock_threshold: 10,
    category_id: 2, category: MOCK_CATEGORIES[1],
    images: [], variants: [], tags: ['pastry'], created_at: '', updated_at: '',
  },
  {
    id: 8, name: 'Chocolate Muffin', slug: 'chocolate-muffin', sku: 'FD-002', barcode: '2000000002',
    price: 3.25, status: 'published', is_featured: false, is_taxable: true,
    track_inventory: true, stock_quantity: 0, low_stock_threshold: 5,
    category_id: 2, category: MOCK_CATEGORIES[1],
    images: [], variants: [], tags: ['pastry'], created_at: '', updated_at: '',
  },
  {
    id: 9, name: 'Turkey Sandwich', slug: 'turkey-sandwich', sku: 'FD-003', barcode: '2000000003',
    price: 7.50, status: 'published', is_featured: false, is_taxable: true,
    track_inventory: true, stock_quantity: 15, low_stock_threshold: 5,
    category_id: 2, category: MOCK_CATEGORIES[1],
    images: [],
    variants: [
      { id: 3, product_id: 9, name: 'White Bread', sku: 'FD-003-W', price: 7.50, stock_quantity: 8, attributes: { bread: 'White' } },
      { id: 4, product_id: 9, name: 'Whole Wheat', sku: 'FD-003-WW', price: 7.50, stock_quantity: 7, attributes: { bread: 'Whole Wheat' } },
    ],
    tags: ['sandwich'], created_at: '', updated_at: '',
  },
  {
    id: 10, name: 'Caesar Salad', slug: 'caesar-salad', sku: 'FD-004', barcode: '2000000004',
    price: 8.25, status: 'published', is_featured: false, is_taxable: true,
    track_inventory: true, stock_quantity: 3, low_stock_threshold: 5,
    category_id: 2, category: MOCK_CATEGORIES[1],
    images: [], variants: [], tags: ['salad'], created_at: '', updated_at: '',
  },
  {
    id: 11, name: 'Travel Mug', slug: 'travel-mug', sku: 'MRC-001', barcode: '3000000001',
    price: 18.99, status: 'published', is_featured: true, is_taxable: true,
    track_inventory: true, stock_quantity: 30, low_stock_threshold: 5,
    category_id: 3, category: MOCK_CATEGORIES[2],
    images: [],
    variants: [
      { id: 5, product_id: 11, name: 'Black', sku: 'MRC-001-BK', price: 18.99, stock_quantity: 15, attributes: { color: 'Black' } },
      { id: 6, product_id: 11, name: 'White', sku: 'MRC-001-WH', price: 18.99, stock_quantity: 10, attributes: { color: 'White' } },
      { id: 7, product_id: 11, name: 'Green', sku: 'MRC-001-GR', price: 18.99, stock_quantity: 5, attributes: { color: 'Green' } },
    ],
    tags: ['mug'], created_at: '', updated_at: '',
  },
  {
    id: 12, name: 'Tote Bag', slug: 'tote-bag', sku: 'MRC-002', barcode: '3000000002',
    price: 12.50, status: 'published', is_featured: false, is_taxable: true,
    track_inventory: true, stock_quantity: 50, low_stock_threshold: 10,
    category_id: 3, category: MOCK_CATEGORIES[2],
    images: [], variants: [], tags: ['bag'], created_at: '', updated_at: '',
  },
  {
    id: 13, name: 'Branded T-Shirt', slug: 'branded-tshirt', sku: 'MRC-003', barcode: '3000000003',
    price: 24.99, status: 'published', is_featured: false, is_taxable: true,
    track_inventory: true, stock_quantity: 2, low_stock_threshold: 5,
    category_id: 3, category: MOCK_CATEGORIES[2],
    images: [], variants: [], tags: ['apparel'], created_at: '', updated_at: '',
  },
  {
    id: 14, name: 'Phone Stand', slug: 'phone-stand', sku: 'ACC-001', barcode: '4000000001',
    price: 9.99, status: 'published', is_featured: false, is_taxable: true,
    track_inventory: true, stock_quantity: 0, low_stock_threshold: 3,
    category_id: 4, category: MOCK_CATEGORIES[3],
    images: [], variants: [], tags: ['tech'], created_at: '', updated_at: '',
  },
  {
    id: 15, name: 'Wireless Charger', slug: 'wireless-charger', sku: 'ACC-002', barcode: '4000000002',
    price: 29.99, status: 'published', is_featured: true, is_taxable: true,
    track_inventory: true, stock_quantity: 18, low_stock_threshold: 5,
    category_id: 4, category: MOCK_CATEGORIES[3],
    images: [], variants: [], tags: ['tech'], created_at: '', updated_at: '',
  },
];

// ── Helpers ──

function getStockStatus(product: Product): 'in_stock' | 'low_stock' | 'out_of_stock' {
  if (product.stock_quantity <= 0) return 'out_of_stock';
  if (product.stock_quantity < (product.low_stock_threshold || 10)) return 'low_stock';
  return 'in_stock';
}

function stockBadgeProps(status: 'in_stock' | 'low_stock' | 'out_of_stock') {
  switch (status) {
    case 'in_stock':
      return { className: 'bg-green-100 text-green-700 border-green-200', label: 'inStock' } as const;
    case 'low_stock':
      return { className: 'bg-yellow-100 text-yellow-700 border-yellow-200', label: 'lowStock' } as const;
    case 'out_of_stock':
      return { className: 'bg-red-100 text-red-700 border-red-200', label: 'outOfStock' } as const;
  }
}

// ── Component ──

interface InventoryCheckProps {
  className?: string;
}

export function InventoryCheck({ className }: InventoryCheckProps) {
  const t = useTranslations('pos');

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<number | null>(null);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const filteredProducts = useMemo(() => {
    let products = MOCK_PRODUCTS;

    if (categoryFilter !== null) {
      products = products.filter((p) => p.category_id === categoryFilter);
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase().trim();
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.barcode?.toLowerCase().includes(q),
      );
    }

    return products;
  }, [searchTerm, categoryFilter]);

  const selectedCategoryName =
    categoryFilter !== null
      ? MOCK_CATEGORIES.find((c) => c.id === categoryFilter)?.name
      : null;

  const handleBarcodeScan = () => {
    // Placeholder — would open native barcode scanner or camera
    // Simulating a scan result for demo purposes
    setSearchTerm('BEV-003');
  };

  return (
    <div className={cn('flex h-full flex-col', className)}>
      {/* Search & Filters */}
      <div className="space-y-3 p-4 border-b bg-background">
        {/* Search bar */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder={t('searchProductSkuBarcode')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-12 text-base"
              aria-label={t('searchProductSkuBarcode')}
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1"
                aria-label={t('clearSearch')}
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <Button
            variant="outline"
            size="icon"
            className="h-12 w-12 shrink-0"
            onClick={handleBarcodeScan}
            title={t('scanBarcode')}
          >
            <ScanBarcode className="h-5 w-5" />
          </Button>
        </div>

        {/* Category filter */}
        <div className="flex gap-2 items-center">
          <div className="relative">
            <Button
              variant="outline"
              className="h-11 gap-2 min-w-40 justify-between"
              onClick={() => setShowCategoryDropdown(!showCategoryDropdown)}
              aria-haspopup="listbox"
              aria-expanded={showCategoryDropdown}
              aria-label={t('filterCategories')}
            >
              <span className="truncate text-sm">
                {selectedCategoryName ?? t('allCategories')}
              </span>
              <ChevronDown className="h-4 w-4 shrink-0" />
            </Button>

            {showCategoryDropdown && (
              <div
                role="listbox"
                aria-label={t('filterCategories')}
                className="absolute top-full left-0 z-50 mt-1 w-56 rounded-lg border bg-popover shadow-lg"
              >
                <button
                  role="option"
                  aria-selected={categoryFilter === null}
                  className="w-full px-4 py-3 text-left text-sm hover:bg-accent transition-colors rounded-t-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                  onClick={() => {
                    setCategoryFilter(null);
                    setShowCategoryDropdown(false);
                  }}
                >
                  {t('allCategories')}
                </button>
                {MOCK_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    role="option"
                    aria-selected={categoryFilter === cat.id}
                    className={cn(
                      'w-full px-4 py-3 text-left text-sm hover:bg-accent transition-colors last:rounded-b-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
                      categoryFilter === cat.id && 'bg-accent font-medium',
                    )}
                    onClick={() => {
                      setCategoryFilter(cat.id);
                      setShowCategoryDropdown(false);
                    }}
                  >
                    {cat.name}
                    <span className="ml-2 text-xs text-muted-foreground">
                      ({cat.products_count})
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Result count */}
          <span className="text-sm text-muted-foreground">
            {filteredProducts.length} {t('productsFound')}
          </span>
        </div>
      </div>

      {/* Results */}
      {filteredProducts.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-muted-foreground">
          <PackageOpen className="h-14 w-14" />
          <p className="text-lg font-medium">{t('noProductFound')}</p>
          <p className="text-sm">{t('tryDifferentSearch')}</p>
        </div>
      ) : (
        <ScrollArea className="flex-1">
          <div className="grid grid-cols-1 gap-2 p-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => {
              const status = getStockStatus(product);
              const badge = stockBadgeProps(status);

              return (
                <button
                  key={product.id}
                  className={cn(
                    'flex items-center gap-3 rounded-xl border p-3 text-left transition-all',
                    'hover:bg-accent/50 active:scale-[0.98]',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                    status === 'out_of_stock' && 'opacity-60',
                  )}
                  onClick={() => setSelectedProduct(product)}
                >
                  {/* Product image placeholder */}
                  <div
                    className={cn(
                      'flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border',
                      status === 'in_stock' && 'bg-green-50 border-green-200',
                      status === 'low_stock' && 'bg-yellow-50 border-yellow-200',
                      status === 'out_of_stock' && 'bg-red-50 border-red-200',
                    )}
                  >
                    <Package
                      className={cn(
                        'h-6 w-6',
                        status === 'in_stock' && 'text-green-500',
                        status === 'low_stock' && 'text-yellow-500',
                        status === 'out_of_stock' && 'text-red-400',
                      )}
                    />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{product.name}</p>
                    <p className="text-xs text-muted-foreground font-mono">{product.sku}</p>
                  </div>

                  {/* Stock */}
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span
                      className={cn(
                        'text-lg font-bold tabular-nums',
                        status === 'in_stock' && 'text-green-600',
                        status === 'low_stock' && 'text-yellow-600',
                        status === 'out_of_stock' && 'text-red-600',
                      )}
                    >
                      {product.stock_quantity}
                    </span>
                    <Badge
                      variant="outline"
                      className={cn('text-[10px] px-1.5 py-0', badge.className)}
                    >
                      {t(badge.label)}
                    </Badge>
                  </div>
                </button>
              );
            })}
          </div>
        </ScrollArea>
      )}

      {/* Product Detail Dialog */}
      <Dialog
        open={selectedProduct !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedProduct(null);
        }}
      >
        <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto">
          {selectedProduct && (
            <ProductDetail product={selectedProduct} />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ── Product Detail Sub-component ──

function ProductDetail({ product }: { product: Product }) {
  const t = useTranslations('pos');
  const status = getStockStatus(product);
  const badge = stockBadgeProps(status);

  return (
    <>
      <DialogHeader>
        <DialogTitle className="text-lg">{product.name}</DialogTitle>
      </DialogHeader>

      <div className="space-y-4 pt-2">
        {/* Image / Placeholder */}
        <div className="flex items-center justify-center h-40 rounded-xl bg-muted border">
          <div className="flex flex-col items-center gap-2 text-muted-foreground">
            <ImageOff className="h-10 w-10" />
            <span className="text-xs">{t('noImage')}</span>
          </div>
        </div>

        {/* Basic Info */}
        <div className="grid grid-cols-2 gap-3">
          <InfoRow icon={<Tag className="h-4 w-4" />} label={t('sku')} value={product.sku} />
          <InfoRow icon={<ScanBarcode className="h-4 w-4" />} label={t('barcode')} value={product.barcode ?? '—'} />
          <InfoRow icon={<Box className="h-4 w-4" />} label={t('price')} value={formatUSD(product.price)} />
          <InfoRow
            icon={<Layers className="h-4 w-4" />}
            label={t('category')}
            value={product.category?.name ?? '—'}
          />
        </div>

        <Separator />

        {/* Stock Status */}
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">{t('currentStock')}</span>
          <div className="flex items-center gap-2">
            <span
              className={cn(
                'text-2xl font-bold tabular-nums',
                status === 'in_stock' && 'text-green-600',
                status === 'low_stock' && 'text-yellow-600',
                status === 'out_of_stock' && 'text-red-600',
              )}
            >
              {product.stock_quantity}
            </span>
            <Badge variant="outline" className={cn('text-xs', badge.className)}>
              {t(badge.label)}
            </Badge>
          </div>
        </div>

        <div className="text-xs text-muted-foreground">
          {t('lowStockThreshold')}: {product.low_stock_threshold}
        </div>

        {/* Variants */}
        {product.variants.length > 0 && (
          <>
            <Separator />
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                {t('variants')} ({product.variants.length})
              </h4>
              <div className="space-y-1.5">
                {product.variants.map((variant) => (
                  <VariantRow key={variant.id} variant={variant} />
                ))}
              </div>
            </div>
          </>
        )}

        {/* Tags */}
        {product.tags && product.tags.length > 0 && (
          <>
            <Separator />
            <div className="flex flex-wrap gap-1.5">
              {product.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg border p-2.5">
      <div className="flex items-center gap-1.5 text-muted-foreground mb-0.5">
        {icon}
        <span className="text-[11px] font-medium">{label}</span>
      </div>
      <p className="text-sm font-semibold truncate">{value}</p>
    </div>
  );
}

function VariantRow({ variant }: { variant: ProductVariant }) {
  const t = useTranslations('pos');
  const isLow = variant.stock_quantity > 0 && variant.stock_quantity < 10;
  const isOut = variant.stock_quantity <= 0;

  return (
    <div className="flex items-center justify-between rounded-lg border px-3 py-2.5">
      <div className="min-w-0">
        <p className="text-sm font-medium truncate">{variant.name}</p>
        <p className="text-xs text-muted-foreground font-mono">{variant.sku}</p>
        <p className="text-xs text-muted-foreground">{formatUSD(variant.price)}</p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <span
          className={cn(
            'text-base font-bold tabular-nums',
            !isLow && !isOut && 'text-green-600',
            isLow && 'text-yellow-600',
            isOut && 'text-red-600',
          )}
        >
          {variant.stock_quantity}
        </span>
        {isOut && (
          <Badge variant="outline" className="text-[10px] bg-red-100 text-red-700 border-red-200">
            {t('outOfStock')}
          </Badge>
        )}
        {isLow && (
          <Badge variant="outline" className="text-[10px] bg-yellow-100 text-yellow-700 border-yellow-200">
            {t('lowStock')}
          </Badge>
        )}
      </div>
    </div>
  );
}
