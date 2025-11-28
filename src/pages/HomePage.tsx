import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Zap, ShieldCheck, Leaf } from 'lucide-react';
import { Header } from '@/components/shop/Header';
import { ProductCard, ProductCardSkeleton } from '@/components/shop/ProductCard';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api-client';
import type { Product } from '@shared/types';
import { Toaster } from '@/components/ui/sonner';
import { CartDrawer } from '@/components/shop/CartDrawer';
async function fetchFeaturedProducts() {
  return api<{ items: Product[] }>('/api/products?limit=4');
}
export function HomePage() {
  const { data, isLoading } = useQuery({
    queryKey: ['featured-products'],
    queryFn: fetchFeaturedProducts,
  });
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <CartDrawer />
      <main className="flex-grow">
        {/* Hero Section */}
        <section className="relative bg-muted/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="py-24 md:py-32 lg:py-40 text-center">
              <h1 className="text-5xl md:text-7xl font-bold font-display tracking-tight text-foreground">
                Style, Perfected.
              </h1>
              <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
                Discover curated collections of high-quality t-shirts, designed for comfort and built to last. Your new favorite tee awaits.
              </p>
              <div className="mt-10 flex justify-center gap-4">
                <Button asChild size="lg" className="btn-gradient">
                  <Link to="/shop">
                    Shop Now <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link to="/shop">Explore Collections</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
        {/* Features Section */}
        <section>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="py-16 md:py-24">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                <div className="p-6">
                  <Zap className="h-10 w-10 mx-auto mb-4 text-primary" />
                  <h3 className="text-xl font-semibold">Premium Quality</h3>
                  <p className="mt-2 text-muted-foreground">
                    Only the best materials for a soft feel and lasting durability.
                  </p>
                </div>
                <div className="p-6">
                  <Leaf className="h-10 w-10 mx-auto mb-4 text-primary" />
                  <h3 className="text-xl font-semibold">Eco-Friendly</h3>
                  <p className="mt-2 text-muted-foreground">
                    Sustainably sourced cotton and eco-conscious printing.
                  </p>
                </div>
                <div className="p-6">
                  <ShieldCheck className="h-10 w-10 mx-auto mb-4 text-primary" />
                  <h3 className="text-xl font-semibold">Secure Checkout</h3>
                  <p className="mt-2 text-muted-foreground">
                    Your transactions are safe with our secure payment gateway.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
        {/* Featured Products Section */}
        <section className="bg-muted/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="py-16 md:py-24">
              <div className="text-center mb-12">
                <h2 className="text-4xl font-bold font-display">Featured Products</h2>
                <p className="mt-4 text-lg text-muted-foreground">
                  Hand-picked styles we think you'll love.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
                {isLoading
                  ? [...Array(4)].map((_, i) => <ProductCardSkeleton key={i} />)
                  : data?.items.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="bg-background border-t">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Tee Atelier. All Rights Reserved.</p>
          <p className="mt-1">Built with ❤️ at Cloudflare</p>
        </div>
      </footer>
      <Toaster richColors closeButton />
    </div>
  );
}