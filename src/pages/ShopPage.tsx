import { useQuery } from '@tanstack/react-query';
import { FadersHorizontal } from 'lucide-react';
import { Header } from '@/components/shop/Header';
import { ProductCard, ProductCardSkeleton } from '@/components/shop/ProductCard';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api-client';
import type { Product } from '@shared/types';
async function fetchProducts() {
  return api<{ items: Product[] }>('/api/products');
}
export function ShopPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['products'],
    queryFn: fetchProducts,
  });
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-8 md:py-10 lg:py-12">
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-4xl font-bold font-display">Shop All Tees</h1>
              <Button variant="outline">
                <FadersHorizontal className="mr-2 h-4 w-4" />
                Filter
              </Button>
            </div>
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
                {[...Array(8)].map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : error ? (
              <div className="text-center py-20">
                <p className="text-red-500">Failed to load products. Please try again later.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
                {data?.items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}