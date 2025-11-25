import { Link } from 'react-router-dom';
import { Product } from '../types';
import { ShoppingCart } from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import { addToCart } from '../api/cart';
import { useState } from 'react';
import { formatCurrency } from '../utils/currency';
import { useNotificationStore } from '../store/notificationStore';

interface ProductCardProps {
  product: Product;
}

const ProductCard = ({ product }: ProductCardProps) => {
  const [loading, setLoading] = useState(false);
  const { sessionId, setSessionId, setCart } = useCartStore();
  const { addNotification } = useNotificationStore();

  const handleAddToCart = async () => {
    // Hamsters don't have stock, products do
    if (product.category === 'product' && !product.inStock) return;
    
    setLoading(true);
    try {
      // For guests, use sessionId; for logged-in users, sessionId is optional
      let currentSessionId = sessionId;
      if (!currentSessionId) {
        currentSessionId = `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        setSessionId(currentSessionId);
      }
      
      const cartData = await addToCart(currentSessionId, product.id, 1);
      
      // Update local cart store with server response
      setCart(cartData.items || [], cartData.total || 0);
      
      // Show notification
      addNotification({
        message: 'Successfully added to your cart',
        productName: product.name,
        productImage: product.image,
        type: 'success',
      });
    } catch (error) {
      console.error('Failed to add to cart:', error);
      addNotification({
        message: 'Failed to add to cart. Please try again.',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card group fade-in hover:scale-[1.02]">
      <Link to={`/product/${product.id}`} className="block">
        <div className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"></div>
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
          />
          {product.category === 'product' && !product.inStock && (
            <div className="absolute top-4 right-4 bg-primary-800 text-white px-3 py-1 rounded-full text-sm font-semibold animate-pulse">
              Out of Stock
            </div>
          )}
          {product.category === 'hamster' && (
            <div className="absolute top-4 left-4 bg-primary-500 text-white px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-1 shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:bg-primary-600 group-hover:shadow-xl group-hover:animate-pulse">
              <span className="group-hover:animate-bounce inline-block">🐹</span>
              <span>Live</span>
            </div>
          )}
        </div>
      </Link>
      
      <div className="p-6">
        <Link to={`/product/${product.id}`}>
          <h3 className="text-xl font-bold text-gray-900 mb-2 hover:text-primary-600 transition-all duration-300 group-hover:translate-x-1">
            {product.name}
          </h3>
        </Link>
        
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{product.description}</p>
        
        {product.category === 'hamster' && (
          <div className="flex flex-wrap gap-2 mb-4 text-xs">
            {product.breed && (
              <span className="bg-gray-100 px-2 py-1 rounded transition-all duration-200 hover:bg-primary-100 hover:text-primary-700">
                Breed: {product.breed}
              </span>
            )}
            {product.age && (
              <span className="bg-gray-100 px-2 py-1 rounded transition-all duration-200 hover:bg-primary-100 hover:text-primary-700">
                Age: {product.age}
              </span>
            )}
            {product.gender && (
              <span className="bg-gray-100 px-2 py-1 rounded transition-all duration-200 hover:bg-primary-100 hover:text-primary-700">
                {product.gender}
              </span>
            )}
          </div>
        )}
        
        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold text-primary-600 transition-transform duration-200 group-hover:scale-110">
            {formatCurrency(product.price)}
          </span>
          <button
            onClick={handleAddToCart}
            disabled={(product.category === 'product' && !product.inStock) || loading}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-semibold transition-all duration-300 ${
              product.category === 'hamster' || product.inStock
                ? 'bg-primary-500 hover:bg-primary-600 text-white hover:scale-110 hover:shadow-lg active:scale-95'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Adding...</span>
              </>
            ) : (
              <>
                <ShoppingCart size={18} className="transition-transform duration-300 group-hover:scale-125" />
                <span>Add to Cart</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;

