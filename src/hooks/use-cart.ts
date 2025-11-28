import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { CartItem, Product, Order } from '@shared/types';
import { toast } from 'sonner';
const CART_STORAGE_KEY = 'tee-atelier-cart';
const VALID_COUPONS = {
  'SAVE10': 0.10, // 10% discount
};
type CartState = {
  items: CartItem[];
  isDrawerOpen: boolean;
  userId: string | null;
  ordersHistory: Order[];
  appliedCoupon: string | null;
};
type CartActions = {
  addItem: (product: Product, size: string, color: { name: string; hex: string }) => void;
  removeItem: (productId: string, size: string, colorName: string) => void;
  updateQuantity: (productId: string, size: string, colorName: string, quantity: number) => void;
  clearCart: () => void;
  toggleDrawer: () => void;
  setDrawerOpen: (isOpen: boolean) => void;
  setUser: (userId: string) => void;
  loadHistory: (orders: Order[]) => void;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;
};
const getInitialState = (): CartState => {
  try {
    const storedState = localStorage.getItem(CART_STORAGE_KEY);
    if (storedState) {
      const parsed = JSON.parse(storedState);
      return {
        items: parsed.items || [],
        isDrawerOpen: parsed.isDrawerOpen || false,
        userId: parsed.userId || null,
        ordersHistory: parsed.ordersHistory || [],
        appliedCoupon: parsed.appliedCoupon || null,
      };
    }
  } catch (error) {
    console.error("Failed to parse cart from localStorage", error);
  }
  return { items: [], isDrawerOpen: false, userId: null, ordersHistory: [], appliedCoupon: null };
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
    clearCart: () => set((state) => {
      state.items = [];
      state.appliedCoupon = null;
    }),
    toggleDrawer: () => set((state) => ({ isDrawerOpen: !state.isDrawerOpen })),
    setDrawerOpen: (isOpen) => set({ isDrawerOpen: isOpen }),
    setUser: (userId) => set({ userId }),
    loadHistory: (orders) => set({ ordersHistory: orders }),
    applyCoupon: (code) => {
      const upperCode = code.toUpperCase();
      if (VALID_COUPONS[upperCode as keyof typeof VALID_COUPONS]) {
        set({ appliedCoupon: upperCode });
        toast.success(`Coupon "${upperCode}" applied!`);
        return true;
      }
      toast.error("Invalid coupon code.");
      return false;
    },
    removeCoupon: () => set({ appliedCoupon: null }),
  }))
);
// Persist state to localStorage
useCartStore.subscribe((state) => {
  const { items, isDrawerOpen, userId, ordersHistory, appliedCoupon } = state;
  const stateToPersist = { items, isDrawerOpen, userId, ordersHistory, appliedCoupon };
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(stateToPersist));
});
// Selectors
export const useCartItems = () => useCartStore((state) => state.items);
export const useCartSubtotal = () => useCartStore((state) =>
  state.items.reduce((total, item) => total + item.price * item.quantity, 0)
);
export const useCartItemCount = () => useCartStore((state) =>
  state.items.reduce((count, item) => count + item.quantity, 0)
);
export const useIsCartDrawerOpen = () => useCartStore((state) => state.isDrawerOpen);
export const useAppliedCoupon = () => useCartStore((state) => state.appliedCoupon);
export const useCartTotals = () => {
  const subtotal = useCartSubtotal();
  const appliedCoupon = useAppliedCoupon();
  const shippingCost = subtotal > 5000 || subtotal === 0 ? 0 : 500;
  const discount = appliedCoupon ? subtotal * VALID_COUPONS[appliedCoupon as keyof typeof VALID_COUPONS] : 0;
  const total = subtotal - discount + shippingCost;
  return {
    subtotal,
    shippingCost,
    discount,
    total,
    appliedCoupon,
    couponDiscountPercentage: appliedCoupon ? VALID_COUPONS[appliedCoupon as keyof typeof VALID_COUPONS] * 100 : 0,
  };
};