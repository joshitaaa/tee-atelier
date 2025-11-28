import { Link, useNavigate } from 'react-router-dom';
import { Header } from '@/components/shop/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useCartItems, useCartStore, useCartTotals } from '@/hooks/use-cart';
import { formatCurrency } from '@/lib/format';
import { Plus, Minus, Trash2, ShoppingCart, X } from 'lucide-react';
import { api } from '@/lib/api-client';
import { toast } from 'sonner';
import { loadPayPalSDK } from '@/lib/paypal-client';
import { useEffect, useState } from 'react';
import type { Order } from '@shared/types';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
export function CartPage() {
  const items = useCartItems();
  const { subtotal, shippingCost, discount, total, appliedCoupon, couponDiscountPercentage } = useCartTotals();
  const { updateQuantity, removeItem, clearCart, applyCoupon, removeCoupon } = useCartStore.getState();
  const navigate = useNavigate();
  const [isPayPalReady, setIsPayPalReady] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  useEffect(() => {
    if (items.length > 0 && !isPayPalReady) {
      loadPayPalSDK().then(() => setIsPayPalReady(true)).catch(console.error);
    }
  }, [items.length, isPayPalReady]);
  useEffect(() => {
    if (isPayPalReady && items.length > 0) {
      const paypalButtonContainer = document.getElementById('paypal-button-container-cart');
      if (paypalButtonContainer && window.paypal) {
        paypalButtonContainer.innerHTML = '';
        window.paypal.Buttons({
          createOrder: async () => {
            try {
              const res = await api<{ orderId: string }>('/api/paypal/create-order', {
                method: 'POST',
                body: JSON.stringify({
                  items: items.map(item => ({
                    productId: item.id,
                    name: item.name,
                    price: item.price,
                    quantity: item.quantity,
                    size: item.selectedSize,
                    color: item.selectedColor.name,
                  })),
                  total,
                }),
              });
              return res.orderId;
            } catch (error) {
              toast.error('Failed to create PayPal order.');
              return '';
            }
          },
          onApprove: async (data: { orderID: string; payerID: string; }) => {
            try {
              const res = await api<Order>('/api/paypal/capture-order', {
                method: 'POST',
                body: JSON.stringify({ orderId: data.orderID, paymentId: data.payerID }),
              });
              clearCart();
              navigate(`/order-confirmation/${res.id}`);
            } catch (error) {
              toast.error('Failed to capture payment.');
            }
          },
        }).render('#paypal-button-container-cart');
      }
    }
  }, [isPayPalReady, items, total, navigate, clearCart]);
  const handleGuestCheckout = async () => {
    try {
      const res = await api<Order>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: items.map(item => ({
            productId: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            size: item.selectedSize,
            color: item.selectedColor.name,
          })),
          total,
        }),
      });
      clearCart();
      navigate(`/order-confirmation/${res.id}`);
    } catch (error) {
      toast.error('Failed to complete order.');
    }
  };
  const handleApplyCoupon = () => {
    if (couponCode.trim()) {
      applyCoupon(couponCode.trim());
    }
  };
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow bg-muted/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-8 md:py-10 lg:py-12">
            <h1 className="text-4xl font-bold font-display mb-8">Your Cart</h1>
            {items.length > 0 ? (
              <div className="grid lg:grid-cols-3 gap-8 items-start">
                <div className="lg:col-span-2">
                  <Card>
                    <CardContent className="p-6 space-y-6">
                      {items.map((item) => (
                        <div key={`${item.id}-${item.selectedSize}-${item.selectedColor.name}`} className="flex flex-col sm:flex-row gap-4">
                          <img src={item.images[0]} alt={item.name} className="w-full sm:w-32 h-32 rounded-md object-cover" />
                          <div className="flex-grow">
                            <h3 className="font-semibold text-lg">{item.name}</h3>
                            <p className="text-sm text-muted-foreground">{item.selectedSize} / {item.selectedColor.name}</p>
                            <p className="text-md font-medium mt-1">{formatCurrency(item.price)}</p>
                          </div>
                          <div className="flex items-center sm:flex-col justify-between">
                            <div className="flex items-center gap-2">
                              <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.id, item.selectedSize, item.selectedColor.name, item.quantity - 1)}>
                                <Minus className="h-4 w-4" />
                              </Button>
                              <span className="w-8 text-center">{item.quantity}</span>
                              <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.id, item.selectedSize, item.selectedColor.name, item.quantity + 1)}>
                                <Plus className="h-4 w-4" />
                              </Button>
                            </div>
                            <Button variant="ghost" size="icon" className="text-muted-foreground h-8 w-8" onClick={() => removeItem(item.id, item.selectedSize, item.selectedColor.name)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </div>
                <div className="lg:sticky top-24">
                  <Card>
                    <CardHeader>
                      <CardTitle>Order Summary</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>{formatCurrency(subtotal)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Shipping</span>
                        <span>{shippingCost > 0 ? formatCurrency(shippingCost) : 'Free'}</span>
                      </div>
                      {appliedCoupon && (
                        <div className="flex justify-between text-green-600">
                          <span>Discount ({couponDiscountPercentage}%)</span>
                          <span>-{formatCurrency(discount)}</span>
                        </div>
                      )}
                      <Separator />
                      <div className="flex justify-between font-bold text-lg">
                        <span>Total</span>
                        <span>{formatCurrency(total)}</span>
                      </div>
                      <Separator />
                      {!appliedCoupon ? (
                        <div className="flex gap-2">
                          <Input placeholder="Coupon code" value={couponCode} onChange={(e) => setCouponCode(e.target.value)} />
                          <Button onClick={handleApplyCoupon}>Apply</Button>
                        </div>
                      ) : (
                        <div className="flex justify-between items-center">
                          <Badge>
                            {appliedCoupon}
                            <Button variant="ghost" size="icon" className="h-4 w-4 ml-1" onClick={removeCoupon}>
                              <X className="h-3 w-3" />
                            </Button>
                          </Badge>
                          <span className="text-sm text-green-600">Coupon applied!</span>
                        </div>
                      )}
                    </CardContent>
                    <CardFooter className="flex-col gap-2">
                      <Button size="lg" className="w-full" onClick={handleGuestCheckout}>Complete Order (Mock)</Button>
                      <div id="paypal-button-container-cart" className="w-full min-h-[44px]"></div>
                    </CardFooter>
                  </Card>
                </div>
              </div>
            ) : (
              <div className="text-center py-20">
                <ShoppingCart className="h-24 w-24 text-muted-foreground mx-auto mb-4" />
                <h2 className="text-2xl font-semibold mb-2">Your cart is empty</h2>
                <p className="text-muted-foreground mb-6">Looks like you haven't added anything to your cart yet.</p>
                <Button asChild>
                  <Link to="/shop">Start Shopping</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}