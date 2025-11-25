import { useState, useEffect, useMemo } from 'react';
import { useAuthStore } from '../store/authStore';
import { fetchAllActivePromotions, fetchPromotions } from '../api/promotions';
import { fetchCustomerOrders } from '../api/orders';
import { fetchCustomerAppointments, Appointment } from '../api/appointments';
import { Promotion } from '../api/promotions';
import { Order } from '../types';
import { Calendar, Image as ImageIcon, Package, Clock, CheckCircle, XCircle, Truck, ShoppingBag } from 'lucide-react';
import { formatCurrency } from '../utils/currency';

const Customer = () => {
  const { user } = useAuthStore();
  const [activePromotions, setActivePromotions] = useState<Promotion[]>([]);
  const [allPromotions, setAllPromotions] = useState<Promotion[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'promotions' | 'orders' | 'appointments'>('promotions');

  useEffect(() => {
    loadAllData();
    // Refresh appointments every minute to check for completed status
    const interval = setInterval(() => {
      if (user?.email) {
        loadAppointments();
      }
    }, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [user?.email]);

  const loadAllData = async () => {
    try {
      // Get user email - check if available in user object, otherwise try to fetch from server
      let userEmail = user?.email;
      
      // If email is not available, we can't load orders/appointments
      if (!userEmail) {
        console.warn('User email not available. Please log out and log back in.');
        setActivePromotions([]);
        setAllPromotions([]);
        setOrders([]);
        setAppointments([]);
        setLoading(false);
        return;
      }

      const [active, all, ordersData, appointmentsData] = await Promise.all([
        fetchAllActivePromotions(),
        fetchPromotions(),
        fetchCustomerOrders(userEmail),
        fetchCustomerAppointments(userEmail),
      ]);
      setActivePromotions(active);
      setAllPromotions(all);
      setOrders(ordersData);
      setAppointments(appointmentsData);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadAppointments = async () => {
    if (!user?.email) {
      console.warn('User email not available for loading appointments');
      return;
    }
    try {
      const appointmentsData = await fetchCustomerAppointments(user.email);
      setAppointments(appointmentsData);
    } catch (error) {
      console.error('Failed to load appointments:', error);
    }
  };

  // Helper function to determine appointment status
  const getAppointmentStatus = (appointment: Appointment): 'upcoming' | 'completed' => {
    if (appointment.status === 'rejected') return 'completed'; // Rejected appointments are considered completed
    
    if (appointment.status === 'approved') {
      const appointmentDateTime = new Date(`${appointment.preferredDate}T${appointment.preferredTime}`);
      const oneHourAfter = new Date(appointmentDateTime.getTime() + 60 * 60 * 1000); // Add 1 hour
      const now = new Date();
      
      if (now > oneHourAfter) {
        return 'completed';
      }
      return 'upcoming';
    }
    
    return 'upcoming'; // Pending appointments are considered upcoming
  };

  // Filter appointments
  const upcomingAppointments = useMemo(() => {
    return appointments
      .filter(apt => getAppointmentStatus(apt) === 'upcoming')
      .sort((a, b) => {
        const dateA = new Date(`${a.preferredDate}T${a.preferredTime}`);
        const dateB = new Date(`${b.preferredDate}T${b.preferredTime}`);
        return dateA.getTime() - dateB.getTime();
      });
  }, [appointments]);

  const appointmentHistory = useMemo(() => {
    return appointments
      .filter(apt => getAppointmentStatus(apt) === 'completed')
      .sort((a, b) => {
        const dateA = new Date(`${a.preferredDate}T${a.preferredTime}`);
        const dateB = new Date(`${b.preferredDate}T${b.preferredTime}`);
        return dateB.getTime() - dateA.getTime(); // Most recent first
      });
  }, [appointments]);

  // Sort orders by date (most recent first)
  const sortedOrders = useMemo(() => {
    return [...orders].sort((a, b) => {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [orders]);

  // Status badge component for orders
  const OrderStatusBadge = ({ status }: { status: Order['status'] }) => {
    const statusConfig = {
      'pending collection': {
        label: 'Pending Collection',
        bgColor: 'bg-yellow-100',
        textColor: 'text-yellow-800',
        icon: <Clock size={14} />,
      },
      'shipping': {
        label: 'Shipping',
        bgColor: 'bg-blue-100',
        textColor: 'text-blue-800',
        icon: <Truck size={14} />,
      },
      'completed': {
        label: 'Completed',
        bgColor: 'bg-green-100',
        textColor: 'text-green-800',
        icon: <CheckCircle size={14} />,
      },
    };

    const config = statusConfig[status] || statusConfig['pending collection'];

    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${config.bgColor} ${config.textColor}`}>
        {config.icon}
        {config.label}
      </span>
    );
  };

  // Status badge component for appointments
  const AppointmentStatusBadge = ({ appointment }: { appointment: Appointment }) => {
    const status = getAppointmentStatus(appointment);
    
    if (appointment.status === 'rejected') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800">
          <XCircle size={14} />
          Rejected
        </span>
      );
    }

    if (appointment.status === 'pending') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800">
          <Clock size={14} />
          Pending Approval
        </span>
      );
    }

    if (status === 'upcoming') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
          <Calendar size={14} />
          Upcoming
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
        <CheckCircle size={14} />
        Completed
      </span>
    );
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <div className="inline-block spinner h-12 w-12 mb-4"></div>
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Customer Dashboard</h1>
        <p className="text-gray-600">Welcome, {user?.name}! Manage your orders, appointments, and view promotions.</p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-4 mb-8 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('promotions')}
          className={`px-6 py-3 font-semibold transition-all duration-300 border-b-2 ${
            activeTab === 'promotions'
              ? 'border-primary-500 text-primary-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          Promotions & Events
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`px-6 py-3 font-semibold transition-all duration-300 border-b-2 ${
            activeTab === 'orders'
              ? 'border-primary-500 text-primary-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          Order History ({sortedOrders.length})
        </button>
        <button
          onClick={() => setActiveTab('appointments')}
          className={`px-6 py-3 font-semibold transition-all duration-300 border-b-2 ${
            activeTab === 'appointments'
              ? 'border-primary-500 text-primary-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          Appointments ({upcomingAppointments.length} upcoming)
        </button>
      </div>

      {/* Promotions Tab */}
      {activeTab === 'promotions' && (
        <>
          {/* Active Promotions */}
          {activePromotions.length > 0 && (
            <div className="mb-8">
              <div className="flex items-center space-x-2 mb-4">
                <span className="bg-primary-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                  CURRENTLY ACTIVE ({activePromotions.length})
                </span>
                <span className="text-sm text-gray-600">Displayed in hero section carousel</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {activePromotions.map((promotion) => (
                  <div key={promotion.id} className="card p-6 bg-primary-50 border-2 border-primary-300">
                    <h2 className="text-2xl font-bold text-gray-900 mb-3">{promotion.title}</h2>
                    <p className="text-gray-700 mb-4">{promotion.description}</p>
                    {promotion.image && (
                      <div className="mb-4">
                        <img
                          src={promotion.image}
                          alt={promotion.title}
                          className="w-full h-48 object-cover rounded-lg"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* All Promotions */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900">All Promotions & Events</h2>
            <p className="text-gray-600 mt-2">View all promotions and events (active and inactive)</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allPromotions.map((promotion) => (
              <div key={promotion.id} className="card p-6 fade-in">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{promotion.title}</h3>
                    <p className="text-gray-600 text-sm mb-3">{promotion.description}</p>
                  </div>
                  {promotion.isActive && (
                    <span className="bg-primary-500 text-white px-2 py-1 rounded text-xs font-semibold">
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

                <div className="flex items-center text-sm text-gray-600">
                  <div className="flex items-center space-x-1">
                    <Calendar size={16} />
                    <span>{new Date(promotion.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {allPromotions.length === 0 && (
            <div className="text-center py-12">
              <ImageIcon className="mx-auto text-gray-400 mb-4" size={48} />
              <p className="text-gray-600 mb-4">No promotions available at the moment.</p>
              <p className="text-sm text-gray-500">Check back later for new promotions and events!</p>
            </div>
          )}
        </>
      )}

      {/* Orders Tab */}
      {activeTab === 'orders' && (
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Order History</h2>
          {sortedOrders.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingBag className="mx-auto text-gray-400 mb-4" size={48} />
              <p className="text-gray-600 mb-4">No orders yet.</p>
              <p className="text-sm text-gray-500">Your order history will appear here.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {sortedOrders.map((order) => (
                <div key={order.id} className="card p-6 hover:shadow-lg transition-shadow">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold text-gray-900">Order #{order.id.slice(0, 8)}</h3>
                        <OrderStatusBadge status={order.status} />
                      </div>
                      <p className="text-sm text-gray-600">
                        Placed on {new Date(order.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                    <div className="text-right mt-2 md:mt-0">
                      <p className="text-2xl font-bold text-gray-900">{formatCurrency(order.total)}</p>
                      {order.bookingFee && (
                        <p className="text-sm text-gray-600">
                          Booking Fee: {formatCurrency(order.bookingFee)}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <div className="mb-3">
                      <h4 className="font-semibold text-gray-900 mb-2">Items:</h4>
                      <div className="space-y-2">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between text-sm">
                            <span className="text-gray-700">
                              {item.product?.name || 'Product'} x{item.quantity}
                            </span>
                            <span className="font-semibold">{formatCurrency(item.price * item.quantity)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                      <div>
                        <span className="font-semibold">Delivery Method:</span>{' '}
                        {order.deliveryMethod || 'N/A'}
                      </div>
                      {order.address && (
                        <div>
                          <span className="font-semibold">Address:</span> {order.address}, {order.city}, {order.state} {order.zipCode}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Appointments Tab */}
      {activeTab === 'appointments' && (
        <div>
          {/* Upcoming Appointments */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Upcoming Appointments</h2>
            {upcomingAppointments.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="mx-auto text-gray-400 mb-4" size={48} />
                <p className="text-gray-600 mb-4">No upcoming appointments.</p>
                <p className="text-sm text-gray-500">Your upcoming appointments will appear here.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {upcomingAppointments.map((appointment) => {
                  const appointmentDateTime = new Date(`${appointment.preferredDate}T${appointment.preferredTime}`);
                  return (
                    <div key={appointment.id} className="card p-6 hover:shadow-lg transition-shadow">
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-4">
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-xl font-bold text-gray-900">{appointment.purpose}</h3>
                            <AppointmentStatusBadge appointment={appointment} />
                          </div>
                          <div className="flex flex-wrap gap-4 text-sm text-gray-600 mt-2">
                            <div className="flex items-center gap-1">
                              <Calendar size={16} />
                              <span>{appointmentDateTime.toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                              })}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock size={16} />
                              <span>{appointmentDateTime.toLocaleTimeString('en-US', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="border-t pt-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="font-semibold text-gray-700">Name:</span>{' '}
                            <span className="text-gray-600">{appointment.customerName}</span>
                          </div>
                          <div>
                            <span className="font-semibold text-gray-700">Email:</span>{' '}
                            <span className="text-gray-600">{appointment.email}</span>
                          </div>
                          <div>
                            <span className="font-semibold text-gray-700">Phone:</span>{' '}
                            <span className="text-gray-600">{appointment.phone}</span>
                          </div>
                          {appointment.notes && (
                            <div className="md:col-span-2">
                              <span className="font-semibold text-gray-700">Notes:</span>{' '}
                              <span className="text-gray-600">{appointment.notes}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Appointment History */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Appointment History</h2>
            {appointmentHistory.length === 0 ? (
              <div className="text-center py-12">
                <CheckCircle className="mx-auto text-gray-400 mb-4" size={48} />
                <p className="text-gray-600 mb-4">No appointment history.</p>
                <p className="text-sm text-gray-500">Your completed appointments will appear here.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {appointmentHistory.map((appointment) => {
                  const appointmentDateTime = new Date(`${appointment.preferredDate}T${appointment.preferredTime}`);
                  return (
                    <div key={appointment.id} className="card p-6 bg-gray-50 hover:shadow-lg transition-shadow">
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-4">
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-xl font-bold text-gray-900">{appointment.purpose}</h3>
                            <AppointmentStatusBadge appointment={appointment} />
                          </div>
                          <div className="flex flex-wrap gap-4 text-sm text-gray-600 mt-2">
                            <div className="flex items-center gap-1">
                              <Calendar size={16} />
                              <span>{appointmentDateTime.toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                              })}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock size={16} />
                              <span>{appointmentDateTime.toLocaleTimeString('en-US', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="border-t pt-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="font-semibold text-gray-700">Name:</span>{' '}
                            <span className="text-gray-600">{appointment.customerName}</span>
                          </div>
                          <div>
                            <span className="font-semibold text-gray-700">Email:</span>{' '}
                            <span className="text-gray-600">{appointment.email}</span>
                          </div>
                          {appointment.notes && (
                            <div className="md:col-span-2">
                              <span className="font-semibold text-gray-700">Notes:</span>{' '}
                              <span className="text-gray-600">{appointment.notes}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Customer;
