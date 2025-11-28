import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";
import { MOCK_PRODUCTS } from "@shared/mock-data";
import { X } from "lucide-react";
import { Button } from "../ui/button";
// Create static lists of categories and colors from mock data
const ALL_CATEGORIES = ["New Arrivals", "Best Sellers", "Sale"];
const ALL_COLORS = MOCK_PRODUCTS.flatMap(p => p.colors).reduce((acc, color) => {
  if (!acc.some(c => c.name === color.name)) {
    acc.push(color);
  }
  return acc;
}, [] as { name: string; hex: string }[]);
export type Filters = {
  categories: string[];
  priceRange: [number, number];
  color: string;
};
interface FiltersSidebarProps {
  filters: Filters;
  onFilterChange: (newFilters: Filters) => void;
  onClearFilters: () => void;
}
export function FiltersSidebar({ filters, onFilterChange, onClearFilters }: FiltersSidebarProps) {
  const handleCategoryChange = (category: string, checked: boolean) => {
    const newCategories = checked
      ? [...filters.categories, category]
      : filters.categories.filter(c => c !== category);
    onFilterChange({ ...filters, categories: newCategories });
  };
  const handlePriceChange = (value: [number, number]) => {
    onFilterChange({ ...filters, priceRange: value });
  };
  const handleColorChange = (colorName: string) => {
    onFilterChange({ ...filters, color: colorName });
  };
  return (
    <aside className="w-full lg:w-72 lg:sticky top-20 self-start">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Filters</h2>
        <Button variant="ghost" size="sm" onClick={onClearFilters}>
          Clear all
        </Button>
      </div>
      <div className="space-y-8">
        {/* Categories */}
        <div>
          <h3 className="font-semibold mb-4">Category</h3>
          <div className="space-y-2">
            {ALL_CATEGORIES.map(category => (
              <div key={category} className="flex items-center space-x-2">
                <Checkbox
                  id={category}
                  checked={filters.categories.includes(category)}
                  onCheckedChange={(checked) => handleCategoryChange(category, !!checked)}
                />
                <Label htmlFor={category} className="cursor-pointer">{category}</Label>
              </div>
            ))}
          </div>
        </div>
        {/* Price Range */}
        <div>
          <h3 className="font-semibold mb-4">Price Range</h3>
          <Slider
            min={0}
            max={10000}
            step={100}
            value={filters.priceRange}
            onValueChange={handlePriceChange}
          />
          <div className="flex justify-between text-sm text-muted-foreground mt-2">
            <span>{formatCurrency(filters.priceRange[0])}</span>
            <span>{formatCurrency(filters.priceRange[1])}</span>
          </div>
        </div>
        {/* Colors */}
        <div>
          <h3 className="font-semibold mb-4">Color</h3>
          <RadioGroup value={filters.color} onValueChange={handleColorChange} className="flex flex-wrap gap-2">
            {ALL_COLORS.map(color => (
              <RadioGroupItem
                key={color.name}
                value={color.name}
                id={`color-${color.name}`}
                className="sr-only"
              />
            ))}
            {ALL_COLORS.map(color => (
              <Label
                key={color.name}
                htmlFor={`color-${color.name}`}
                className={cn(
                  "h-8 w-8 rounded-full border-2 transition-transform duration-200 cursor-pointer flex items-center justify-center",
                  filters.color === color.name ? 'border-primary scale-110' : 'border-transparent'
                )}
              >
                <span
                  className="h-full w-full rounded-full block border border-border"
                  style={{ backgroundColor: color.hex }}
                />
              </Label>
            ))}
          </RadioGroup>
        </div>
      </div>
    </aside>
  );
}