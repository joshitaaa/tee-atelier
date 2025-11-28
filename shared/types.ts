export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
// E-commerce types
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number; // in cents
  images: string[];
  colors: { name: string; hex: string }[];
  sizes: string[];
  slug: string;
  rating: number;
}
export interface CartItem extends Product {
  quantity: number;
  selectedSize: string;
  selectedColor: { name: string; hex: string };
}
export interface Order {
  id: string;
  items: {
    productId: string;
    name: string;
    price: number;
    quantity: number;
    size: string;
    color: string;
  }[];
  total: number;
  status: 'CREATED' | 'CAPTURED' | 'FAILED';
  createdAt: number;
  paymentId?: string;
}
// Minimal real-world chat example types (shared by frontend and worker)
export interface User {
  id: string;
  name: string;
}
export interface Chat {
  id: string;
  title: string;
}
export interface ChatMessage {
  id: string;
  chatId: string;
  userId: string;
  text: string;
  ts: number; // epoch millis
}