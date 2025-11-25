import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import { useConfirmStore } from '../store/confirmStore';
import { fetchCart, updateCartItem, removeFromCart, clearCart as clearCartAPI } from '../api/cart';
import { fetchProduct } from '../api/products';
import { fetchHamster } from '../api/hamsters';
import { Product } from '../types';
import { formatCurrency } from '../utils/currency';

const Cart = () => {
  const navigate = useNavigate();
  const { items, total, sessionId, setCart } = useCartStore();
  const { showConfirm } = useConfirmStore();
  const [products, setProducts] = useState<Record<string, Product>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCartData = async () => {
      try {
        // Fetch cart (works for both logged-in users and guests)
        const cartData = await fetchCart(sessionId);
        setCart(cartData.items || [], cartData.total || 0);

        // Load product details
        const items = cartData.items || [];
        if (items.length > 0) {
          const productPromises = items.map(async (item) => {
            try {
              // Try fetching as hamster first, then as product
              if (item.productId.startsWith('hamster-')) {
                return await fetchHamster(item.productId);
              } else if (item.productId.startsWith('product-')) {
                return await fetchProduct(item.productId);
              } else {
                // Fallback: try both
                try {
                  return await fetchHamster(item.productId);
                } catch {
                  return await fetchProduct(item.productId);
                }
              }
            } catch (error) {
              console.error(`Failed to fetch product ${item.productId}:`, error);
              return null;
            }
          });
          const productData = await Promise.all(productPromises);
          const productMap: Record<string, Product> = {};
          productData.forEach(product => {
            if (product) {
              productMap[product.id] = product;
            }
          });
          setProducts(productMap);
        }
      } catch (error) {
        console.error('Failed to load cart:', error);
      } finally {
        setLoading(false);
      }
    };

    loadCartData();
  }, [sessionId, setCart]);

  const handleUpdateQuantity = async (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      handleRemoveItem(productId);
      return;
    }

    try {
      const cartData = await updateCartItem(sessionId, productId, newQuantity);
      setCart(cartData.items || [], cartData.total || 0);
    } catch (error) {
      console.error('Failed to update cart:', error);
    }
  };

  const handleRemoveItem = async (productId: string) => {
    try {
      const cartData = await removeFromCart(sessionId, productId);
      setCart(cartData.items || [], cartData.total || 0);
      const updatedProducts = { ...products };
      delete updatedProducts[productId];
      setProducts(updatedProducts);
    } catch (error) {
      console.error('Failed to remove item:', error);
    }
  };

  const handleClearCart = async () => {
    showConfirm(
      'Clear Cart',
      'Are you sure you want to clear your cart? This action cannot be undone.',
      async () => {
        try {
          const cartData = await clearCartAPI(sessionId);
          setCart(cartData.items || [], cartData.total || 0);
          setProducts({});
        } catch (error) {
          console.error('Failed to clear cart:', error);
        }
      }
    );
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-20 text-center fade-in">
        <div className="inline-block spinner h-12 w-12 mb-4"></div>
        <p className="mt-4 text-gray-600 animate-pulse">Loading cart...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 fade-in">
        <div className="max-w-md mx-auto text-center">
          <ShoppingBag size={64} className="mx-auto text-gray-400 mb-4 float" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4 slide-up">Your cart is empty</h2>
          <p className="text-gray-600 mb-8">Start shopping to add items to your cart!</p>
          <Link to="/shop" className="btn-primary inline-block">
            Browse Shop
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 fade-in">
      <div className="flex items-center justify-between mb-8 slide-up">
        <h1 className="text-4xl font-bold text-gray-900">Shopping Cart</h1>
        <button
          onClick={handleClearCart}
          className="text-primary-700 hover:text-primary-800 font-semibold transition-all duration-300 hover:scale-110 active:scale-95"
        >
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item, index) => {
            const product = products[item.productId];
            if (!product) return null;

            return (
              <div key={item.productId} className="card p-6 fade-in hover:scale-[1.01]" style={{ animationDelay: `${index * 0.1}s` }}>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link to={`/product/${product.id}`} className="group">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full sm:w-32 h-32 object-cover rounded-lg group-hover:scale-105 transition-transform duration-300"
                    />
                  </Link>
                  
                  <div className="flex-grow">
                    <Link to={`/product/${product.id}`}>
                      <h3 className="text-xl font-bold text-gray-900 mb-2 hover:text-primary-600 transition-all duration-300 hover:translate-x-1">
                        {product.name}
                      </h3>
                    </Link>
                    <p className="text-gray-600 mb-4">{formatCurrency(item.price)} each</p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)}
                          className="w-8 h-8 border border-gray-300 rounded hover:bg-gray-100 transition-all duration-300 flex items-center justify-center hover:scale-110 active:scale-95 focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:outline-none"
                        >
                          <Minus size={16} />
                        </button>
                        <span className="w-12 text-center font-semibold">{item.quantity}</span>
                        <button
                          onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1)}
                          disabled={product.category === 'product' && product.stock !== undefined && item.quantity >= product.stock}
                          className="w-8 h-8 border border-gray-300 rounded hover:bg-gray-100 transition-all duration-300 flex items-center justify-center hover:scale-110 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:outline-none"
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                      
                      <div className="flex items-center space-x-4">
                        <span className="text-xl font-bold text-gray-900">
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                        <button
                          onClick={() => handleRemoveItem(item.productId)}
                          className="text-primary-700 hover:text-primary-800 p-2 transition-all duration-300 hover:scale-125 active:scale-95 focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:outline-none focus-visible:rounded"
                        >
                          <Trash2 size={20} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Order Summary</h2>
            
            <div className="space-y-4 mb-6">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>{formatCurrency(total)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span>Calculated at checkout</span>
              </div>
              <div className="border-t pt-4 flex justify-between text-xl font-bold text-gray-900">
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="w-full btn-primary py-3 text-lg"
            >
              Proceed to Checkout
            </button>

            <Link
              to="/shop"
              className="block text-center text-primary-600 hover:text-primary-700 mt-4 font-semibold"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;

