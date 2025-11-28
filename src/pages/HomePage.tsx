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
import { motion } from 'framer-motion';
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
              <motion.h1 
                className="text-5xl md:text-7xl font-bold font-display tracking-tight text-foreground"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                Style, Perfected.
              </motion.h1>
              <motion.p 
                className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                Discover curated collections of high-quality t-shirts, designed for comfort and built to last. Your new favorite tee awaits.
              </motion.p>
              <motion.div 
                className="mt-10 flex justify-center gap-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <Button asChild size="lg" className="bg-gradient-primary text-primary-foreground hover:scale-105 transition-transform duration-200">
                  <Link to="/shop">
                    Shop Now <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link to="/shop">Explore Collections</Link>
                </Button>
              </motion.div>
            </div>
          </div>
        </section>
        {/* Features Section */}
        <section>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="py-16 md:py-24">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                <motion.div 
                  className="p-6"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  viewport={{ once: true }}
                >
                  <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <Zap className="h-10 w-10 mx-auto mb-4 text-primary" />
                  </motion.div>
                  <h3 className="text-xl font-semibold">Premium Quality</h3>
                  <p className="mt-2 text-muted-foreground">
                    Only the best materials for a soft feel and lasting durability.
                  </p>
                </motion.div>
                <motion.div 
                  className="p-6"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  viewport={{ once: true }}
                >
                   <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                  >
                    <Leaf className="h-10 w-10 mx-auto mb-4 text-primary" />
                  </motion.div>
                  <h3 className="text-xl font-semibold">Eco-Friendly</h3>
                  <p className="mt-2 text-muted-foreground">
                    Sustainably sourced cotton and eco-conscious printing.
                  </p>
                </motion.div>
                <motion.div 
                  className="p-6"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  viewport={{ once: true }}
                >
                   <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                  >
                    <ShieldCheck className="h-10 w-10 mx-auto mb-4 text-primary" />
                  </motion.div>
                  <h3 className="text-xl font-semibold">Secure Checkout</h3>
                  <p className="mt-2 text-muted-foreground">
                    Your transactions are safe with our secure payment gateway.
                  </p>
                </motion.div>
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