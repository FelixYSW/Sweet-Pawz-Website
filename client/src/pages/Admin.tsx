import { useEffect, useState } from 'react';
import { fetchProducts, createProduct, updateProduct, deleteProduct } from '../api/products';
import { fetchHamsters, createHamster, updateHamster, deleteHamster } from '../api/hamsters';
import { fetchOrders, updateOrderStatus } from '../api/orders';
import { fetchAppointments, updateAppointmentStatus } from '../api/appointments';
import { fetchUsers, createAdmin, User } from '../api/users';
import { fetchPromotions, createPromotion, updatePromotion, deletePromotion, fetchActivePromotion, Promotion } from '../api/promotions';
import { useAuthStore } from '../store/authStore';
import { useNotificationStore } from '../store/notificationStore';
import { useConfirmStore } from '../store/confirmStore';
import { Product } from '../types';
import { Plus, Edit, Trash2, Package, Calendar, Users, ShoppingBag, CheckCircle, XCircle, Clock, Eye, EyeOff, Save, X, Megaphone, Heart, Upload, Image as ImageIcon, Search, Filter } from 'lucide-react';
import { formatCurrency } from '../utils/currency';
import { convertFileToBase64, validateImageFile } from '../utils/imageUpload';

type Tab = 'hamsters' | 'products' | 'orders' | 'appointments' | 'users' | 'promotions';

const Admin = () => {
  const { token } = useAuthStore();
  const { addNotification } = useNotificationStore();
  const { showConfirm } = useConfirmStore();
  const [activeTab, setActiveTab] = useState<Tab>('hamsters');
  
  // Products state
  const [products, setProducts] = useState<Product[]>([]);
  const [hamsters, setHamsters] = useState<Product[]>([]);
  const [productItems, setProductItems] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  // Orders state
  const [orders, setOrders] = useState<any[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  
  // Appointments state
  const [appointments, setAppointments] = useState<any[]>([]);
  const [appointmentsLoading, setAppointmentsLoading] = useState(true);
  
  // Users state
  const [users, setUsers] = useState<User[]>([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [showUserForm, setShowUserForm] = useState(false);
  const [userFormData, setUserFormData] = useState({
    username: '',
    password: '',
    name: '',
    email: '',
  });

  const [productFormData, setProductFormData] = useState({
    name: '',
    category: 'hamster' as 'hamster' | 'product',
    price: '',
    image: '',
    description: '',
    inStock: true,
    stock: '',
    breed: '',
    age: '',
    gender: '',
    color: '',
  });

  // Promotions state
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [promotionsLoading, setPromotionsLoading] = useState(true);
  const [showPromotionForm, setShowPromotionForm] = useState(false);
  const [editingPromotion, setEditingPromotion] = useState<Promotion | null>(null);
  const [promotionFormData, setPromotionFormData] = useState({
    title: '',
    description: '',
    image: '',
    buttonText: 'Learn More',
    buttonLink: '/shop',
    isActive: false,
  });

  const [submitting, setSubmitting] = useState(false);

  // Filter states for each tab
  const [hamsterFilters, setHamsterFilters] = useState({
    search: '',
    breed: '',
    gender: '',
    sortBy: 'name' as 'name' | 'price-low' | 'price-high',
  });
  const [productFilters, setProductFilters] = useState({
    search: '',
    inStock: 'all' as 'all' | 'in-stock' | 'out-of-stock',
    sortBy: 'name' as 'name' | 'price-low' | 'price-high' | 'stock-low' | 'stock-high',
  });
  const [orderFilters, setOrderFilters] = useState({
    search: '',
    status: 'all' as 'all' | 'pending collection' | 'shipping' | 'completed',
    sortBy: 'newest' as 'newest' | 'oldest' | 'total-high' | 'total-low',
  });
  const [appointmentFilters, setAppointmentFilters] = useState({
    search: '',
    status: 'all' as 'all' | 'pending' | 'approved' | 'rejected',
    sortBy: 'newest' as 'newest' | 'oldest',
  });
  const [userFilters, setUserFilters] = useState({
    search: '',
    role: 'all' as 'all' | 'customer' | 'admin',
    sortBy: 'name' as 'name' | 'newest' | 'oldest',
  });
  const [promotionFilters, setPromotionFilters] = useState({
    search: '',
    status: 'all' as 'all' | 'active' | 'inactive',
    sortBy: 'newest' as 'newest' | 'oldest',
  });

  useEffect(() => {
    if (activeTab === 'hamsters' || activeTab === 'products') loadProducts();
    else if (activeTab === 'orders') loadOrders();
    else if (activeTab === 'appointments') loadAppointments();
    else if (activeTab === 'users') loadUsers();
    else if (activeTab === 'promotions') loadPromotions();
  }, [activeTab, token]);

  const loadProducts = async () => {
    try {
      setProductsLoading(true);
      // Fetch hamsters and products separately from their respective databases
      const [hamstersData, productsData] = await Promise.all([
        fetchHamsters(),
        fetchProducts()
      ]);
      console.log('[Admin] Reloaded - Hamsters:', hamstersData.length, 'Products:', productsData.length);
      setHamsters(hamstersData);
      setProductItems(productsData);
      setProducts([...hamstersData, ...productsData]);
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setProductsLoading(false);
    }
  };

  const loadOrders = async () => {
    try {
      const data = await fetchOrders();
      setOrders(data);
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      setOrdersLoading(false);
    }
  };

  const loadAppointments = async () => {
    try {
      const data = await fetchAppointments();
      setAppointments(data);
    } catch (error) {
      console.error('Failed to load appointments:', error);
    } finally {
      setAppointmentsLoading(false);
    }
  };

  const loadUsers = async () => {
    if (!token) return;
    try {
      const data = await fetchUsers(token);
      setUsers(data);
    } catch (error) {
      console.error('Failed to load users:', error);
    } finally {
      setUsersLoading(false);
    }
  };

  const loadPromotions = async () => {
    try {
      const data = await fetchPromotions();
      setPromotions(data);
    } catch (error) {
      console.error('Failed to load promotions:', error);
    } finally {
      setPromotionsLoading(false);
    }
  };

  const handleOrderStatusUpdate = async (orderId: string, newStatus: 'pending collection' | 'shipping' | 'completed') => {
    try {
      await updateOrderStatus(orderId, newStatus);
      await loadOrders();
      addNotification({
        message: 'Order status updated successfully!',
        type: 'success',
      });
    } catch (error: any) {
      addNotification({
        message: error.message || 'Failed to update order status',
        type: 'error',
      });
    }
  };

  const handleAppointmentStatus = async (id: string, status: 'approved' | 'rejected') => {
    try {
      await updateAppointmentStatus(id, status);
      await loadAppointments();
      addNotification({
        message: `Appointment ${status} successfully!`,
        type: 'success',
      });
    } catch (error) {
      console.error('Failed to update appointment:', error);
      addNotification({
        message: 'Failed to update appointment status',
        type: 'error',
      });
    }
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    
    try {
      await createAdmin(token, userFormData.username, userFormData.password, userFormData.name, userFormData.email);
      await loadUsers();
      setShowUserForm(false);
      setUserFormData({ username: '', password: '', name: '', email: '' });
      addNotification({
        message: 'Admin account created successfully!',
        type: 'success',
      });
    } catch (error: any) {
      addNotification({
        message: error.message || 'Failed to create admin account',
        type: 'error',
      });
    }
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('[Admin] Form submitted with data:', productFormData);
    console.log('[Admin] Active tab:', activeTab);
    console.log('[Admin] Editing product:', editingProduct);
    
    if (submitting) {
      console.log('[Admin] Already submitting, ignoring...');
      return;
    }
    
    setSubmitting(true);
    
    try {
      // Determine category based on active tab
      const category = activeTab === 'hamsters' ? 'hamster' : 'product';
      
      // Validation
      if (!productFormData.name || !productFormData.name.trim()) {
        addNotification({
          message: 'Please enter a product/hamster name',
          type: 'error',
        });
        return;
      }

      if (!productFormData.price || productFormData.price.trim() === '') {
        addNotification({
          message: 'Please enter a price',
          type: 'error',
        });
        return;
      }

      const priceValue = parseFloat(productFormData.price);
      if (isNaN(priceValue) || priceValue <= 0) {
        addNotification({
          message: 'Please enter a valid price (greater than 0)',
          type: 'error',
        });
        return;
      }

      if (!productFormData.image || !productFormData.image.trim()) {
        addNotification({
          message: 'Please upload an image',
          type: 'error',
        });
        return;
      }

      if (!productFormData.description || !productFormData.description.trim()) {
        addNotification({
          message: 'Please enter a description',
          type: 'error',
        });
        return;
      }

      if (category === 'product') {
        if (!productFormData.stock || productFormData.stock.trim() === '') {
          addNotification({
            message: 'Please enter a stock quantity',
            type: 'error',
          });
          return;
        }
        const stockValue = parseInt(productFormData.stock);
        if (isNaN(stockValue) || stockValue < 0) {
          addNotification({
            message: 'Please enter a valid stock quantity (0 or greater)',
            type: 'error',
          });
          return;
        }
      }
      
      const productData: any = {
        name: productFormData.name.trim(),
        category: category,
        price: priceValue,
        image: productFormData.image.trim(),
        description: productFormData.description.trim(),
      };

      if (category === 'hamster') {
        // Hamsters don't have stock - each is unique
        productData.breed = productFormData.breed || undefined;
        productData.age = productFormData.age || undefined;
        productData.gender = productFormData.gender || undefined;
        productData.color = productFormData.color || undefined;
      } else {
        // Products have stock
        productData.inStock = productFormData.inStock;
        productData.stock = parseInt(productFormData.stock);
      }

      if (editingProduct) {
        // Use appropriate API based on category
        if (productData.category === 'hamster') {
          await updateHamster(editingProduct.id, productData);
          addNotification({
            message: 'Hamster updated successfully!',
            type: 'success',
          });
        } else {
          await updateProduct(editingProduct.id, productData);
          addNotification({
            message: 'Product updated successfully!',
            type: 'success',
          });
        }
      } else {
        // Use appropriate API based on category
        if (productData.category === 'hamster') {
          await createHamster(productData);
          addNotification({
            message: 'Hamster created successfully!',
            type: 'success',
          });
        } else {
          await createProduct(productData);
          addNotification({
            message: 'Product created successfully!',
            type: 'success',
          });
        }
      }
      
      // Reload data from database to refresh the UI
      await loadProducts();
      resetProductForm();
      setShowProductForm(false);
      
      console.log('[Admin] Product/hamster saved successfully');
    } catch (error: any) {
      console.error('[Admin] Error saving product/hamster:', error);
      console.error('[Admin] Error details:', error.response || error.message || error);
      
      let errorMessage = 'Failed to save product/hamster';
      if (error.message) {
        errorMessage = error.message;
      } else if (error.response) {
        errorMessage = error.response.data?.error || errorMessage;
      }
      
      addNotification({
        message: errorMessage,
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setProductFormData({
      name: product.name,
      category: product.category,
      price: product.price.toString(),
      image: product.image,
      description: product.description,
      inStock: product.inStock || false,
      stock: product.stock?.toString() || '0',
      breed: product.breed || '',
      age: product.age || '',
      gender: product.gender || '',
      color: product.color || '',
    });
    setShowProductForm(true);
  };

  const handleDeleteProduct = async (id: string, category: string) => {
    const itemType = category === 'hamster' ? 'hamster' : 'product';
    showConfirm(
      `Delete ${itemType.charAt(0).toUpperCase() + itemType.slice(1)}`,
      `Are you sure you want to delete this ${itemType}? This action cannot be undone.`,
      async () => {
        try {
          if (category === 'hamster') {
            await deleteHamster(id);
          } else {
            await deleteProduct(id);
          }
          // Reload data from database to refresh the UI
          await loadProducts();
          addNotification({
            message: `${itemType.charAt(0).toUpperCase() + itemType.slice(1)} deleted successfully!`,
            type: 'success',
          });
        } catch (error: any) {
          addNotification({
            message: error.message || `Failed to delete ${itemType}`,
            type: 'error',
          });
        }
      }
    );
  };

  const resetProductForm = () => {
    setProductFormData({
      name: '',
      category: activeTab === 'hamsters' ? 'hamster' : 'product',
      price: '',
      image: '',
      description: '',
      inStock: true,
      stock: '',
      breed: '',
      age: '',
      gender: '',
      color: '',
    });
    setEditingProduct(null);
    setShowProductForm(false);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'product' | 'promotion') => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    const validation = validateImageFile(file);
    if (!validation.valid) {
      addNotification({
        message: validation.error || 'Invalid image file',
        type: 'error',
      });
      e.target.value = ''; // Reset input
      return;
    }

    try {
      // Convert to base64
      const base64 = await convertFileToBase64(file);
      
      if (type === 'product') {
        setProductFormData({ ...productFormData, image: base64 });
      } else {
        setPromotionFormData({ ...promotionFormData, image: base64 });
      }
    } catch (error: any) {
      console.error('Image upload error:', error);
      addNotification({
        message: 'Failed to process image. Please try again.',
        type: 'error',
      });
      e.target.value = ''; // Reset input
    }
  };

  const handlePromotionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Clean up the data - convert empty strings to undefined for optional fields
      const cleanedData = {
        title: promotionFormData.title.trim(),
        description: promotionFormData.description.trim(),
        image: promotionFormData.image.trim() || undefined,
        buttonText: promotionFormData.buttonText.trim() || undefined,
        buttonLink: promotionFormData.buttonLink.trim() || undefined,
        isActive: promotionFormData.isActive,
      };

      // Validate required fields
      if (!cleanedData.title || !cleanedData.description) {
        addNotification({
          message: 'Please fill in all required fields (Title and Description)',
          type: 'error',
        });
        return;
      }

      if (editingPromotion) {
        await updatePromotion(editingPromotion.id, cleanedData);
        addNotification({
          message: 'Promotion updated successfully!',
          type: 'success',
        });
      } else {
        await createPromotion(cleanedData);
        addNotification({
          message: 'Promotion created successfully!',
          type: 'success',
        });
      }
      await loadPromotions();
      resetPromotionForm();
    } catch (error: any) {
      console.error('Promotion save error:', error);
      addNotification({
        message: error.message || 'Failed to save promotion',
        type: 'error',
      });
    }
  };

  const handleEditPromotion = (promotion: Promotion) => {
    setEditingPromotion(promotion);
    setPromotionFormData({
      title: promotion.title,
      description: promotion.description,
      image: promotion.image || '',
      buttonText: promotion.buttonText || 'Learn More',
      buttonLink: promotion.buttonLink || '/shop',
      isActive: promotion.isActive,
    });
    setShowPromotionForm(true);
  };

  const handleDeletePromotion = async (id: string) => {
    showConfirm(
      'Delete Promotion',
      'Are you sure you want to delete this promotion? This action cannot be undone.',
      async () => {
        try {
          await deletePromotion(id);
          await loadPromotions();
          addNotification({
            message: 'Promotion deleted successfully!',
            type: 'success',
          });
        } catch (error: any) {
          addNotification({
            message: error.message || 'Failed to delete promotion',
            type: 'error',
          });
        }
      }
    );
  };

  const handleTogglePromotionActive = async (promotion: Promotion) => {
    try {
      // Allow multiple active promotions - removed restriction
      await updatePromotion(promotion.id, { isActive: !promotion.isActive });
      await loadPromotions();
    } catch (error: any) {
      addNotification({
        message: error.message || 'Failed to update promotion status',
        type: 'error',
      });
    }
  };

  const resetPromotionForm = () => {
    setPromotionFormData({
      title: '',
      description: '',
      image: '',
      buttonText: 'Learn More',
      buttonLink: '/shop',
      isActive: false,
    });
    setEditingPromotion(null);
    setShowPromotionForm(false);
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold text-gray-900 mb-8">Admin Dashboard</h1>

      {/* Tabs */}
      <div className="flex space-x-2 mb-8 border-b border-gray-200">
        {[
          { id: 'hamsters' as Tab, label: 'Hamsters', icon: Heart },
          { id: 'products' as Tab, label: 'Products', icon: Package },
          { id: 'orders' as Tab, label: 'Orders', icon: ShoppingBag },
          { id: 'appointments' as Tab, label: 'Appointments', icon: Calendar },
          { id: 'promotions' as Tab, label: 'Promotions/Events', icon: Megaphone },
          { id: 'users' as Tab, label: 'Users', icon: Users },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center space-x-2 px-6 py-3 font-semibold transition-all duration-300 border-b-2 ${
              activeTab === id
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-600 hover:text-primary-600'
            }`}
          >
            <Icon size={20} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Hamsters Tab */}
      {activeTab === 'hamsters' && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Hamster Management</h2>
            <button
              onClick={() => {
                setEditingProduct(null);
                setProductFormData({
                  name: '',
                  category: 'hamster',
                  price: '',
                  image: '',
                  description: '',
                  inStock: true,
                  stock: '',
                  breed: '',
                  age: '',
                  gender: '',
                  color: '',
                });
                setShowProductForm(true);
              }}
              className="btn-primary flex items-center space-x-2"
            >
              <Plus size={20} />
              <span>Add Hamster</span>
            </button>
          </div>

          {/* Filters for Hamsters */}
          <div className="bg-gray-50 p-4 rounded-lg mb-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="text"
                    placeholder="Search hamsters..."
                    value={hamsterFilters.search}
                    onChange={(e) => setHamsterFilters({ ...hamsterFilters, search: e.target.value })}
                    className="input-focus w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
              </div>
              <div>
                <select
                  value={hamsterFilters.breed}
                  onChange={(e) => setHamsterFilters({ ...hamsterFilters, breed: e.target.value })}
                  className="select-focus w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="">All Breeds</option>
                  {Array.from(new Set(hamsters.map(h => h.breed).filter(Boolean))).sort().map(breed => (
                    <option key={breed} value={breed}>{breed}</option>
                  ))}
                </select>
              </div>
              <div>
                <select
                  value={hamsterFilters.sortBy}
                  onChange={(e) => setHamsterFilters({ ...hamsterFilters, sortBy: e.target.value as any })}
                  className="select-focus w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="name">Sort by Name</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          {showProductForm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 fade-in">
              {/* Backdrop */}
              <div 
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={resetProductForm}
              ></div>
              
              {/* Modal */}
              <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b bg-primary-50">
                  <h3 className="text-2xl font-bold text-gray-900">
                    {editingProduct ? `Edit ${activeTab === 'hamsters' ? 'Hamster' : 'Product'}` : `Add New ${activeTab === 'hamsters' ? 'Hamster' : 'Product'}`}
                  </h3>
                  <button
                    onClick={resetProductForm}
                    className="p-2 text-gray-600 hover:text-gray-900 hover:bg-white rounded-lg transition-colors"
                    aria-label="Close"
                  >
                    <X size={24} />
                  </button>
                </div>
                
                {/* Scrollable Content */}
                <div className="overflow-y-auto flex-1 p-6">
              <form onSubmit={handleProductSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">Hamster Name *</label>
                    <input
                      type="text"
                      value={productFormData.name}
                      onChange={(e) => setProductFormData({ ...productFormData, name: e.target.value })}
                      required
                      className="input-focus w-full px-4 py-2 border rounded-lg"
                      placeholder="e.g., Golden Syrian Hamster"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">Price (RM) *</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={productFormData.price}
                      onChange={(e) => setProductFormData({ ...productFormData, price: e.target.value })}
                      required
                      className="input-focus w-full px-4 py-2 border rounded-lg"
                      placeholder="120.00"
                    />
                  </div>
                  {activeTab !== 'hamsters' && (
                    <div>
                      <label className="block text-gray-700 font-semibold mb-2">Stock Quantity *</label>
                      <input
                        type="number"
                        min="0"
                        value={productFormData.stock}
                        onChange={(e) => setProductFormData({ ...productFormData, stock: e.target.value })}
                        required
                        className="input-focus w-full px-4 py-2 border rounded-lg"
                        placeholder="10"
                      />
                    </div>
                  )}
                  <div className="md:col-span-2">
                    <label className="block text-gray-700 font-semibold mb-2">Product Image *</label>
                    <div className="space-y-2">
                      <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <Upload className="w-8 h-8 mb-2 text-gray-500" />
                          <p className="mb-2 text-sm text-gray-500">
                            <span className="font-semibold">Click to upload</span> or drag and drop
                          </p>
                          <p className="text-xs text-gray-500">PNG, JPG, GIF or WEBP (MAX. 5MB)</p>
                        </div>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleImageUpload(e, 'product')}
                          className="hidden"
                          required={!editingProduct || !productFormData.image}
                        />
                      </label>
                      {productFormData.image && (
                        <div className="relative">
                          <img
                            src={productFormData.image}
                            alt="Preview"
                            className="w-full h-48 object-cover rounded-lg border border-gray-300"
                          />
                          <button
                            type="button"
                            onClick={() => setProductFormData({ ...productFormData, image: '' })}
                            className="absolute top-2 right-2 bg-primary-800 text-white p-2 rounded-full hover:bg-primary-900 transition-colors"
                            title="Remove image"
                          >
                            <X size={18} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-gray-700 font-semibold mb-2">Description *</label>
                    <textarea
                      value={productFormData.description}
                      onChange={(e) => setProductFormData({ ...productFormData, description: e.target.value })}
                      required
                      rows={4}
                      className="input-focus w-full px-4 py-2 border rounded-lg"
                      placeholder="Product description..."
                    />
                  </div>
                  {(activeTab === 'hamsters' || productFormData.category === 'hamster') && (
                    <>
                      <div>
                        <label className="block text-gray-700 font-semibold mb-2">Breed</label>
                        <input
                          type="text"
                          value={productFormData.breed}
                          onChange={(e) => setProductFormData({ ...productFormData, breed: e.target.value })}
                          className="input-focus w-full px-4 py-2 border rounded-lg"
                          placeholder="e.g., Syrian"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700 font-semibold mb-2">Age</label>
                        <input
                          type="text"
                          value={productFormData.age}
                          onChange={(e) => setProductFormData({ ...productFormData, age: e.target.value })}
                          className="input-focus w-full px-4 py-2 border rounded-lg"
                          placeholder="e.g., 8 weeks"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700 font-semibold mb-2">Gender</label>
                        <input
                          type="text"
                          value={productFormData.gender}
                          onChange={(e) => setProductFormData({ ...productFormData, gender: e.target.value })}
                          className="input-focus w-full px-4 py-2 border rounded-lg"
                          placeholder="e.g., Male"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700 font-semibold mb-2">Color</label>
                        <input
                          type="text"
                          value={productFormData.color}
                          onChange={(e) => setProductFormData({ ...productFormData, color: e.target.value })}
                          className="input-focus w-full px-4 py-2 border rounded-lg"
                          placeholder="e.g., Golden"
                        />
                      </div>
                    </>
                  )}
                </div>
                {activeTab !== 'hamsters' && (
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="inStock"
                      checked={productFormData.inStock}
                      onChange={(e) => setProductFormData({ ...productFormData, inStock: e.target.checked })}
                      className="w-4 h-4"
                    />
                    <label htmlFor="inStock" className="text-gray-700 font-semibold">
                      In Stock
                    </label>
                  </div>
                )}
                <div className="flex space-x-4">
                  <button 
                    type="submit" 
                    disabled={submitting}
                    className="btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <Save size={20} />
                        <span>{editingProduct ? (activeTab === 'hamsters' ? 'Update Hamster' : 'Update Product') : (activeTab === 'hamsters' ? 'Create Hamster' : 'Create Product')}</span>
                      </>
                    )}
                  </button>
                  <button 
                    type="button" 
                    onClick={resetProductForm} 
                    disabled={submitting}
                    className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Cancel
                  </button>
                </div>
              </form>
                </div>
              </div>
            </div>
          )}

          {productsLoading ? (
            <div className="text-center py-20">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full bg-white rounded-lg shadow-md">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-left">Image</th>
                    <th className="px-6 py-4 text-left">Name</th>
                    <th className="px-6 py-4 text-left">Breed</th>
                    <th className="px-6 py-4 text-left">Price</th>
                    <th className="px-6 py-4 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {hamsters
                    .filter(h => {
                      if (hamsterFilters.search) {
                        const query = hamsterFilters.search.toLowerCase();
                        if (!h.name.toLowerCase().includes(query) && 
                            !h.description.toLowerCase().includes(query) &&
                            !(h.breed && h.breed.toLowerCase().includes(query))) {
                          return false;
                        }
                      }
                      if (hamsterFilters.breed && h.breed !== hamsterFilters.breed) return false;
                      return true;
                    })
                    .sort((a, b) => {
                      switch (hamsterFilters.sortBy) {
                        case 'price-low': return a.price - b.price;
                        case 'price-high': return b.price - a.price;
                        case 'name':
                        default: return a.name.localeCompare(b.name);
                      }
                    })
                    .map(product => (
                    <tr key={product.id} className="border-t hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <img src={product.image} alt={product.name} className="w-16 h-16 object-cover rounded" />
                      </td>
                      <td className="px-6 py-4 font-semibold">{product.name}</td>
                      <td className="px-6 py-4">
                        {product.breed && <span className="text-sm text-gray-600">{product.breed}</span>}
                      </td>
                      <td className="px-6 py-4">{formatCurrency(product.price)}</td>
                      <td className="px-6 py-4">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => {
                              handleEditProduct(product);
                              setActiveTab('hamsters');
                            }}
                            className="p-2 text-primary-600 hover:bg-primary-50 rounded transition-colors"
                            title="Edit Hamster"
                          >
                            <Edit size={18} />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(product.id, 'hamster')}
                            className="p-2 text-primary-800 hover:bg-primary-50 rounded transition-colors"
                            title="Delete Hamster"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {hamsters.length === 0 && (
                <div className="text-center py-12 bg-white rounded-lg">
                  <Heart className="mx-auto text-gray-400 mb-4" size={48} />
                  <p className="text-gray-600">No hamsters found. Add your first hamster!</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Products Tab */}
      {activeTab === 'products' && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Product Management</h2>
            <button
              onClick={() => {
                setEditingProduct(null);
                setProductFormData({
                  name: '',
                  category: 'product',
                  price: '',
                  image: '',
                  description: '',
                  inStock: true,
                  stock: '',
                  breed: '',
                  age: '',
                  gender: '',
                  color: '',
                });
                setShowProductForm(true);
              }}
              className="btn-primary flex items-center space-x-2"
            >
              <Plus size={20} />
              <span>Add Product</span>
            </button>
          </div>

          {/* Filters for Products */}
          <div className="bg-gray-50 p-4 rounded-lg mb-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={productFilters.search}
                    onChange={(e) => setProductFilters({ ...productFilters, search: e.target.value })}
                    className="input-focus w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
              </div>
              <div>
                <select
                  value={productFilters.inStock}
                  onChange={(e) => setProductFilters({ ...productFilters, inStock: e.target.value as any })}
                  className="select-focus w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="all">All Stock Status</option>
                  <option value="in-stock">In Stock</option>
                  <option value="out-of-stock">Out of Stock</option>
                </select>
              </div>
              <div>
                <select
                  value={productFilters.sortBy}
                  onChange={(e) => setProductFilters({ ...productFilters, sortBy: e.target.value as any })}
                  className="select-focus w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="name">Sort by Name</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="stock-low">Stock: Low to High</option>
                  <option value="stock-high">Stock: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          {showProductForm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 fade-in">
              {/* Backdrop */}
              <div 
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={resetProductForm}
              ></div>
              
              {/* Modal */}
              <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b bg-primary-50">
                  <h3 className="text-2xl font-bold text-gray-900">
                    {editingProduct ? 'Edit Product' : 'Add New Product'}
                  </h3>
                  <button
                    onClick={resetProductForm}
                    className="p-2 text-gray-600 hover:text-gray-900 hover:bg-white rounded-lg transition-colors"
                    aria-label="Close"
                  >
                    <X size={24} />
                  </button>
                </div>
                
                {/* Scrollable Content */}
                <div className="overflow-y-auto flex-1 p-6">
              <form onSubmit={handleProductSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">Product Name *</label>
                    <input
                      type="text"
                      value={productFormData.name}
                      onChange={(e) => setProductFormData({ ...productFormData, name: e.target.value })}
                      required
                      className="input-focus w-full px-4 py-2 border rounded-lg"
                      placeholder="e.g., Deluxe Hamster Cage"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">Price (RM) *</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={productFormData.price}
                      onChange={(e) => setProductFormData({ ...productFormData, price: e.target.value })}
                      required
                      className="input-focus w-full px-4 py-2 border rounded-lg"
                      placeholder="380.00"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">Stock Quantity *</label>
                    <input
                      type="number"
                      min="0"
                      value={productFormData.stock}
                      onChange={(e) => setProductFormData({ ...productFormData, stock: e.target.value })}
                      required
                      className="input-focus w-full px-4 py-2 border rounded-lg"
                      placeholder="15"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-gray-700 font-semibold mb-2">Product Image *</label>
                    <div className="space-y-2">
                      <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <Upload className="w-8 h-8 mb-2 text-gray-500" />
                          <p className="mb-2 text-sm text-gray-500">
                            <span className="font-semibold">Click to upload</span> or drag and drop
                          </p>
                          <p className="text-xs text-gray-500">PNG, JPG, GIF or WEBP (MAX. 5MB)</p>
                        </div>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleImageUpload(e, 'product')}
                          className="hidden"
                          required={!editingProduct || !productFormData.image}
                        />
                      </label>
                      {productFormData.image && (
                        <div className="relative">
                          <img
                            src={productFormData.image}
                            alt="Preview"
                            className="w-full h-48 object-cover rounded-lg border border-gray-300"
                          />
                          <button
                            type="button"
                            onClick={() => setProductFormData({ ...productFormData, image: '' })}
                            className="absolute top-2 right-2 bg-primary-800 text-white p-2 rounded-full hover:bg-primary-900 transition-colors"
                            title="Remove image"
                          >
                            <X size={18} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-gray-700 font-semibold mb-2">Description *</label>
                    <textarea
                      value={productFormData.description}
                      onChange={(e) => setProductFormData({ ...productFormData, description: e.target.value })}
                      required
                      rows={4}
                      className="input-focus w-full px-4 py-2 border rounded-lg"
                      placeholder="Product description..."
                    />
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="inStockProduct"
                    checked={productFormData.inStock}
                    onChange={(e) => setProductFormData({ ...productFormData, inStock: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <label htmlFor="inStockProduct" className="text-gray-700 font-semibold">
                    In Stock
                  </label>
                </div>
                <div className="flex space-x-4">
                  <button type="submit" className="btn-primary flex items-center space-x-2">
                    <Save size={20} />
                    <span>{editingProduct ? 'Update Product' : 'Create Product'}</span>
                  </button>
                  <button type="button" onClick={resetProductForm} className="btn-secondary">
                    Cancel
                  </button>
                </div>
              </form>
                </div>
              </div>
            </div>
          )}

          {productsLoading ? (
            <div className="text-center py-20">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full bg-white rounded-lg shadow-md">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-left">Image</th>
                    <th className="px-6 py-4 text-left">Name</th>
                    <th className="px-6 py-4 text-left">Price</th>
                    <th className="px-6 py-4 text-left">Stock</th>
                    <th className="px-6 py-4 text-left">Status</th>
                    <th className="px-6 py-4 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {productItems
                    .filter(p => {
                      if (productFilters.search) {
                        const query = productFilters.search.toLowerCase();
                        if (!p.name.toLowerCase().includes(query) && 
                            !p.description.toLowerCase().includes(query)) {
                          return false;
                        }
                      }
                      if (productFilters.inStock === 'in-stock' && !p.inStock) return false;
                      if (productFilters.inStock === 'out-of-stock' && p.inStock) return false;
                      return true;
                    })
                    .sort((a, b) => {
                      switch (productFilters.sortBy) {
                        case 'price-low': return a.price - b.price;
                        case 'price-high': return b.price - a.price;
                        case 'stock-low': return (a.stock || 0) - (b.stock || 0);
                        case 'stock-high': return (b.stock || 0) - (a.stock || 0);
                        case 'name':
                        default: return a.name.localeCompare(b.name);
                      }
                    })
                    .map(product => (
                    <tr key={product.id} className="border-t hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <img src={product.image} alt={product.name} className="w-16 h-16 object-cover rounded" />
                      </td>
                      <td className="px-6 py-4 font-semibold">{product.name}</td>
                      <td className="px-6 py-4">{formatCurrency(product.price)}</td>
                      <td className="px-6 py-4">{product.stock}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          product.inStock ? 'bg-primary-100 text-primary-700' : 'bg-primary-800 text-white'
                        }`}>
                          {product.inStock ? 'In Stock' : 'Out of Stock'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => {
                              handleEditProduct(product);
                              setActiveTab('products');
                            }}
                            className="p-2 text-primary-600 hover:bg-primary-50 rounded transition-colors"
                            title="Edit Product"
                          >
                            <Edit size={18} />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(product.id, 'product')}
                            className="p-2 text-primary-800 hover:bg-primary-50 rounded transition-colors"
                            title="Delete Product"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {productItems.length === 0 && (
                <div className="text-center py-12 bg-white rounded-lg">
                  <Package className="mx-auto text-gray-400 mb-4" size={48} />
                  <p className="text-gray-600">No products found. Add your first product!</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Orders Tab */}
      {activeTab === 'orders' && (
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Order Management</h2>
          
          {/* Filters for Orders */}
          <div className="bg-gray-50 p-4 rounded-lg mb-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="text"
                    placeholder="Search orders by ID, customer name, email..."
                    value={orderFilters.search}
                    onChange={(e) => setOrderFilters({ ...orderFilters, search: e.target.value })}
                    className="input-focus w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
              </div>
              <div>
                <select
                  value={orderFilters.status}
                  onChange={(e) => setOrderFilters({ ...orderFilters, status: e.target.value as any })}
                  className="select-focus w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="all">All Status</option>
                  <option value="pending collection">Pending Collection</option>
                  <option value="shipping">Shipping</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
              <div>
                <select
                  value={orderFilters.sortBy}
                  onChange={(e) => setOrderFilters({ ...orderFilters, sortBy: e.target.value as any })}
                  className="select-focus w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="total-high">Total: High to Low</option>
                  <option value="total-low">Total: Low to High</option>
                </select>
              </div>
            </div>
          </div>

          {ordersLoading ? (
            <div className="text-center py-20">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <div className="space-y-4">
              {orders
                .filter(order => {
                  if (orderFilters.search) {
                    const query = orderFilters.search.toLowerCase();
                    if (!order.id.toLowerCase().includes(query) &&
                        !order.customerName.toLowerCase().includes(query) &&
                        !order.email.toLowerCase().includes(query)) {
                      return false;
                    }
                  }
                  if (orderFilters.status !== 'all' && order.status !== orderFilters.status) return false;
                  return true;
                })
                .sort((a, b) => {
                  switch (orderFilters.sortBy) {
                    case 'oldest': return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
                    case 'total-high': return b.total - a.total;
                    case 'total-low': return a.total - b.total;
                    case 'newest':
                    default: return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
                  }
                })
                .map(order => (
                <div key={order.id} className="card p-6 hover:shadow-lg transition-shadow">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="font-bold text-lg">Order {order.id}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          order.status === 'completed' ? 'bg-green-100 text-green-800' :
                          order.status === 'shipping' ? 'bg-blue-100 text-blue-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {order.status === 'pending collection' ? 'Pending Collection' : order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </span>
                      </div>
                      <p className="text-gray-600 mb-1"><strong>Customer:</strong> {order.customerName}</p>
                      <p className="text-gray-600 mb-1"><strong>Email:</strong> {order.email}</p>
                      <p className="text-gray-600"><strong>Phone:</strong> {order.phone}</p>
                    </div>
                  </div>

                  <div className="border-t border-gray-200 pt-4 mt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Order Date</p>
                        <p className="font-semibold">{new Date(order.createdAt).toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Order Type</p>
                        <p className="font-semibold">
                          {order.orderType === 'hamster_booking' ? 'Hamster Booking' : 'Product Order'}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Delivery Method</p>
                        <p className="font-semibold">{order.deliveryMethod || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Total Amount</p>
                        <p className="font-semibold text-lg text-primary-600">{formatCurrency(order.total)}</p>
                      </div>
                    </div>

                    {order.items && order.items.length > 0 && (
                      <div className="mb-4">
                        <p className="text-sm font-semibold text-gray-700 mb-2">Order Items ({order.items.length}):</p>
                        <div className="bg-gray-50 rounded-lg p-3 space-y-2">
                          {order.items.map((item: any, idx: number) => (
                            <div key={idx} className="flex justify-between text-sm">
                              <span>{item.name || `Product ${item.productId}`} x {item.quantity}</span>
                              <span className="font-semibold">{formatCurrency((item.price || 0) * item.quantity)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {order.bookingFee && (
                      <div className="mb-2 text-sm">
                        <span className="text-gray-600">Booking Fee: </span>
                        <span className="font-semibold">{formatCurrency(order.bookingFee)}</span>
                      </div>
                    )}

                    {order.postageFee && (
                      <div className="mb-2 text-sm">
                        <span className="text-gray-600">Postage Fee: </span>
                        <span className="font-semibold">{formatCurrency(order.postageFee)}</span>
                      </div>
                    )}

                    {order.address && (
                      <div className="mb-4">
                        <p className="text-sm font-semibold text-gray-700 mb-1">Delivery Address:</p>
                        <p className="text-sm text-gray-600">
                          {order.address}, {order.city} {order.state ? `, ${order.state}` : ''} {order.zipCode}
                        </p>
                      </div>
                    )}

                    <div className="flex items-center space-x-2 pt-4 border-t border-gray-200">
                      <label className="text-sm font-semibold text-gray-700">Update Status:</label>
                      <select
                        value={order.status}
                        onChange={(e) => handleOrderStatusUpdate(order.id, e.target.value as any)}
                        className="input-focus px-3 py-2 border rounded-lg text-sm"
                      >
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))}
              {orders.length === 0 && (
                <div className="text-center py-12 bg-white rounded-lg">
                  <ShoppingBag className="mx-auto text-gray-400 mb-4" size={48} />
                  <p className="text-gray-600">No orders yet</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Appointments Tab */}
      {activeTab === 'appointments' && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Appointment Requests</h2>
            <div className="flex items-center space-x-4 text-sm">
              <span className="text-gray-600">
                Total: <strong>{appointments.length}</strong> | 
                Pending: <strong className="text-primary-600">{appointments.filter(a => a.status === 'pending').length}</strong> |
                Approved: <strong className="text-primary-700">{appointments.filter(a => a.status === 'approved').length}</strong>
              </span>
            </div>
          </div>

          {/* Filters for Appointments */}
          <div className="bg-gray-50 p-4 rounded-lg mb-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="text"
                    placeholder="Search by name, email, phone..."
                    value={appointmentFilters.search}
                    onChange={(e) => setAppointmentFilters({ ...appointmentFilters, search: e.target.value })}
                    className="input-focus w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
              </div>
              <div>
                <select
                  value={appointmentFilters.status}
                  onChange={(e) => setAppointmentFilters({ ...appointmentFilters, status: e.target.value as any })}
                  className="select-focus w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
              <div>
                <select
                  value={appointmentFilters.sortBy}
                  onChange={(e) => setAppointmentFilters({ ...appointmentFilters, sortBy: e.target.value as any })}
                  className="select-focus w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                </select>
              </div>
            </div>
          </div>

          {appointmentsLoading ? (
            <div className="text-center py-20">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <div className="space-y-4">
              {appointments
                .filter(appointment => {
                  if (appointmentFilters.search) {
                    const query = appointmentFilters.search.toLowerCase();
                    if (!appointment.customerName.toLowerCase().includes(query) &&
                        !appointment.email.toLowerCase().includes(query) &&
                        !(appointment.phone && appointment.phone.toLowerCase().includes(query))) {
                      return false;
                    }
                  }
                  if (appointmentFilters.status !== 'all' && appointment.status !== appointmentFilters.status) return false;
                  return true;
                })
                .sort((a, b) => {
                  const dateA = new Date(a.preferredDate || a.createdAt).getTime();
                  const dateB = new Date(b.preferredDate || b.createdAt).getTime();
                  return appointmentFilters.sortBy === 'oldest' ? dateA - dateB : dateB - dateA;
                })
                .map(appointment => (
                <div key={appointment.id} className="card p-6 hover:shadow-lg transition-shadow">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="font-bold text-lg">{appointment.customerName}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          appointment.status === 'approved' ? 'bg-primary-100 text-primary-700' :
                          appointment.status === 'rejected' ? 'bg-primary-800 text-white' :
                          'bg-primary-200 text-primary-800'
                        }`}>
                          {appointment.status.toUpperCase()}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600">
                        <p><strong>Email:</strong> {appointment.email}</p>
                        <p><strong>Phone:</strong> {appointment.phone}</p>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-gray-200 pt-4 mt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Purpose</p>
                        <p className="font-semibold">{appointment.purpose}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Requested Date</p>
                        <p className="font-semibold">{appointment.preferredDate}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Preferred Time</p>
                        <p className="font-semibold">{appointment.preferredTime}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Submitted</p>
                        <p className="font-semibold">{new Date(appointment.createdAt).toLocaleString()}</p>
                      </div>
                    </div>

                    {appointment.notes && (
                      <div className="mb-4">
                        <p className="text-sm font-semibold text-gray-700 mb-1">Notes:</p>
                        <p className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3">{appointment.notes}</p>
                      </div>
                    )}

                    {appointment.status === 'pending' && (
                      <div className="flex space-x-2 pt-4 border-t border-gray-200">
                        <button
                          onClick={() => handleAppointmentStatus(appointment.id, 'approved')}
                          className="btn-primary flex items-center space-x-2"
                        >
                          <CheckCircle size={18} />
                          <span>Approve Appointment</span>
                        </button>
                        <button
                          onClick={() => handleAppointmentStatus(appointment.id, 'rejected')}
                          className="btn-secondary flex items-center space-x-2"
                        >
                          <XCircle size={18} />
                          <span>Reject Appointment</span>
                        </button>
                      </div>
                    )}

                    {appointment.status !== 'pending' && (
                      <div className="pt-4 border-t border-gray-200">
                        <p className="text-sm text-gray-600">
                          This appointment has been {appointment.status}. 
                          {appointment.status === 'approved' && ' Customer has been notified.'}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {appointments.length === 0 && (
                <div className="text-center py-12 bg-white rounded-lg">
                  <Calendar className="mx-auto text-gray-400 mb-4" size={48} />
                  <p className="text-gray-600">No appointment requests</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Promotions Tab */}
      {activeTab === 'promotions' && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Promotions/Events Management</h2>
            <button
              onClick={() => {
                resetPromotionForm();
                setShowPromotionForm(true);
              }}
              className="btn-primary flex items-center space-x-2"
            >
              <Plus size={20} />
              <span>Create Promotion</span>
            </button>
          </div>

          {/* Filters for Promotions */}
          <div className="bg-gray-50 p-4 rounded-lg mb-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="text"
                    placeholder="Search promotions..."
                    value={promotionFilters.search}
                    onChange={(e) => setPromotionFilters({ ...promotionFilters, search: e.target.value })}
                    className="input-focus w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
              </div>
              <div>
                <select
                  value={promotionFilters.status}
                  onChange={(e) => setPromotionFilters({ ...promotionFilters, status: e.target.value as any })}
                  className="select-focus w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div>
                <select
                  value={promotionFilters.sortBy}
                  onChange={(e) => setPromotionFilters({ ...promotionFilters, sortBy: e.target.value as any })}
                  className="select-focus w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                </select>
              </div>
            </div>
          </div>

          {showPromotionForm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 fade-in">
              {/* Backdrop */}
              <div 
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={resetPromotionForm}
              ></div>
              
              {/* Modal */}
              <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b bg-primary-50">
                  <h3 className="text-2xl font-bold text-gray-900">
                    {editingPromotion ? 'Edit Promotion' : 'Create New Promotion'}
                  </h3>
                  <button
                    onClick={resetPromotionForm}
                    className="p-2 text-gray-600 hover:text-gray-900 hover:bg-white rounded-lg transition-colors"
                    aria-label="Close"
                  >
                    <X size={24} />
                  </button>
                </div>
                
                {/* Scrollable Content */}
                <div className="overflow-y-auto flex-1 p-6">
              <form onSubmit={handlePromotionSubmit} className="space-y-4">
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Title *</label>
                  <input
                    type="text"
                    value={promotionFormData.title}
                    onChange={(e) => setPromotionFormData({ ...promotionFormData, title: e.target.value })}
                    required
                    className="input-focus w-full px-4 py-2 border rounded-lg"
                    placeholder="e.g., Summer Sale - 20% Off!"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Description *</label>
                  <textarea
                    value={promotionFormData.description}
                    onChange={(e) => setPromotionFormData({ ...promotionFormData, description: e.target.value })}
                    required
                    rows={4}
                    className="input-focus w-full px-4 py-2 border rounded-lg"
                    placeholder="Promotion description that will appear in hero section..."
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Promotion Image</label>
                  <div className="space-y-2">
                    <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="w-8 h-8 mb-2 text-gray-500" />
                        <p className="mb-2 text-sm text-gray-500">
                          <span className="font-semibold">Click to upload</span> or drag and drop
                        </p>
                        <p className="text-xs text-gray-500">PNG, JPG, GIF or WEBP (MAX. 5MB)</p>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, 'promotion')}
                        className="hidden"
                      />
                    </label>
                    {promotionFormData.image && (
                      <div className="relative">
                        <img
                          src={promotionFormData.image}
                          alt="Preview"
                          className="w-full max-w-md h-48 object-cover rounded-lg border border-gray-300"
                        />
                        <button
                          type="button"
                          onClick={() => setPromotionFormData({ ...promotionFormData, image: '' })}
                          className="absolute top-2 right-2 bg-primary-800 text-white p-2 rounded-full hover:bg-primary-900 transition-colors"
                          title="Remove image"
                        >
                          <X size={18} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">Button Text</label>
                    <input
                      type="text"
                      value={promotionFormData.buttonText}
                      onChange={(e) => setPromotionFormData({ ...promotionFormData, buttonText: e.target.value })}
                      className="input-focus w-full px-4 py-2 border rounded-lg"
                      placeholder="Learn More"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">Button Link</label>
                    <input
                      type="text"
                      value={promotionFormData.buttonLink}
                      onChange={(e) => setPromotionFormData({ ...promotionFormData, buttonLink: e.target.value })}
                      className="input-focus w-full px-4 py-2 border rounded-lg"
                      placeholder="/shop"
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="isActivePromo"
                    checked={promotionFormData.isActive}
                    onChange={(e) => setPromotionFormData({ ...promotionFormData, isActive: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <label htmlFor="isActivePromo" className="text-gray-700 font-semibold">
                    Set as Active (will display in hero section carousel)
                  </label>
                </div>

                <div className="flex space-x-4">
                  <button type="submit" className="btn-primary flex items-center space-x-2">
                    <Save size={20} />
                    <span>{editingPromotion ? 'Update Promotion' : 'Create Promotion'}</span>
                  </button>
                  <button type="button" onClick={resetPromotionForm} className="btn-secondary">
                    Cancel
                  </button>
                </div>
              </form>
                </div>
              </div>
            </div>
          )}

          {promotionsLoading ? (
            <div className="text-center py-20">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <>
              {promotions.filter(p => p.isActive).length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Active Promotions ({promotions.filter(p => p.isActive).length}) - Displayed in Hero Section Carousel
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {promotions.filter(p => p.isActive).map(promotion => (
                      <div key={promotion.id} className="card p-6 bg-primary-50 border-2 border-primary-300">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <span className="bg-primary-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                                ACTIVE
                              </span>
                              <span className="text-sm text-gray-600">In carousel</span>
                            </div>
                            <h4 className="text-xl font-bold text-gray-900 mb-2">{promotion.title}</h4>
                            <p className="text-gray-700 mb-3">{promotion.description}</p>
                            {promotion.image && (
                              <img
                                src={promotion.image}
                                alt={promotion.title}
                                className="w-full h-48 object-cover rounded-lg mb-3"
                              />
                            )}
                          </div>
                          <button
                            onClick={() => handleTogglePromotionActive(promotion)}
                            className="p-2 text-primary-600 hover:bg-primary-100 rounded-lg transition-colors ml-4"
                            title="Deactivate"
                          >
                            <EyeOff size={20} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mb-4">
                <h3 className="text-lg font-semibold text-gray-900">All Promotions</h3>
                <p className="text-sm text-gray-600">Manage all promotions and events</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {promotions
                  .filter(promotion => {
                    if (promotionFilters.search) {
                      const query = promotionFilters.search.toLowerCase();
                      if (!promotion.title.toLowerCase().includes(query) &&
                          !promotion.description.toLowerCase().includes(query)) {
                        return false;
                      }
                    }
                    if (promotionFilters.status === 'active' && !promotion.isActive) return false;
                    if (promotionFilters.status === 'inactive' && promotion.isActive) return false;
                    return true;
                  })
                  .sort((a, b) => {
                    const dateA = new Date(a.createdAt || 0).getTime();
                    const dateB = new Date(b.createdAt || 0).getTime();
                    return promotionFilters.sortBy === 'oldest' ? dateA - dateB : dateB - dateA;
                  })
                  .map((promotion) => (
                  <div key={promotion.id} className="card p-6 fade-in hover:shadow-lg transition-shadow">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h4 className="text-xl font-bold text-gray-900 mb-2">{promotion.title}</h4>
                        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{promotion.description}</p>
                      </div>
                      {promotion.isActive && (
                        <span className="bg-primary-500 text-white px-2 py-1 rounded text-xs font-semibold ml-2">
                          Active
                        </span>
                      )}
                    </div>

                    {promotion.image && (
                      <img
                        src={promotion.image}
                        alt={promotion.title}
                        className="w-full h-32 object-cover rounded-lg mb-4"
                      />
                    )}

                    <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                      <div className="flex items-center space-x-1">
                        <Calendar size={16} />
                        <span>{new Date(promotion.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEditPromotion(promotion)}
                          className="p-2 text-primary-600 hover:bg-primary-50 rounded transition-colors"
                          title="Edit"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => handleTogglePromotionActive(promotion)}
                          className={`p-2 rounded transition-colors ${
                            promotion.isActive
                              ? 'text-primary-700 hover:bg-primary-50'
                              : 'text-primary-600 hover:bg-primary-50'
                          }`}
                          title={promotion.isActive ? 'Deactivate' : 'Activate'}
                        >
                          {promotion.isActive ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                        <button
                          onClick={() => handleDeletePromotion(promotion.id)}
                          className="p-2 text-primary-800 hover:bg-primary-50 rounded transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {promotions.length === 0 && (
                <div className="text-center py-12 bg-white rounded-lg">
                  <Megaphone className="mx-auto text-gray-400 mb-4" size={48} />
                  <p className="text-gray-600 mb-4">No promotions created yet.</p>
                  <button onClick={() => {
                    resetPromotionForm();
                    setShowPromotionForm(true);
                  }} className="btn-primary">
                    Create Your First Promotion
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">User Management</h2>
            <button
              onClick={() => setShowUserForm(true)}
              className="btn-primary flex items-center space-x-2"
            >
              <Plus size={20} />
              <span>Create Admin Account</span>
            </button>
          </div>

          {/* Filters for Users */}
          <div className="bg-gray-50 p-4 rounded-lg mb-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="text"
                    placeholder="Search by name, username, email..."
                    value={userFilters.search}
                    onChange={(e) => setUserFilters({ ...userFilters, search: e.target.value })}
                    className="input-focus w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
              </div>
              <div>
                <select
                  value={userFilters.role}
                  onChange={(e) => setUserFilters({ ...userFilters, role: e.target.value as any })}
                  className="select-focus w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="all">All Roles</option>
                  <option value="customer">Customer</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <select
                  value={userFilters.sortBy}
                  onChange={(e) => setUserFilters({ ...userFilters, sortBy: e.target.value as any })}
                  className="select-focus w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="name">Sort by Name</option>
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                </select>
              </div>
            </div>
          </div>

          {showUserForm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 fade-in">
              {/* Backdrop */}
              <div 
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={() => setShowUserForm(false)}
              ></div>
              
              {/* Modal */}
              <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b bg-primary-50">
                  <h3 className="text-2xl font-bold text-gray-900">Create New Admin Account</h3>
                  <button
                    onClick={() => setShowUserForm(false)}
                    className="p-2 text-gray-600 hover:text-gray-900 hover:bg-white rounded-lg transition-colors"
                    aria-label="Close"
                  >
                    <X size={24} />
                  </button>
                </div>
                
                {/* Scrollable Content */}
                <div className="overflow-y-auto flex-1 p-6">
              <form onSubmit={handleCreateAdmin} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">Full Name *</label>
                    <input
                      type="text"
                      value={userFormData.name}
                      onChange={(e) => setUserFormData({ ...userFormData, name: e.target.value })}
                      required
                      className="input-focus w-full px-4 py-2 border rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">Email *</label>
                    <input
                      type="email"
                      value={userFormData.email}
                      onChange={(e) => setUserFormData({ ...userFormData, email: e.target.value })}
                      required
                      className="input-focus w-full px-4 py-2 border rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">Username *</label>
                    <input
                      type="text"
                      value={userFormData.username}
                      onChange={(e) => setUserFormData({ ...userFormData, username: e.target.value })}
                      required
                      className="input-focus w-full px-4 py-2 border rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">Password *</label>
                    <input
                      type="password"
                      value={userFormData.password}
                      onChange={(e) => setUserFormData({ ...userFormData, password: e.target.value })}
                      required
                      className="input-focus w-full px-4 py-2 border rounded-lg"
                    />
                  </div>
                </div>
                <div className="flex space-x-4">
                  <button type="submit" className="btn-primary">Create Admin</button>
                  <button type="button" onClick={() => setShowUserForm(false)} className="btn-secondary">
                    Cancel
                  </button>
                </div>
              </form>
                </div>
              </div>
            </div>
          )}

          {usersLoading ? (
            <div className="text-center py-20">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full bg-white rounded-lg shadow-md">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-left">Username</th>
                    <th className="px-6 py-4 text-left">Name</th>
                    <th className="px-6 py-4 text-left">Email</th>
                    <th className="px-6 py-4 text-left">Role</th>
                    <th className="px-6 py-4 text-left">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {users
                    .filter(user => {
                      if (userFilters.search) {
                        const query = userFilters.search.toLowerCase();
                        if (!user.name.toLowerCase().includes(query) &&
                            !user.username.toLowerCase().includes(query) &&
                            !user.email.toLowerCase().includes(query)) {
                          return false;
                        }
                      }
                      if (userFilters.role !== 'all' && user.role !== userFilters.role) return false;
                      return true;
                    })
                    .sort((a, b) => {
                      switch (userFilters.sortBy) {
                        case 'newest': return (b.id || 0) - (a.id || 0);
                        case 'oldest': return (a.id || 0) - (b.id || 0);
                        case 'name':
                        default: return a.name.localeCompare(b.name);
                      }
                    })
                    .map(user => (
                    <tr key={user.id} className="border-t">
                      <td className="px-6 py-4 font-semibold">{user.username}</td>
                      <td className="px-6 py-4">{user.name}</td>
                      <td className="px-6 py-4">{user.email}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          user.role === 'admin' ? 'bg-primary-500 text-white' : 'bg-primary-100 text-primary-700'
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Admin;
