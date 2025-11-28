import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Star, ShieldCheck, Truck, Plus, Minus } from 'lucide-react';
import { Header } from '@/components/shop/Header';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/format';
import { api } from '@/lib/api-client';
import type { Product, Order } from '@shared/types';
import { useCartStore } from '@/hooks/use-cart';
import { toast } from 'sonner';
import { loadPayPalSDK } from '@/lib/paypal-client';
import { motion } from 'framer-motion';
async function fetchProductBySlug(slug: string) {
  return api<Product>(`/api/products/slug/${slug}`);
}
export function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { data: product, isLoading, error } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => fetchProductBySlug(slug!),
    enabled: !!slug,
  });
  const [selectedColor, setSelectedColor] = useState<{ name: string; hex: string } | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [isPayPalReady, setIsPayPalReady] = useState(false);
  const addItemToCart = useCartStore((s) => s.addItem);
  const clearCart = useCartStore((s) => s.clearCart);
  useEffect(() => {
    if (product) {
      setSelectedColor(product.colors[0] || null);
      setSelectedSize(product.sizes[0] || null);
    }
  }, [product]);
  useEffect(() => {
    if (product && !isPayPalReady) {
      loadPayPalSDK().then(() => setIsPayPalReady(true)).catch(console.error);
    }
  }, [product, isPayPalReady]);
  useEffect(() => {
    if (isPayPalReady && product && selectedColor && selectedSize) {
      const paypalButtonContainer = document.getElementById('paypal-button-container-product');
      if (paypalButtonContainer && window.paypal) {
        paypalButtonContainer.innerHTML = '';
        window.paypal.Buttons({
          createOrder: async () => {
            try {
              const res = await api<{ orderId: string }>('/api/paypal/create-order', {
                method: 'POST',
                body: JSON.stringify({
                  items: [{
                    productId: product.id,
                    name: product.name,
                    price: product.price,
                    quantity,
                    size: selectedSize,
                    color: selectedColor.name,
                  }],
                  total: product.price * quantity,
                }),
              });
              return res.orderId;
            } catch (err) {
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
            } catch (err) {
              toast.error('Failed to capture payment.');
            }
          },
        }).render('#paypal-button-container-product');
      }
    }
  }, [isPayPalReady, product, selectedColor, selectedSize, quantity, navigate, clearCart]);
  const handleAddToCart = () => {
    if (product && selectedColor && selectedSize) {
      addItemToCart(product, selectedSize, selectedColor);
    } else {
      toast.error("Please select a color and size.");
    }
  };
  if (isLoading) return <ProductPageSkeleton />;
  if (error || !product) return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow center">
        <p className="text-red-500">Could not load product. Please try again later.</p>
      </main>
    </div>
  );
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-8 md:py-10 lg:py-12">
            <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
              <div>
                <motion.div 
                  className="aspect-square rounded-lg overflow-hidden mb-4 shadow-lg"
                  whileHover={{ scale: 1.02 }}
                >
                  <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                </motion.div>
                <div className="grid grid-cols-4 gap-4">
                  {product.images.map((img, i) => (
                    <div key={i} className="aspect-square rounded-md overflow-hidden border-2 border-transparent hover:border-primary transition cursor-pointer">
                      <img src={img} alt={`${product.name} view ${i + 1}`} className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h1 className="text-3xl lg:text-4xl font-bold font-display mb-2">{product.name}</h1>
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`h-5 w-5 ${i < Math.round(product.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                    ))}
                  </div>
                  <span className="text-muted-foreground">{product.rating.toFixed(1)} stars</span>
                </div>
                <p className="text-3xl font-bold mb-6">{formatCurrency(product.price)}</p>
                <p className="text-muted-foreground mb-6">{product.description}</p>
                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-2">Color: {selectedColor?.name}</h3>
                    <div className="flex gap-2">
                      {product.colors.map((color) => (
                        <button
                          key={color.name}
                          onClick={() => setSelectedColor(color)}
                          className={cn(
                            "h-8 w-8 rounded-full border-2 transition focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
                            selectedColor?.name === color.name ? 'border-primary' : 'border-transparent'
                          )}
                        >
                          <span
                            className="h-full w-full rounded-full block border border-border"
                            style={{ backgroundColor: color.hex }}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-2">Size</h3>
                    <div className="flex gap-2">
                      {product.sizes.map((size) => (
                        <Button
                          key={size}
                          variant={selectedSize === size ? 'default' : 'outline'}
                          onClick={() => setSelectedSize(size)}
                          className="transition-all"
                        >
                          {size}
                        </Button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-2">Quantity</h3>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="icon" onClick={() => setQuantity(q => Math.max(1, q - 1))}>
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="w-12 text-center font-semibold text-lg">{quantity}</span>
                      <Button variant="outline" size="icon" onClick={() => setQuantity(q => q + 1)}>
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
                <div className="mt-8 space-y-4">
                  <Button size="lg" className="w-full" onClick={handleAddToCart}>Add to Cart</Button>
                  <div id="paypal-button-container-product" className="w-full min-h-[44px]"></div>
                </div>
                <div className="mt-8 space-y-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Truck className="h-5 w-5 text-primary" />
                    <span>Free shipping on orders over $50</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-primary" />
                    <span>30-Day Money-Back Guarantee</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
function ProductPageSkeleton() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-8 md:py-10 lg:py-12">
            <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
              <div>
                <Skeleton className="aspect-square w-full rounded-lg mb-4" />
                <div className="grid grid-cols-4 gap-4">
                  <Skeleton className="aspect-square w-full rounded-md" />
                  <Skeleton className="aspect-square w-full rounded-md" />
                  <Skeleton className="aspect-square w-full rounded-md" />
                  <Skeleton className="aspect-square w-full rounded-md" />
                </div>
              </div>
              <div className="space-y-6">
                <Skeleton className="h-10 w-3/4" />
                <Skeleton className="h-6 w-1/4" />
                <Skeleton className="h-12 w-1/3" />
                <Skeleton className="h-20 w-full" />
                <div className="space-y-4">
                  <Skeleton className="h-8 w-1/4" />
                  <div className="flex gap-2">
                    <Skeleton className="h-10 w-16" />
                    <Skeleton className="h-10 w-16" />
                    <Skeleton className="h-10 w-16" />
                  </div>
                </div>
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}