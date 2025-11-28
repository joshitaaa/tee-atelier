import { Link, NavLink } from 'react-router-dom';
import { Search, ShoppingCart, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useCartItemCount, useCartStore } from '@/hooks/use-cart';
import { SearchAutocomplete } from './SearchAutocomplete';
export function Header() {
  const itemCount = useCartItemCount();
  const toggleDrawer = useCartStore((s) => s.toggleDrawer);
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-orange-400 to-orange-600" />
              <span className="font-bold font-display text-xl">Tee Atelier</span>
            </Link>
            <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
              <NavLink to="/shop" className={({ isActive }) =>
                `transition-colors hover:text-foreground/80 ${isActive ? 'text-foreground' : 'text-foreground/60'}`
              }>
                Shop
              </NavLink>
               <NavLink to="/admin" className={({ isActive }) =>
                `transition-colors hover:text-foreground/80 ${isActive ? 'text-foreground' : 'text-foreground/60'}`
              }>
                Admin
              </NavLink>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <SearchAutocomplete />
            <Button variant="ghost" size="icon" className="md:hidden">
              <Search className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" className="relative" onClick={toggleDrawer}>
              <ShoppingCart className="h-5 w-5" />
              {itemCount > 0 && (
                <Badge variant="destructive" className="absolute -top-2 -right-2 h-5 w-5 justify-center rounded-full p-0 text-xs">
                  {itemCount}
                </Badge>
              )}
            </Button>
            <ThemeToggle className="relative top-auto right-auto" />
            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}