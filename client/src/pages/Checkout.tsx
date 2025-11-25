import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCartStore } from '../store/cartStore';
import { useNotificationStore } from '../store/notificationStore';
import { createOrder } from '../api/orders';
import { clearCart as clearCartAPI } from '../api/cart';
import { CheckCircle } from 'lucide-react';
import { formatCurrency } from '../utils/currency';
import { fetchProduct } from '../api/products';
import { fetchHamster } from '../api/hamsters';
import { Product } from '../types';

const Checkout = () => {
  const navigate = useNavigate();
  const { items, total, sessionId, clearCart } = useCartStore();
  const { addNotification } = useNotificationStore();
  const [products, setProducts] = useState<Record<string, Product>>({});
  const [formData, setFormData] = useState({
    customerName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    deliveryMethod: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState('');

  useEffect(() => {
    const loadProducts = async () => {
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
    };
    if (items.length > 0) {
      loadProducts();
    }
  }, [items]);

  useEffect(() => {
    if (items.length === 0 && !orderPlaced) {
      navigate('/cart');
    }
  }, [items, navigate, orderPlaced]);

  const hasHamsters = items.some(item => products[item.productId]?.category === 'hamster');
  const hasProducts = items.some(item => products[item.productId]?.category === 'product');

  const hamsterTotal = items
    .filter(item => products[item.productId]?.category === 'hamster')
    .reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  const productTotal = items
    .filter(item => products[item.productId]?.category === 'product')
    .reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const bookingFee = hamsterTotal * 0.20; // 20% non-refundable booking fee
  const postageFee = hasProducts ? (productTotal > 100 ? 15 : 10) : 0; // RM 10-15 postage for products
  
  // Calculate final total: booking fee for hamsters + full payment for products
  let finalTotal = 0;
  if (hasHamsters && hasProducts) {
    // Mixed cart: booking fee for hamsters + full payment for products
    finalTotal = bookingFee + productTotal + postageFee;
  } else if (hasHamsters) {
    // Only hamsters: just booking fee
    finalTotal = bookingFee;
  } else if (hasProducts) {
    // Only products: full payment + postage
    finalTotal = productTotal + postageFee;
  }

  const westMalaysiaStates = [
    'Johor', 'Kedah', 'Kelantan', 'Malacca', 'Negeri Sembilan', 
    'Pahang', 'Penang', 'Perak', 'Perlis', 'Selangor', 'Terengganu', 'Kuala Lumpur', 'Putrajaya'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (hasHamsters && !formData.deliveryMethod) {
      addNotification({
        message: 'Please select a delivery method for your hamster.',
        type: 'error',
      });
      return;
    }

    if (hasHamsters && !westMalaysiaStates.includes(formData.state) && formData.deliveryMethod !== 'appointment') {
      addNotification({
        message: 'For areas outside West Malaysia, please arrange transport yourself or book an appointment for pickup.',
        type: 'error',
      });
      return;
    }

    setSubmitting(true);

    try {
      const order = await createOrder({
        ...formData,
        items,
        total: finalTotal,
        bookingFee: hasHamsters ? bookingFee : 0,
        postageFee: hasProducts ? postageFee : 0,
        orderType: hasHamsters ? 'hamster_booking' : 'product_order',
      });

      setOrderId(order.id);
      setOrderPlaced(true);

      if (sessionId) {
        await clearCartAPI(sessionId);
      }
      clearCart();
    } catch (error) {
      console.error('Failed to place order:', error);
      addNotification({
        message: 'Failed to place order. Please try again.',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  if (orderPlaced) {
    return (
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-md mx-auto text-center">
          <div className="bg-primary-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="text-primary-600" size={48} />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            {hasHamsters ? 'Booking Fee Paid!' : 'Order Placed Successfully!'}
          </h2>
          <p className="text-gray-600 mb-2">Thank you for your {hasHamsters ? 'booking' : 'order'}!</p>
          <p className="text-gray-600 mb-8">Order ID: <span className="font-semibold">{orderId}</span></p>
          {hasHamsters && (
            <div className="bg-primary-50 p-4 rounded-lg mb-6 text-left">
              <p className="text-sm text-gray-700 mb-2">
                <strong>Next Steps:</strong>
              </p>
              <ul className="text-sm text-gray-700 list-disc list-inside space-y-1">
                <li>We'll contact you to confirm your delivery method</li>
                <li>If you chose appointment pickup, please book an appointment</li>
                <li>Remaining balance will be collected upon delivery/pickup</li>
              </ul>
            </div>
          )}
          <div className="space-y-4">
            <button
              onClick={() => navigate('/shop')}
              className="btn-primary w-full"
            >
              Continue Shopping
            </button>
            <button
              onClick={() => navigate('/')}
              className="btn-secondary w-full"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold text-gray-900 mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="card p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Customer Information</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Full Name *</label>
                <input
                  type="text"
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleChange}
                  required
                  className="input-focus w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">Email *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="input-focus w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">Phone *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  placeholder="e.g., +60 12-345 6789"
                  className="input-focus w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">Address *</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  className="input-focus w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">City *</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    required
                    className="input-focus w-full px-4 py-2 border border-gray-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-2">State *</label>
                  <select
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    required
                    className="select-focus w-full px-4 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="">Select State</option>
                    {westMalaysiaStates.map(state => (
                      <option key={state} value={state}>{state}</option>
                    ))}
                    <option value="other">Outside West Malaysia</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">Postcode *</label>
                <input
                  type="text"
                  name="zipCode"
                  value={formData.zipCode}
                  onChange={handleChange}
                  required
                  className="input-focus w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              {hasHamsters && (
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Delivery Method *</label>
                  <select
                    name="deliveryMethod"
                    value={formData.deliveryMethod}
                    onChange={handleChange}
                    required
                    className="select-focus w-full px-4 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="">Select Delivery Method</option>
                    <option value="appointment">Appointment Pickup (Book appointment to visit shop)</option>
                    {formData.state && westMalaysiaStates.includes(formData.state) && (
                      <>
                        <option value="bbb_express">BBB Express (Pickup from BBB branch)</option>
                        <option value="pet_taxi">Pet Taxi (Direct delivery to your address)</option>
                      </>
                    )}
                    {formData.state === 'other' && (
                      <option value="self_arrange">I will arrange my own transport</option>
                    )}
                  </select>
                  {formData.state === 'other' && formData.deliveryMethod !== 'appointment' && (
                    <p className="text-sm text-gray-600 mt-2">
                      For areas outside West Malaysia, you need to arrange your own transport or book an appointment for pickup.
                    </p>
                  )}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full btn-primary mt-6 py-3 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Processing...' : hasHamsters && !hasProducts ? `Pay Booking Fee (${formatCurrency(bookingFee)})` : `Pay ${formatCurrency(finalTotal)}`}
            </button>
          </form>
        </div>

        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Order Summary</h2>
            
            <div className="space-y-2 mb-6">
              {items.map(item => (
                <div key={item.productId} className="flex justify-between text-sm">
                  <span className="text-gray-600">
                    {products[item.productId]?.name || 'Product'} x{item.quantity}
                  </span>
                  <span className="font-semibold">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 space-y-2">
              {hasHamsters && (
                <>
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Hamster Subtotal</span>
                    <span>{formatCurrency(hamsterTotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Booking Fee (20%, non-refundable)</span>
                    <span>{formatCurrency(bookingFee)}</span>
                  </div>
                  <div className="text-xs text-gray-500 mt-2">
                    Remaining balance ({formatCurrency(hamsterTotal - bookingFee)}) to be paid upon delivery/pickup
                  </div>
                </>
              )}
              {hasProducts && (
                <>
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Products Subtotal</span>
                    <span>{formatCurrency(productTotal)}</span>
                  </div>
                  {postageFee > 0 && (
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>Postage</span>
                      <span>{formatCurrency(postageFee)}</span>
                    </div>
                  )}
                </>
              )}
              <div className="border-t pt-2 mt-2">
                <div className="flex justify-between text-xl font-bold text-gray-900">
                  <span>Amount Payable</span>
                  <span>{formatCurrency(finalTotal)}</span>
                </div>
                {hasHamsters && hasProducts && (
                  <div className="text-xs text-gray-500 mt-1">
                    Includes booking fee for hamsters + full payment for products
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
