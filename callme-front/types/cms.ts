export interface CmsPage {
  id: number;
  slug: string;
  title: string;
  content: string;
  blocks: CmsBlock[];
  meta_title: string | null;
  meta_description: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface CmsBlock {
  id: string;
  type: CmsBlockType;
  data: Record<string, unknown>;
  sort_order: number;
}

export type CmsBlockType =
  | 'hero'
  | 'banner'
  | 'product_grid'
  | 'text'
  | 'image'
  | 'video'
  | 'countdown';

export interface Banner {
  id: number;
  title: string;
  subtitle: string | null;
  image_url: string;
  link_url: string | null;
  is_active: boolean;
  sort_order: number;
}

export interface Slider {
  id: number;
  title: string;
  subtitle: string | null;
  image_url: string;
  link_url: string | null;
  button_text: string | null;
  is_active: boolean;
  sort_order: number;
}

export interface LandingSection {
  id: number;
  type: string;
  title: string | null;
  data: Record<string, unknown>;
  sort_order: number;
}
