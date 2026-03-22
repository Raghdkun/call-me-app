export interface Product {
  id: number;
  slug: string;
  name: string;
  short_description: string | null;
  description: string;
  brand: Brand | null;
  category: Category | null;
  categories: Category[];
  images: ProductImage[];
  variants: ProductVariant[];
  specifications: ProductSpecification[];
  tags: string[];
  price: number;
  compare_at_price: number | null;
  cost_price: number | null;
  sku: string;
  stock_quantity: number;
  low_stock_threshold: number;
  weight: number | null;
  is_active: boolean;
  is_featured: boolean;
  average_rating: number;
  review_count: number;
  meta_title: string | null;
  meta_description: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProductImage {
  id: number;
  url: string;
  alt: string | null;
  sort_order: number;
  variant_id: number | null;
}

export interface ProductVariant {
  id: number;
  product_id: number;
  sku: string;
  name: string;
  price: number | null;
  compare_at_price: number | null;
  stock_quantity: number;
  options: VariantOption[];
  image_url: string | null;
  is_active: boolean;
}

export interface VariantOption {
  name: string;
  value: string;
  color_hex?: string;
}

export interface ProductSpecification {
  key: string;
  value: string;
}

export interface Brand {
  id: number;
  slug: string;
  name: string;
  logo_url: string | null;
  description: string | null;
}

export interface Category {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  image_url: string | null;
  parent_id: number | null;
  children?: Category[];
  product_count?: number;
}

export interface Review {
  id: number;
  user_id: number;
  user_name: string;
  user_avatar: string | null;
  product_id: number;
  rating: number;
  comment: string;
  images: string[];
  is_verified: boolean;
  helpful_count: number;
  created_at: string;
}

export interface ProductFilters {
  page?: number;
  per_page?: number;
  search?: string;
  category_slug?: string;
  brand_slug?: string;
  collection_slug?: string;
  min_price?: number;
  max_price?: number;
  brands?: string[];
  categories?: string[];
  rating?: number;
  in_stock?: boolean;
  featured?: boolean;
  sort?: string;
}

export interface Collection {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  image_url: string | null;
  product_count: number;
}
