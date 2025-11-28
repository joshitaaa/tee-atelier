import { useQuery } from '@tanstack/react-query';
import { SlidersHorizontal } from 'lucide-react';
import { Header } from '@/components/shop/Header';
import { ProductCard, ProductCardSkeleton } from '@/components/shop/ProductCard';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api-client';
import type { Product } from '@shared/types';
import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiltersSidebar, Filters } from '@/components/shop/FiltersSidebar';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
const DEFAULT_FILTERS: Filters = {
  categories: [],
  priceRange: [0, 10000],
  color: '',
};
async function fetchProducts() {
  return api<{ items: Product[] }>('/api/products');
}
export function ShopPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['products'],
    queryFn: fetchProducts,
  });
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState<Filters>(() => {
    const params = Object.fromEntries(searchParams.entries());
    return {
      categories: params.categories ? params.categories.split(',') : DEFAULT_FILTERS.categories,
      priceRange: params.price ? params.price.split(',').map(Number) as [number, number] : DEFAULT_FILTERS.priceRange,
      color: params.color || DEFAULT_FILTERS.color,
    };
  });
  const handleFilterChange = (newFilters: Filters) => {
    setFilters(newFilters);
    const params = new URLSearchParams();
    if (newFilters.categories.length > 0) params.set('categories', newFilters.categories.join(','));
    if (newFilters.priceRange[0] !== 0 || newFilters.priceRange[1] !== 10000) params.set('price', newFilters.priceRange.join(','));
    if (newFilters.color) params.set('color', newFilters.color);
    setSearchParams(params);
  };
  const clearFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setSearchParams({});
  };
  const filteredProducts = useMemo(() => {
    if (!data?.items) return [];
    return data.items.filter(product => {
      const { categories, priceRange, color } = filters;
      const price = product.price;
      const matchesCategory = categories.length === 0 || categories.some(c => product.name.includes(c.slice(0, -1))); // Mock logic
      const matchesPrice = price >= priceRange[0] && price <= priceRange[1];
      const matchesColor = !color || product.colors.some(c => c.name === color);
      return matchesCategory && matchesPrice && matchesColor;
    });
  }, [data, filters]);
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
  };
  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 },
  };
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-8 md:py-10 lg:py-12">
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-4xl font-bold font-display">Shop All Tees</h1>
              <div className="lg:hidden">
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="outline">
                      <SlidersHorizontal className="mr-2 h-4 w-4" />
                      Filter
                    </Button>
                  </SheetTrigger>
                  <SheetContent>
                    <FiltersSidebar filters={filters} onFilterChange={handleFilterChange} onClearFilters={clearFilters} />
                  </SheetContent>
                </Sheet>
              </div>
            </div>
            <div className="flex gap-8">
              <div className="hidden lg:block">
                <FiltersSidebar filters={filters} onFilterChange={handleFilterChange} onClearFilters={clearFilters} />
              </div>
              <div className="flex-1">
                {isLoading ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 md:gap-8">
                    {[...Array(6)].map((_, i) => <ProductCardSkeleton key={i} />)}
                  </div>
                ) : error ? (
                  <div className="text-center py-20">
                    <p className="text-red-500">Failed to load products. Please try again later.</p>
                  </div>
                ) : filteredProducts.length > 0 ? (
                  <motion.div
                    className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 md:gap-8"
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                  >
                    {filteredProducts.map(product => (
                      <motion.div key={product.id} variants={itemVariants}>
                        <ProductCard product={product} />
                      </motion.div>
                    ))}
                  </motion.div>
                ) : (
                  <div className="text-center py-20">
                    <h2 className="text-2xl font-semibold">No Products Found</h2>
                    <p className="text-muted-foreground mt-2">Try adjusting your filters to find what you're looking for.</p>
                    <Button onClick={clearFilters} className="mt-4">Clear Filters</Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}