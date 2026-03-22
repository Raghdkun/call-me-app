'use client';

import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ProductCard } from './ProductCard';
import { useCartStore } from '@/stores/cartStore';
import { PackageOpen } from 'lucide-react';
import type { Product } from '@/types';

// ── Mock product data (will be replaced by API) ──
const MOCK_PRODUCTS: Product[] = [
  {
    id: 1,
    name: 'Espresso',
    slug: 'espresso',
    sku: 'BEV-001',
    barcode: '1000000001',
    price: 3.5,
    status: 'published',
    is_featured: false,
    is_taxable: true,
    track_inventory: true,
    stock_quantity: 100,
    low_stock_threshold: 10,
    category_id: 1,
    images: [],
    variants: [],
    tags: [],
    created_at: '',
    updated_at: '',
  },
  {
    id: 2,
    name: 'Cappuccino',
    slug: 'cappuccino',
    sku: 'BEV-002',
    barcode: '1000000002',
    price: 4.5,
    status: 'published',
    is_featured: true,
    is_taxable: true,
    track_inventory: true,
    stock_quantity: 80,
    low_stock_threshold: 10,
    category_id: 1,
    images: [],
    variants: [],
    tags: [],
    created_at: '',
    updated_at: '',
  },
  {
    id: 3,
    name: 'Croissant',
    slug: 'croissant',
    sku: 'FD-001',
    barcode: '1000000003',
    price: 2.75,
    status: 'published',
    is_featured: false,
    is_taxable: true,
    track_inventory: true,
    stock_quantity: 5,
    low_stock_threshold: 10,
    category_id: 2,
    images: [],
    variants: [],
    tags: [],
    created_at: '',
    updated_at: '',
  },
  {
    id: 4,
    name: 'Chocolate Muffin',
    slug: 'chocolate-muffin',
    sku: 'FD-002',
    barcode: '1000000004',
    price: 3.25,
    status: 'published',
    is_featured: false,
    is_taxable: true,
    track_inventory: true,
    stock_quantity: 0,
    low_stock_threshold: 5,
    category_id: 2,
    images: [],
    variants: [],
    tags: [],
    created_at: '',
    updated_at: '',
  },
  {
    id: 5,
    name: 'Latte',
    slug: 'latte',
    sku: 'BEV-003',
    barcode: '1000000005',
    price: 4.75,
    status: 'published',
    is_featured: true,
    is_taxable: true,
    track_inventory: true,
    stock_quantity: 60,
    low_stock_threshold: 10,
    category_id: 1,
    images: [],
    variants: [
      {
        id: 1,
        product_id: 5,
        name: 'Small',
        sku: 'BEV-003-S',
        price: 4.75,
        stock_quantity: 60,
        attributes: { size: 'Small' },
      },
      {
        id: 2,
        product_id: 5,
        name: 'Large',
        sku: 'BEV-003-L',
        price: 5.75,
        stock_quantity: 40,
        attributes: { size: 'Large' },
      },
    ],
    tags: [],
    created_at: '',
    updated_at: '',
  },
  {
    id: 6,
    name: 'Green Tea',
    slug: 'green-tea',
    sku: 'BEV-004',
    barcode: '1000000006',
    price: 3.0,
    status: 'published',
    is_featured: false,
    is_taxable: true,
    track_inventory: true,
    stock_quantity: 45,
    low_stock_threshold: 10,
    category_id: 1,
    images: [],
    variants: [],
    tags: [],
    created_at: '',
    updated_at: '',
  },
];

interface ProductGridProps {
  searchTerm: string;
  categoryId: number | null;
  className?: string;
}

export function ProductGrid({ searchTerm, categoryId }: ProductGridProps) {
  const t = useTranslations('pos');
  const addItem = useCartStore((s) => s.addItem);

  // Filter mock products (replace with useProducts API later)
  const filteredProducts = useMemo(() => {
    let products = MOCK_PRODUCTS;

    if (categoryId != null) {
      products = products.filter((p) => p.category_id === categoryId);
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

    return products.filter((p) => p.status === 'published');
  }, [searchTerm, categoryId]);

  const handleProductClick = (product: Product) => {
    // If product has variants, could open variant selector
    // For now, just add to cart directly
    if (product.variants.length > 0) {
      // Will integrate VariantSelector dialog later
      addItem(product, product.variants[0]);
    } else {
      addItem(product);
    }
  };

  if (filteredProducts.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-muted-foreground">
        <PackageOpen className="h-12 w-12" />
        <p className="text-lg">{t('noProductFound')}</p>
      </div>
    );
  }

  return (
    <ScrollArea className="flex-1">
      <div className="grid grid-cols-2 gap-3 p-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {filteredProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onClick={() => handleProductClick(product)}
          />
        ))}
      </div>
    </ScrollArea>
  );
}
