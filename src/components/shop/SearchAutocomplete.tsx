import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Command, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { api } from '@/lib/api-client';
import type { Product } from '@shared/types';
import { Search } from 'lucide-react';
import { useDebounce } from 'react-use';
async function searchProducts(query: string) {
  if (!query) return { items: [] };
  // Note: The backend doesn't support search yet, so this will return all products.
  // We will filter client-side as a fallback for the demo.
  return api<{ items: Product[] }>(`/api/products`);
}
export function SearchAutocomplete() {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const navigate = useNavigate();
  useDebounce(() => setDebouncedQuery(searchQuery), 300, [searchQuery]);
  const { data, isLoading } = useQuery({
    queryKey: ['product-search', debouncedQuery],
    queryFn: () => searchProducts(debouncedQuery),
    enabled: !!debouncedQuery,
  });
  const handleSelect = useCallback((slug: string) => {
    setOpen(false);
    navigate(`/product/${slug}`);
  }, [navigate]);
  // Client-side filtering as backend doesn't support search query param yet
  const filteredItems = data?.items.filter(item =>
    item.name.toLowerCase().includes(debouncedQuery.toLowerCase())
  ) ?? [];
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <div className="relative w-64 hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Command className="rounded-lg border shadow-sm">
            <CommandInput
              placeholder="Search products..."
              className="pl-9"
              value={searchQuery}
              onValueChange={setSearchQuery}
              onFocus={() => setOpen(true)}
            />
          </Command>
        </div>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
        <Command>
          <CommandList>
            {isLoading && <CommandEmpty>Loading...</CommandEmpty>}
            {!isLoading && debouncedQuery && filteredItems.length === 0 && <CommandEmpty>No results found.</CommandEmpty>}
            {filteredItems.length > 0 && (
              <CommandGroup heading="Suggestions">
                {filteredItems.map(product => (
                  <CommandItem key={product.id} onSelect={() => handleSelect(product.slug)} className="flex items-center gap-4 cursor-pointer">
                    <img src={product.images[0]} alt={product.name} className="w-10 h-10 object-cover rounded-sm" />
                    <span>{product.name}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}