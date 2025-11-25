import { X, CheckCircle, ShoppingCart, AlertCircle, Info, XCircle } from 'lucide-react';
import { useNotificationStore } from '../store/notificationStore';
import { useState, useEffect, useCallback, useRef } from 'react';

const Notification = () => {
  const { notifications, removeNotification } = useNotificationStore();
  const [removingIds, setRemovingIds] = useState<Set<string>>(new Set());
  const timersRef = useRef<Map<string, NodeJS.Timeout>>(new Map());
  const notificationTimesRef = useRef<Map<string, number>>(new Map());

  const getIcon = (type?: 'success' | 'error' | 'info') => {
    switch (type) {
      case 'success':
        return <CheckCircle className="text-green-500 flex-shrink-0" size={20} />;
      case 'error':
        return <XCircle className="text-red-500 flex-shrink-0" size={20} />;
      case 'info':
        return <Info className="text-blue-500 flex-shrink-0" size={20} />;
      default:
        return <CheckCircle className="text-green-500 flex-shrink-0" size={20} />;
    }
  };

  const getBorderColor = (type?: 'success' | 'error' | 'info') => {
    switch (type) {
      case 'success':
        return 'border-green-200';
      case 'error':
        return 'border-red-200';
      case 'info':
        return 'border-blue-200';
      default:
        return 'border-gray-200';
    }
  };

  const handleRemove = useCallback((id: string) => {
    setRemovingIds(prev => new Set(prev).add(id));
    // Wait for animation to complete before removing
    setTimeout(() => {
      removeNotification(id);
      setRemovingIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }, 300); // Match animation duration
  }, [removeNotification]);

  // Auto-remove with animation - each notification has its own independent 3-second timer
  useEffect(() => {
    // Set up timers for new notifications only
    notifications.forEach((notification) => {
      // Only set timer if notification is not already being removed and doesn't have a timer
      if (!removingIds.has(notification.id) && !timersRef.current.has(notification.id)) {
        // Record when this notification was first seen (for accurate timing)
        if (!notificationTimesRef.current.has(notification.id)) {
          notificationTimesRef.current.set(notification.id, Date.now());
        }
        
        // Set timer for this specific notification (3 seconds from creation)
        const timer = setTimeout(() => {
          handleRemove(notification.id);
          timersRef.current.delete(notification.id);
          notificationTimesRef.current.delete(notification.id);
        }, 3000);
        
        timersRef.current.set(notification.id, timer);
      }
    });
    
    // Clean up timers for notifications that no longer exist or are being removed
    const currentIds = new Set(notifications.map(n => n.id));
    timersRef.current.forEach((timer, id) => {
      if (!currentIds.has(id) || removingIds.has(id)) {
        clearTimeout(timer);
        timersRef.current.delete(id);
        notificationTimesRef.current.delete(id);
      }
    });
    
    // Cleanup on unmount
    return () => {
      // Don't clear timers here - let them run independently
      // Only clear timers for removed notifications above
    };
  }, [notifications, removingIds, handleRemove]);

  // Reverse notifications so newest appear first (FIFO - first in first out means newest at top)
  const reversedNotifications = [...notifications].reverse();

  return (
    <div className="fixed right-4 top-20 z-50 flex flex-col gap-3 max-w-sm">
      {reversedNotifications.map((notification) => {
        const isRemoving = removingIds.has(notification.id);
        return (
          <div
            key={notification.id}
            className={`bg-white rounded-lg shadow-2xl border ${getBorderColor(notification.type)} p-4 flex items-start gap-3 min-w-[320px] max-w-sm transition-all duration-300 ease-in-out ${
              isRemoving ? 'animate-slideOutRight' : 'animate-slideInRight'
            }`}
            style={{
              transition: 'transform 0.3s ease-in-out, opacity 0.3s ease-in-out, margin 0.3s ease-in-out',
            }}
          >
            {/* Product Image */}
            {notification.productImage && (
              <img
                src={notification.productImage}
                alt={notification.productName || 'Product'}
                className="w-12 h-12 object-cover rounded-lg flex-shrink-0"
              />
            )}
            
            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                {getIcon(notification.type)}
                {notification.productName && (
                  <ShoppingCart className="text-primary-600 flex-shrink-0" size={16} />
                )}
                {notification.productName && (
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    {notification.productName}
                  </p>
                )}
              </div>
              <p className={`text-xs ${notification.productName ? 'text-gray-600' : 'text-gray-900 font-medium'}`}>
                {notification.message}
              </p>
            </div>
            
            {/* Close Button */}
            <button
              onClick={() => handleRemove(notification.id)}
              className="text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0"
              aria-label="Close notification"
            >
              <X size={18} />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default Notification;

