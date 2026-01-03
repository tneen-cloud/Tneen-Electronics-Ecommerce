export interface GalleryItem {
  id: string;
  type: 'image' | 'video';
  url: string;
  thumbnail?: string;
  alt?: string;
}

export interface Product {
  id: string;
  name: string;
  price: number; // USD only
  brand: string;
  specs: {
    processor?: string;
    ram?: string;
    storage?: string;
    screen?: string;
    gpu?: string;
    features?: string[];
    battery?: string;
    weight?: string;
    os?: string;
    ports?: string[];
    connectivity?: string[];
    display?: string;
    keyboard?: string;
    webcam?: string;
    audio?: string;
  };
  image?: string;
  gallery?: GalleryItem[];
  variants?: Product[]; // Variants of the same model
  modelNumber?: string; // Model number for grouping
}

export interface CartItem extends Product {
  quantity: number;
}

