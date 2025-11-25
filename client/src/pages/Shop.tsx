import { useEffect, useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { fetchProducts } from '../api/products';
import { fetchHamsters } from '../api/hamsters';
import { Product } from '../types';
import ProductCard from '../components/ProductCard';
import { Search, Filter, X } from 'lucide-react';

const Shop = () => {
  const { category } = useParams<{ category?: string }>();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(category);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'price-low' | 'price-high'>('name');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000]);
  const [breedFilter, setBreedFilter] = useState<string>('');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    setSelectedCategory(category);
  }, [category]);

  useEffect(() => {
    const loadProducts = async () => {
      setLoading(true);
      try {
        if (selectedCategory === 'hamster') {
          // Fetch only hamsters
          const data = await fetchHamsters();
          setProducts(data);
        } else if (selectedCategory === 'product') {
          // Fetch only products
          const data = await fetchProducts();
          setProducts(data);
        } else {
          // Fetch both hamsters and products for "All Products"
          const [hamsters, products] = await Promise.all([
            fetchHamsters(),
            fetchProducts()
          ]);
          setProducts([...hamsters, ...products]);
        }
      } catch (error) {
        console.error('Failed to load products:', error);
      } finally {
        setLoading(false);
      }
    };
    loadProducts();
  }, [selectedCategory]);

  // Get unique breeds for filter
  const uniqueBreeds = useMemo(() => {
    const breeds = new Set<string>();
    products.forEach(p => {
      if (p.category === 'hamster' && p.breed) {
        breeds.add(p.breed);
      }
    });
    return Array.from(breeds).sort();
  }, [products]);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let filtered = [...products];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        (p.breed && p.breed.toLowerCase().includes(query))
      );
    }

    // Price range filter
    filtered = filtered.filter(p => 
      p.price >= priceRange[0] && p.price <= priceRange[1]
    );

    // Breed filter (for hamsters)
    if (breedFilter && selectedCategory === 'hamster') {
      filtered = filtered.filter(p => p.breed === breedFilter);
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'name':
        default:
          return a.name.localeCompare(b.name);
      }
    });

    return filtered;
  }, [products, searchQuery, priceRange, breedFilter, sortBy, selectedCategory]);

  // Calculate price range from products
  const maxPrice = useMemo(() => {
    if (products.length === 0) return 10000;
    const max = Math.max(...products.map(p => p.price));
    return Math.ceil(max / 100) * 100; // Round up to nearest 100
  }, [products]);

  return (
    <div className="container mx-auto px-4 py-12 fade-in">
      <div className="mb-8 slide-up">
        <div className="flex items-center gap-3 mb-4">
          <h1 className="text-4xl font-bold text-gray-900">
            {selectedCategory === 'hamster' ? '🐹 Our Hamsters' : 
             selectedCategory === 'product' ? '🛒 Hamster Products' : 
             'Shop'}
          </h1>
        </div>
        <p className="text-gray-600 text-lg">
          {selectedCategory === 'hamster' 
            ? 'Choose your perfect furry companion!' 
            : selectedCategory === 'product'
            ? 'Everything you need to care for your hamster!'
            : 'Browse our complete selection'}
        </p>
      </div>

      {/* Search and Filters Bar */}
      <div className="mb-6 space-y-4 fade-in" style={{ animationDelay: '0.2s' }}>
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-focus w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X size={18} />
              </button>
            )}
          </div>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'name' | 'price-low' | 'price-high')}
            className="select-focus px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="name">Sort by Name</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>

          {/* Filter Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-4 py-2 rounded-lg font-semibold transition-all duration-300 flex items-center gap-2 ${
              showFilters
                ? 'bg-primary-500 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            <Filter size={18} />
            Filters
          </button>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div className="bg-gray-50 p-4 rounded-lg space-y-4 slide-up">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Price Range */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Price Range: RM {priceRange[0]} - RM {priceRange[1]}
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="0"
                    max={maxPrice}
                    value={priceRange[0]}
                    onChange={(e) => setPriceRange([parseInt(e.target.value) || 0, priceRange[1]])}
                    className="input-focus w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    placeholder="Min"
                  />
                  <input
                    type="number"
                    min={priceRange[0]}
                    max={maxPrice}
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value) || maxPrice])}
                    className="input-focus w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    placeholder="Max"
                  />
                </div>
                <input
                  type="range"
                  min="0"
                  max={maxPrice}
                  value={priceRange[1]}
                  onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                  className="w-full mt-2"
                />
              </div>

              {/* Breed Filter (for hamsters) */}
              {selectedCategory === 'hamster' && uniqueBreeds.length > 0 && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Breed</label>
                  <select
                    value={breedFilter}
                    onChange={(e) => setBreedFilter(e.target.value)}
                    className="select-focus w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  >
                    <option value="">All Breeds</option>
                    {uniqueBreeds.map(breed => (
                      <option key={breed} value={breed}>{breed}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Clear Filters */}
            {(searchQuery || priceRange[0] > 0 || priceRange[1] < maxPrice || breedFilter) && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setPriceRange([0, maxPrice]);
                  setBreedFilter('');
                }}
                className="text-sm text-primary-600 hover:text-primary-700 font-semibold"
              >
                Clear All Filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-4 mb-8 fade-in" style={{ animationDelay: '0.2s' }}>
        <button
          onClick={() => {
            setSelectedCategory(undefined);
            setBreedFilter(''); // Reset breed filter when changing category
          }}
          className={`px-6 py-2 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 active:scale-95 tab-focus ${
            !selectedCategory
              ? 'bg-primary-500 text-white shadow-lg ring-2 ring-primary-300'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          All Products
        </button>
        <button
          onClick={() => {
            setSelectedCategory('hamster');
            setBreedFilter(''); // Reset breed filter when changing category
          }}
          className={`px-6 py-2 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 active:scale-95 tab-focus ${
            selectedCategory === 'hamster'
              ? 'bg-primary-500 text-white shadow-lg ring-2 ring-primary-300'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          🐹 Hamsters
        </button>
        <button
          onClick={() => {
            setSelectedCategory('product');
            setBreedFilter(''); // Reset breed filter when changing category
          }}
          className={`px-6 py-2 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 active:scale-95 tab-focus ${
            selectedCategory === 'product'
              ? 'bg-primary-500 text-white shadow-lg ring-2 ring-primary-300'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          🛒 Products
        </button>
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="text-center py-20 fade-in">
          <div className="inline-block spinner h-12 w-12 mb-4"></div>
          <p className="mt-4 text-gray-600 animate-pulse">Loading products...</p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="text-center py-20 fade-in">
          <div className="text-6xl mb-4">🐹</div>
          <p className="text-xl text-gray-600">No products found matching your filters.</p>
          {(searchQuery || priceRange[0] > 0 || priceRange[1] < maxPrice || breedFilter) && (
            <button
              onClick={() => {
                setSearchQuery('');
                setPriceRange([0, maxPrice]);
                setBreedFilter('');
              }}
              className="mt-4 text-primary-600 hover:text-primary-700 font-semibold"
            >
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="mb-4 text-sm text-gray-600">
            Showing {filteredProducts.length} of {products.length} products
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProducts.map((product, index) => (
              <div key={product.id} className="fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default Shop;

