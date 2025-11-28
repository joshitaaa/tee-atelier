import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { CartItem, Product } from '@shared/types';
import { toast } from 'sonner';
const CART_STORAGE_KEY = 'tee-atelier-cart';
type CartState = {
  items: CartItem[];
  isDrawerOpen: boolean;
};
type CartActions = {
  addItem: (product: Product, size: string, color: { name: string; hex: string }) => void;
  removeItem: (productId: string, size: string, colorName: string) => void;
  updateQuantity: (productId: string, size: string, colorName: string, quantity: number) => void;
  clearCart: () => void;
  toggleDrawer: () => void;
  setDrawerOpen: (isOpen: boolean) => void;
};
const getInitialState = (): CartState => {
  try {
    const storedState = localStorage.getItem(CART_STORAGE_KEY);
    if (storedState) {
      return JSON.parse(storedState);
    }
  } catch (error) {
    console.error("Failed to parse cart from localStorage", error);
  }
  return { items: [], isDrawerOpen: false };
};
export const useCartStore = create<CartState & CartActions>()(
  immer((set) => ({
    ...getInitialState(),
    addItem: (product, size, color) =>
      set((state) => {
        const existingItem = state.items.find(
          (item) =>
            item.id === product.id &&
            item.selectedSize === size &&
            item.selectedColor.name === color.name
        );
        if (existingItem) {
          existingItem.quantity += 1;
        } else {
          state.items.push({
            ...product,
            quantity: 1,
            selectedSize: size,
            selectedColor: color,
          });
        }
        toast.success(`${product.name} added to cart!`);
        state.isDrawerOpen = true;
      }),
    removeItem: (productId, size, colorName) =>
      set((state) => {
        state.items = state.items.filter(
          (item) =>
            !(item.id === productId && item.selectedSize === size && item.selectedColor.name === colorName)
        );
        toast.info("Item removed from cart.");
      }),
    updateQuantity: (productId, size, colorName, quantity) =>
      set((state) => {
        const item = state.items.find(
          (item) =>
            item.id === productId && item.selectedSize === size && item.selectedColor.name === colorName
        );
        if (item) {
          if (quantity > 0) {
            item.quantity = quantity;
          } else {
            state.items = state.items.filter(
              (i) =>
                !(i.id === productId && i.selectedSize === size && i.selectedColor.name === colorName)
            );
          }
        }
      }),
    clearCart: () => set({ items: [] }),
    toggleDrawer: () => set((state) => ({ isDrawerOpen: !state.isDrawerOpen })),
    setDrawerOpen: (isOpen) => set({ isDrawerOpen: isOpen }),
  }))
);
// Persist state to localStorage
useCartStore.subscribe((state) => {
  const stateToPersist = { items: state.items, isDrawerOpen: state.isDrawerOpen };
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(stateToPersist));
});
// Selectors
export const useCartItems = () => useCartStore((state) => state.items);
export const useCartTotal = () => useCartStore((state) =>
  state.items.reduce((total, item) => total + item.price * item.quantity, 0)
);
export const useCartItemCount = () => useCartStore((state) =>
  state.items.reduce((count, item) => count + item.quantity, 0)
);
export const useIsCartDrawerOpen = () => useCartStore((state) => state.isDrawerOpen);