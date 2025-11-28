import { Link, useNavigate } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingCart } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCartStore, useCartItems, useCartTotal, useIsCartDrawerOpen } from '@/hooks/use-cart';
import { formatCurrency } from '@/lib/format';
import { api } from '@/lib/api-client';
import { loadPayPalSDK } from '@/lib/paypal-client';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import type { Order } from '@shared/types';
export function CartDrawer() {
  const isOpen = useIsCartDrawerOpen();
  const setDrawerOpen = useCartStore((s) => s.setDrawerOpen);
  const items = useCartItems();
  const total = useCartTotal();
  const { updateQuantity, removeItem, clearCart } = useCartStore.getState();
  const navigate = useNavigate();
  const [isPayPalReady, setIsPayPalReady] = useState(false);
  useEffect(() => {
    if (isOpen && items.length > 0 && !isPayPalReady) {
      loadPayPalSDK().then(() => setIsPayPalReady(true)).catch(console.error);
    }
  }, [isOpen, items.length, isPayPalReady]);
  useEffect(() => {
    if (isPayPalReady && isOpen && items.length > 0) {
      const paypalButtonContainer = document.getElementById('paypal-button-container-drawer');
      if (paypalButtonContainer && window.paypal) {
        paypalButtonContainer.innerHTML = '';
        window.paypal.Buttons({
          createOrder: async () => {
            try {
              const res = await api<{orderId: string;}>('/api/paypal/create-order', {
                method: 'POST',
                body: JSON.stringify({
                  items: items.map((item) => ({
                    productId: item.id,
                    name: item.name,
                    price: item.price,
                    quantity: item.quantity,
                    size: item.selectedSize,
                    color: item.selectedColor.name
                  })),
                  total
                })
              });
              return res.orderId;
            } catch (error) {
              toast.error('Failed to create PayPal order.');
              console.error(error);
              return '';
            }
          },
          onApprove: async (data: { orderID: string; payerID: string; }) => {
            try {
              const res = await api<Order>('/api/paypal/capture-order', {
                method: 'POST',
                body: JSON.stringify({ orderId: data.orderID, paymentId: data.payerID })
              });
              clearCart();
              setDrawerOpen(false);
              navigate(`/order-confirmation/${res.id}`);
            } catch (error) {
              toast.error('Failed to capture payment.');
              console.error(error);
            }
          }
        }).render('#paypal-button-container-drawer');
      }
    }
  }, [isPayPalReady, isOpen, items, total, navigate, clearCart, setDrawerOpen]);
  return (
    <Sheet open={isOpen} onOpenChange={setDrawerOpen}>
      <SheetContent className="w-[400px] sm:w-[540px] flex flex-col">
        <SheetHeader>
          <SheetTitle>Shopping Cart ({items.reduce((acc, item) => acc + item.quantity, 0)})</SheetTitle>
        </SheetHeader>
        {items.length > 0 ?
        <>
            <ScrollArea className="flex-grow pr-4 -mr-4">
              <div className="space-y-4">
                {items.map((item) =>
              <div key={`${item.id}-${item.selectedSize}-${item.selectedColor.name}`} className="flex gap-4">
                    <img src={item.images[0]} alt={item.name} className="w-24 h-24 rounded-md object-cover" />
                    <div className="flex-grow">
                      <h3 className="font-semibold">{item.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {item.selectedSize} / {item.selectedColor.name}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.id, item.selectedSize, item.selectedColor.name, item.quantity - 1)}>
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="w-8 text-center">{item.quantity}</span>
                        <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.id, item.selectedSize, item.selectedColor.name, item.quantity + 1)}>
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{formatCurrency(item.price * item.quantity)}</p>
                      <Button variant="ghost" size="icon" className="text-muted-foreground h-8 w-8 mt-2" onClick={() => removeItem(item.id, item.selectedSize, item.selectedColor.name)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
              )}
              </div>
            </ScrollArea>
            <SheetFooter className="mt-auto pt-4 border-t">
              <div className="w-full space-y-4">
                <div className="flex justify-between font-semibold text-lg">
                  <span>Subtotal</span>
                  <span>{formatCurrency(total)}</span>
                </div>
                <p className="text-sm text-muted-foreground text-center">Shipping & taxes calculated at checkout.</p>
                <Button asChild size="lg" className="w-full" onClick={() => setDrawerOpen(false)}>
                  <Link to="/cart">Go to Checkout</Link>
                </Button>
                <div id="paypal-button-container-drawer" className="w-full min-h-[44px]"></div>
              </div>
            </SheetFooter>
          </> :
        <div className="flex-grow flex flex-col items-center justify-center text-center">
            <ShoppingCart className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold">Your cart is empty</h3>
            <p className="text-muted-foreground">Add some amazing tees to get started.</p>
            <Button asChild className="mt-4" onClick={() => setDrawerOpen(false)}>
              <Link to="/shop">Continue Shopping</Link>
            </Button>
          </div>
        }
      </SheetContent>
    </Sheet>);
}