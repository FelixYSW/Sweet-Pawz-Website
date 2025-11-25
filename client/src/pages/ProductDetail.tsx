import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchProduct } from '../api/products';
import { fetchHamster } from '../api/hamsters';
import { Product } from '../types';
import { ShoppingCart, ArrowLeft } from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import { useNotificationStore } from '../store/notificationStore';
import { addToCart } from '../api/cart';
import { formatCurrency } from '../utils/currency';

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const { sessionId, setSessionId, setCart } = useCartStore();
  const { addNotification } = useNotificationStore();

  useEffect(() => {
    const loadProduct = async () => {
      if (!id) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        // Check if it's a hamster (ID starts with 'hamster-') or product (ID starts with 'product-')
        let data: Product | null = null;
        if (id.startsWith('hamster-')) {
          try {
            data = await fetchHamster(id);
          } catch (error) {
            console.error('Failed to fetch hamster:', error);
          }
        } else if (id.startsWith('product-')) {
          try {
            data = await fetchProduct(id);
          } catch (error) {
            console.error('Failed to fetch product:', error);
          }
        } else {
          // Try hamster first, then product if it fails
          try {
            data = await fetchHamster(id);
          } catch (hamsterError) {
            console.log('Not a hamster, trying product...');
            try {
              data = await fetchProduct(id);
            } catch (productError) {
              console.error('Failed to fetch both hamster and product:', { hamsterError, productError });
            }
          }
        }
        setProduct(data);
      } catch (error) {
        console.error('Failed to load product:', error);
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [id]);

  const handleAddToCart = async () => {
    if (!product) return;
    // Hamsters don't have stock, products do
    if (product.category === 'product' && !product.inStock) return;
    
    setAddingToCart(true);
    try {
      // For guests, use sessionId; for logged-in users, sessionId is optional
      let currentSessionId = sessionId;
      if (!currentSessionId) {
        currentSessionId = `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        setSessionId(currentSessionId);
      }
      
      const cartData = await addToCart(currentSessionId, product.id, quantity);
      
      // Update local cart store with server response
      setCart(cartData.items || [], cartData.total || 0);
      
      // Show notification
      addNotification({
        message: `Added ${quantity} ${quantity > 1 ? 'items' : 'item'} to your cart`,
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
      setAddingToCart(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-20 text-center fade-in">
        <div className="inline-block spinner h-12 w-12 mb-4"></div>
        <p className="mt-4 text-gray-600 animate-pulse">Loading product...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-20 text-center fade-in">
        <div className="text-6xl mb-4">🐹</div>
        <p className="text-xl text-gray-600 mb-4">Product not found.</p>
        <button onClick={() => navigate('/shop')} className="btn-primary mt-4">
          Back to Shop
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 fade-in">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center space-x-2 text-gray-600 hover:text-primary-600 mb-8 transition-all duration-300 hover:translate-x-[-4px] group"
      >
        <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform duration-300" />
        <span>Back</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Image */}
        <div className="slide-in-left">
          <div className="relative group">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-96 object-cover rounded-xl shadow-lg group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl"></div>
          </div>
        </div>

        {/* Details */}
        <div className="slide-in-right">
          <div className="mb-4 fade-in">
            <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold float ${
              product.category === 'hamster' 
                ? 'bg-primary-100 text-primary-700' 
                : 'bg-primary-100 text-primary-700'
            }`}>
              {product.category === 'hamster' ? '🐹 Live Hamster' : '🛒 Product'}
            </span>
          </div>

          <h1 className="text-4xl font-bold text-gray-900 mb-4 slide-up">{product.name}</h1>
          
          <div className="text-3xl font-bold text-primary-600 mb-6 bounce-in">
            {formatCurrency(product.price)}
          </div>

          {product.category === 'hamster' && (
            <div className="bg-gray-50 p-6 rounded-lg mb-6">
              <h3 className="font-semibold mb-3">Hamster Details</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                {product.breed && (
                  <div>
                    <span className="text-gray-600">Breed:</span>
                    <span className="ml-2 font-semibold">{product.breed}</span>
                  </div>
                )}
                {product.age && (
                  <div>
                    <span className="text-gray-600">Age:</span>
                    <span className="ml-2 font-semibold">{product.age}</span>
                  </div>
                )}
                {product.gender && (
                  <div>
                    <span className="text-gray-600">Gender:</span>
                    <span className="ml-2 font-semibold">{product.gender}</span>
                  </div>
                )}
                {product.color && (
                  <div>
                    <span className="text-gray-600">Color:</span>
                    <span className="ml-2 font-semibold">{product.color}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          <p className="text-gray-700 mb-6 leading-relaxed">{product.description}</p>

          <div className="mb-6">
            {product.category === 'product' && (
              <div className="flex items-center space-x-4 mb-4">
                <label className="font-semibold">Quantity:</label>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 border border-gray-300 rounded-lg hover:bg-gray-100 transition-all duration-300 hover:scale-110 active:scale-95"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="input-focus w-16 h-10 border border-gray-300 rounded-lg text-center transition-all duration-300"
                    min="1"
                    max={product.stock || 999}
                  />
                  <button
                    onClick={() => setQuantity(Math.min(product.stock || 999, quantity + 1))}
                    className="w-10 h-10 border border-gray-300 rounded-lg hover:bg-gray-100 transition-all duration-300 hover:scale-110 active:scale-95"
                  >
                    +
                  </button>
                </div>
                <span className="text-gray-600 text-sm">
                  {product.stock} in stock
                </span>
              </div>
            )}
            {product.category === 'hamster' && (
              <div className="mb-4">
                <p className="text-gray-600 text-sm">
                  Each hamster is unique and available individually
                </p>
              </div>
            )}
          </div>

          <button
            onClick={handleAddToCart}
            disabled={(product.category === 'product' && !product.inStock) || addingToCart}
            className={`w-full flex items-center justify-center space-x-2 py-4 rounded-lg font-semibold text-lg transition-all duration-300 ${
              product.category === 'hamster' || product.inStock
                ? 'bg-primary-500 hover:bg-primary-600 text-white hover:scale-105 hover:shadow-lg active:scale-95'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            {addingToCart ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Adding...</span>
              </>
            ) : (
              <>
                <ShoppingCart size={24} className="group-hover:scale-125 transition-transform duration-300" />
                <span>{product.category === 'hamster' || product.inStock ? 'Add to Cart' : 'Out of Stock'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;

