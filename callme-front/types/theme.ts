export interface ThemeConfig {
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  background_color: string;
  surface_color: string;
  text_color: string;
  text_secondary_color: string;
  border_color: string;
  error_color: string;
  success_color: string;
  warning_color: string;
  font_family: string;
  border_radius: string;
  logo_url: string | null;
  favicon_url: string | null;
}

export interface AppMetadata {
  app_name: string;
  app_short_name: string;
  description: string;
  theme_color: string;
  background_color: string;
  icon_192_url: string | null;
  icon_512_url: string | null;
}

export interface Currency {
  code: string;
  symbol: string;
  name: string;
  decimal_digits: number;
  position: 'before' | 'after';
  thousands_separator: string;
  decimal_separator: string;
  space_between: boolean;
}

export interface CurrencyRates {
  base: string;
  rates: Record<string, { rate: number; updated_at: string }>;
}

export interface FeatureToggle {
  key: string;
  is_enabled: boolean;
  metadata?: Record<string, unknown>;
}

export interface Notification {
  id: number;
  type: 'order' | 'promotion' | 'price_drop' | 'system';
  title: string;
  body: string;
  data?: Record<string, unknown>;
  read_at: string | null;
  created_at: string;
}

export interface WishlistItem {
  id: number;
  product_id: number;
  product_name: string;
  product_slug: string;
  image_url: string | null;
  price: number;
  compare_at_price: number | null;
  in_stock: boolean;
  created_at: string;
}
