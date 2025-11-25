import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Heart, Shield, Truck, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState, useRef, useCallback } from 'react';
import { fetchProducts } from '../api/products';
import { fetchHamsters } from '../api/hamsters';
import { fetchAllActivePromotions, Promotion } from '../api/promotions';
import { useAuthStore } from '../store/authStore';
import { Product } from '../types';
import { formatCurrency } from '../utils/currency';

const Home = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isCustomer } = useAuthStore();
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [activePromotions, setActivePromotions] = useState<Promotion[]>([]);
  const [currentPromotionIndex, setCurrentPromotionIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(true);
  const [autoScrollEnabled, setAutoScrollEnabled] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const idleTimerRef = useRef<NodeJS.Timeout | null>(null);
  const autoScrollIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const resetTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const IDLE_TIME_MS = 5000; // 5 seconds of inactivity before auto-scroll starts
  const AUTO_SCROLL_INTERVAL_MS = 5000; // Auto-scroll every 5 seconds when enabled
  const TRANSITION_DURATION_MS = 500; // Match CSS transition duration

  useEffect(() => {
    const loadData = async () => {
      try {
        const [hamsters, products, promotions] = await Promise.all([
          fetchHamsters(),
          fetchProducts(),
          fetchAllActivePromotions().catch(() => [])
        ]);
        
        // Combine all hamsters and products
        const combined = [...hamsters, ...products];
        
        // Calculate max items for 2 rows based on screen size
        // Mobile: 2 cols = 4 items, Tablet: 3 cols = 6 items, Desktop: 6 cols = 12 items
        // Use 12 as maximum for 2 rows on desktop (6 columns x 2 rows)
        const MAX_ITEMS_2_ROWS = 12;
        const totalCount = combined.length;
        const finalDisplayCount = Math.min(totalCount, MAX_ITEMS_2_ROWS);
        
        // Shuffle array randomly for different products each time
        const shuffled = [...combined].sort(() => Math.random() - 0.5);
        
        // Take random items
        let featured: Product[] = shuffled.slice(0, finalDisplayCount);
        
        setFeaturedProducts(featured);
        setActivePromotions(promotions);
        // Start at index 1 (first real slide, since index 0 is clone of last)
        setCurrentPromotionIndex(promotions.length > 1 ? 1 : 0);
      } catch (error) {
        console.error('Failed to load data:', error);
      }
    };
    loadData();
  }, []);

  // Reset idle timer and disable auto-scroll on user interaction
  const handleUserInteraction = useCallback(() => {
    setAutoScrollEnabled(false);
    
    // Clear existing idle timer
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
    }
    
    // Set new idle timer - after IDLE_TIME_MS, enable auto-scroll
    idleTimerRef.current = setTimeout(() => {
      setAutoScrollEnabled(true);
    }, IDLE_TIME_MS);
  }, []);

  const goToNext = useCallback((isUserAction: boolean = true) => {
    if (activePromotions.length <= 1 || isResetting) return;
    
    // Only reset idle timer if it's a user action, not automatic scrolling
    if (isUserAction) {
      handleUserInteraction();
    }
    
    setIsTransitioning(true);
    setCurrentPromotionIndex((prev) => {
      // Structure: [clone-last] [real-0] [real-1] ... [real-N] [clone-first]
      const nextIndex = prev + 1;
      
      // If we're at the last real slide (index = activePromotions.length), move to cloned first slide
      if (prev === activePromotions.length) {
        // After transition, reset to real first slide (index 1)
        setIsResetting(true);
        resetTimeoutRef.current = setTimeout(() => {
          // Disable transition before reset
          setIsTransitioning(false);
          // Use requestAnimationFrame for instant, invisible reset
          requestAnimationFrame(() => {
            setCurrentPromotionIndex(1);
            // Re-enable transitions after reset is complete
            requestAnimationFrame(() => {
              setIsTransitioning(true);
              setIsResetting(false);
            });
          });
        }, TRANSITION_DURATION_MS);
        return activePromotions.length + 1; // Show cloned first slide
      }
      return nextIndex;
    });
  }, [activePromotions.length, isResetting, handleUserInteraction]);

  const goToPrevious = useCallback(() => {
    if (activePromotions.length <= 1 || isResetting) return;
    
    handleUserInteraction(); // Reset idle timer on user interaction
    
    setIsTransitioning(true);
    setCurrentPromotionIndex((prev) => {
      // Structure: [clone-last] [real-0] [real-1] ... [real-N] [clone-first]
      // Index 0 = clone of last, Index 1 = first real, Index N+1 = last real, Index N+2 = clone of first
      
      if (prev === 1) {
        // If at first real slide (index 1), go to cloned last slide (index 0)
        // Then immediately reset to real last slide without transition
        setIsResetting(true);
        resetTimeoutRef.current = setTimeout(() => {
          // Disable transition before reset
          setIsTransitioning(false);
          // Use requestAnimationFrame for instant, invisible reset
          requestAnimationFrame(() => {
            setCurrentPromotionIndex(activePromotions.length);
            // Re-enable transitions after reset is complete
            requestAnimationFrame(() => {
              setIsTransitioning(true);
              setIsResetting(false);
            });
          });
        }, TRANSITION_DURATION_MS);
        return 0; // Show cloned last slide
      }
      return prev - 1;
    });
  }, [activePromotions.length, isResetting, handleUserInteraction]);

  // Initialize idle timer when promotions are loaded
  useEffect(() => {
    if (activePromotions.length > 1) {
      // Start idle timer on mount
      handleUserInteraction();
    }
    
    return () => {
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current);
      }
      if (resetTimeoutRef.current) {
        clearTimeout(resetTimeoutRef.current);
      }
    };
  }, [activePromotions.length, handleUserInteraction]);

  // Auto-advance carousel when enabled and user is idle
  useEffect(() => {
    if (activePromotions.length > 1 && autoScrollEnabled) {
      autoScrollIntervalRef.current = setInterval(() => {
        goToNext(false); // false = automatic scroll, don't reset idle timer
      }, AUTO_SCROLL_INTERVAL_MS);
      
      return () => {
        if (autoScrollIntervalRef.current) {
          clearInterval(autoScrollIntervalRef.current);
        }
      };
    } else {
      // Clear interval if auto-scroll is disabled
      if (autoScrollIntervalRef.current) {
        clearInterval(autoScrollIntervalRef.current);
        autoScrollIntervalRef.current = null;
      }
    }
  }, [activePromotions.length, autoScrollEnabled, goToNext]);

  const goToSlide = (index: number) => {
    if (isResetting) return; // Prevent clicks during reset
    
    handleUserInteraction(); // Reset idle timer on user interaction
    
    setIsTransitioning(true);
    // Map real index (0-based) to carousel index (1-based, since index 0 is clone)
    setCurrentPromotionIndex(index + 1);
  };

  const handleHeroClick = () => {
    if (isAuthenticated && isCustomer()) {
      navigate('/customer');
    }
  };

  return (
    <div>
      {/* Hero Section with Carousel */}
      <section 
        className={`text-white py-20 relative overflow-hidden min-h-[600px] flex items-center ${
          isAuthenticated && isCustomer() ? 'cursor-pointer hover:opacity-95 transition-opacity duration-300' : ''
        }`}
        onClick={handleHeroClick}
      >
        {activePromotions.length > 0 ? (
          <>
            {/* Background Images Carousel */}
            <div 
              className="absolute inset-0 overflow-hidden"
              onMouseEnter={handleUserInteraction}
              onTouchStart={handleUserInteraction}
            >
              <div 
                className={`flex h-full ${isTransitioning ? 'transition-transform duration-500 ease-in-out' : ''}`}
                style={{ transform: `translateX(-${currentPromotionIndex * 100}%)` }}
              >
                {/* Clone last slide background */}
                {activePromotions.length > 1 && activePromotions.map((promotion, index) => {
                  if (index === activePromotions.length - 1) {
                    return (
                      <div
                        key={`bg-clone-last-${promotion.id}`}
                        className="min-w-full h-full flex-shrink-0 relative"
                        style={{
                          backgroundImage: promotion.image ? `url(${promotion.image})` : 'linear-gradient(to right, var(--tw-gradient-stops))',
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                          backgroundRepeat: 'no-repeat'
                        }}
                      >
                        {!promotion.image && (
                          <div className="absolute inset-0 bg-gradient-to-r from-primary-500 to-primary-700"></div>
                        )}
                        <div className="absolute inset-0 bg-black/40"></div>
                      </div>
                    );
                  }
                  return null;
                })}
                
                {/* Original slide backgrounds */}
                {activePromotions.map((promotion) => (
                  <div
                    key={`bg-${promotion.id}`}
                    className="min-w-full h-full flex-shrink-0 relative"
                    style={{
                      backgroundImage: promotion.image ? `url(${promotion.image})` : 'linear-gradient(to right, var(--tw-gradient-stops))',
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      backgroundRepeat: 'no-repeat'
                    }}
                  >
                    {!promotion.image && (
                      <div className="absolute inset-0 bg-gradient-to-r from-primary-500 to-primary-700"></div>
                    )}
                    <div className="absolute inset-0 bg-black/40"></div>
                  </div>
                ))}
                
                {/* Clone first slide background */}
                {activePromotions.length > 1 && activePromotions.map((promotion, index) => {
                  if (index === 0) {
                    return (
                      <div
                        key={`bg-clone-first-${promotion.id}`}
                        className="min-w-full h-full flex-shrink-0 relative"
                        style={{
                          backgroundImage: promotion.image ? `url(${promotion.image})` : 'linear-gradient(to right, var(--tw-gradient-stops))',
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                          backgroundRepeat: 'no-repeat'
                        }}
                      >
                        {!promotion.image && (
                          <div className="absolute inset-0 bg-gradient-to-r from-primary-500 to-primary-700"></div>
                        )}
                        <div className="absolute inset-0 bg-black/40"></div>
                      </div>
                    );
                  }
                  return null;
                })}
              </div>
            </div>

            {/* Floating Hamster Emojis (only when no image) */}
            {(() => {
              // Get the current promotion based on carousel index
              let currentPromo: Promotion | undefined;
              if (activePromotions.length > 0) {
                if (currentPromotionIndex === 0) {
                  // Clone of last slide
                  currentPromo = activePromotions[activePromotions.length - 1];
                } else if (currentPromotionIndex > 0 && currentPromotionIndex <= activePromotions.length) {
                  // Real slides (index 1 to length)
                  currentPromo = activePromotions[currentPromotionIndex - 1];
                } else if (currentPromotionIndex === activePromotions.length + 1) {
                  // Clone of first slide
                  currentPromo = activePromotions[0];
                }
              }
              return currentPromo && !currentPromo.image ? (
                <div className="absolute inset-0 opacity-10 z-0">
                  <div className="absolute top-10 left-10 text-7xl float" style={{ animationDelay: '1s' }}>🐹</div>
                  <div className="absolute bottom-20 left-1/4 text-8xl float" style={{ animationDelay: '2s' }}>🐹</div>
                </div>
              ) : null;
            })()}

            <div className="container mx-auto px-4 relative z-10 w-full">
              <div className="max-w-4xl mx-auto">
                {/* Carousel Container */}
                <div className="relative">
                  {/* Navigation Arrows */}
                  {activePromotions.length > 1 && (
                    <>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          goToPrevious();
                        }}
                        className="absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-white/20 hover:bg-white/30 text-white p-3 rounded-full transition-all duration-300 hover:scale-110 backdrop-blur-sm"
                        aria-label="Previous promotion"
                      >
                        <ChevronLeft size={24} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          goToNext();
                        }}
                        className="absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-white/20 hover:bg-white/30 text-white p-3 rounded-full transition-all duration-300 hover:scale-110 backdrop-blur-sm"
                        aria-label="Next promotion"
                      >
                        <ChevronRight size={24} />
                      </button>
                    </>
                  )}

                  {/* Carousel Content Slides */}
                  <div 
                    className="relative overflow-hidden"
                    onMouseEnter={handleUserInteraction}
                    onTouchStart={handleUserInteraction}
                  >
                    <div 
                      className={`flex ${isTransitioning ? 'transition-transform duration-500 ease-in-out' : ''}`}
                      style={{ transform: `translateX(-${currentPromotionIndex * 100}%)` }}
                    >
                    {/* Clone last slide content at the beginning for infinite scroll */}
                    {activePromotions.length > 1 && activePromotions.map((promotion, index) => {
                      if (index === activePromotions.length - 1) {
                        return (
                          <div
                            key={`clone-last-${promotion.id}`}
                            className="min-w-full flex-shrink-0 text-center px-4 py-8"
                          >
                            <h1 className="text-5xl md:text-6xl font-bold mb-6 slide-up drop-shadow-lg">
                              {promotion.title}
                            </h1>
                            <p className="text-xl md:text-2xl mb-8 text-white drop-shadow-lg fade-in" style={{ animationDelay: '0.2s' }}>
                              {promotion.description}
                            </p>
                            {isAuthenticated && isCustomer() && (
                              <p className="text-sm text-white/90 mb-4 fade-in drop-shadow" style={{ animationDelay: '0.3s' }}>
                                Click anywhere on this section to view your dashboard
                              </p>
                            )}
                            {promotion.buttonText && promotion.buttonLink && (
                              <div className="flex flex-col sm:flex-row gap-4 justify-center fade-in" style={{ animationDelay: '0.4s' }}>
                                <Link 
                                  to={promotion.buttonLink} 
                                  className="btn-primary bg-white text-primary-600 hover:bg-gray-100 text-lg px-8 py-3 transform hover:scale-105 transition-all duration-300 shadow-lg"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {promotion.buttonText}
                                </Link>
                              </div>
                            )}
                          </div>
                        );
                      }
                      return null;
                    })}
                    
                    {/* Original slides content (starting at index 1, since index 0 is clone) */}
                    {activePromotions.map((promotion, index) => (
                      <div
                        key={promotion.id}
                        className="min-w-full flex-shrink-0 text-center px-4 py-8"
                      >
                        <h1 className="text-5xl md:text-6xl font-bold mb-6 slide-up drop-shadow-lg">
                          {promotion.title}
                        </h1>
                        <p className="text-xl md:text-2xl mb-8 text-white drop-shadow-lg fade-in" style={{ animationDelay: '0.2s' }}>
                          {promotion.description}
                        </p>
                        {isAuthenticated && isCustomer() && (
                          <p className="text-sm text-white/90 mb-4 fade-in drop-shadow" style={{ animationDelay: '0.3s' }}>
                            Click anywhere on this section to view your dashboard
                          </p>
                        )}
                        {promotion.buttonText && promotion.buttonLink && (
                          <div className="flex flex-col sm:flex-row gap-4 justify-center fade-in" style={{ animationDelay: '0.4s' }}>
                            <Link 
                              to={promotion.buttonLink} 
                              className="btn-primary bg-white text-primary-600 hover:bg-gray-100 text-lg px-8 py-3 transform hover:scale-105 transition-all duration-300 shadow-lg"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {promotion.buttonText}
                            </Link>
                          </div>
                        )}
                      </div>
                    ))}
                    
                    {/* Clone first slide content at the end for infinite scroll */}
                    {activePromotions.length > 1 && activePromotions.map((promotion, index) => {
                      if (index === 0) {
                        return (
                          <div
                            key={`clone-first-${promotion.id}`}
                            className="min-w-full flex-shrink-0 text-center px-4 py-8"
                          >
                            <h1 className="text-5xl md:text-6xl font-bold mb-6 slide-up drop-shadow-lg">
                              {promotion.title}
                            </h1>
                            <p className="text-xl md:text-2xl mb-8 text-white drop-shadow-lg fade-in" style={{ animationDelay: '0.2s' }}>
                              {promotion.description}
                            </p>
                            {isAuthenticated && isCustomer() && (
                              <p className="text-sm text-white/90 mb-4 fade-in drop-shadow" style={{ animationDelay: '0.3s' }}>
                                Click anywhere on this section to view your dashboard
                              </p>
                            )}
                            {promotion.buttonText && promotion.buttonLink && (
                              <div className="flex flex-col sm:flex-row gap-4 justify-center fade-in" style={{ animationDelay: '0.4s' }}>
                                <Link 
                                  to={promotion.buttonLink} 
                                  className="btn-primary bg-white text-primary-600 hover:bg-gray-100 text-lg px-8 py-3 transform hover:scale-105 transition-all duration-300 shadow-lg"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {promotion.buttonText}
                                </Link>
                              </div>
                            )}
                          </div>
                        );
                      }
                      return null;
                    })}
                  </div>
                </div>

                {/* Carousel Indicators */}
                {activePromotions.length > 1 && (
                  <div className="flex justify-center mt-6 space-x-2" onClick={(e) => e.stopPropagation()}>
                    {activePromotions.map((_, index) => {
                      // Map carousel index to real index for indicator highlighting
                      const isActive = (currentPromotionIndex === index + 1) || 
                                      (currentPromotionIndex === 0 && index === activePromotions.length - 1) ||
                                      (currentPromotionIndex === activePromotions.length + 1 && index === 0);
                      return (
                        <button
                          key={index}
                          onClick={() => goToSlide(index)}
                          className={`h-2 rounded-full transition-all duration-300 ${
                            isActive
                              ? 'bg-white w-8'
                              : 'bg-white/50 w-2 hover:bg-white/75'
                          }`}
                          aria-label={`Go to slide ${index + 1}`}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
            </div>
          </>
        ) : (
          <>
            <div className="absolute inset-0 bg-gradient-to-r from-primary-500 to-primary-700"></div>
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-10 left-10 text-7xl float" style={{ animationDelay: '1s' }}>🐹</div>
              <div className="absolute bottom-20 left-1/4 text-8xl float" style={{ animationDelay: '2s' }}>🐹</div>
            </div>
            <div className="container mx-auto px-4 relative z-10">
              <div className="max-w-3xl mx-auto text-center">
                <h1 className="text-5xl md:text-6xl font-bold mb-6 slide-up">
                  Welcome to SweetPawz
                </h1>
                <p className="text-xl md:text-2xl mb-8 text-white fade-in" style={{ animationDelay: '0.2s' }}>
                  Your trusted source for premium hamsters and quality products
                </p>
                {isAuthenticated && isCustomer() && (
                  <p className="text-sm text-white/90 mb-4 fade-in" style={{ animationDelay: '0.3s' }}>
                    Click anywhere on this section to view your dashboard
                  </p>
                )}
                <div className="flex flex-col sm:flex-row gap-4 justify-center fade-in" style={{ animationDelay: '0.4s' }}>
                  <Link 
                    to="/shop" 
                    className="btn-primary bg-white text-primary-600 hover:bg-gray-100 text-lg px-8 py-3 transform hover:scale-105 transition-all duration-300 shadow-lg"
                    onClick={(e) => e.stopPropagation()}
                  >
                    Browse Shop
                  </Link>
                  <Link 
                    to="/appointments" 
                    className="btn-secondary bg-transparent border-2 border-white text-white hover:bg-white hover:text-primary-600 text-lg px-8 py-3 transform hover:scale-105 transition-all duration-300 shadow-lg"
                    onClick={(e) => e.stopPropagation()}
                  >
                    Book Appointment
                  </Link>
                </div>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center slide-in-left hover:scale-105 transition-transform duration-300">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 relative group cursor-pointer hover:bg-primary-200 transition-colors duration-300">
                <Heart className="text-primary-600 group-hover:scale-125 transition-transform duration-300" size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2">Bred with Love</h3>
              <p className="text-gray-600">
                All our hamsters are raised in a loving, caring environment with the highest standards of health and wellbeing.
              </p>
            </div>
            <div className="text-center slide-up hover:scale-105 transition-transform duration-300" style={{ animationDelay: '0.2s' }}>
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 relative group cursor-pointer hover:bg-primary-200 transition-colors duration-300">
                <Shield className="text-primary-600 group-hover:scale-125 transition-transform duration-300" size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2">Health Guaranteed</h3>
              <p className="text-gray-600">
                Every hamster comes with a health guarantee and care instructions to ensure a happy, healthy pet.
              </p>
            </div>
            <div className="text-center slide-in-right hover:scale-105 transition-transform duration-300" style={{ animationDelay: '0.4s' }}>
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 relative group cursor-pointer hover:bg-primary-200 transition-colors duration-300">
                <Truck className="text-primary-600 group-hover:scale-125 transition-transform duration-300" size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2">Fast Delivery</h3>
              <p className="text-gray-600">
                Quick and safe delivery of your new furry friend and all the supplies you need to get started.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products - Interactive & Dynamic Grid */}
      <section className="py-16 bg-gradient-to-b from-gray-50 to-white relative overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-12 fade-in">
            <div>
              <h2 className="text-4xl font-bold text-gray-900 mb-2">Featured Products</h2>
              <p className="text-gray-600">Discover our handpicked favorites</p>
            </div>
            <Link
              to="/shop"
              className="flex items-center space-x-2 text-primary-600 hover:text-primary-700 font-semibold group transition-all duration-300 hover:scale-105 px-4 py-2 rounded-lg hover:bg-primary-50"
            >
              <span>View All</span>
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform duration-300" />
            </Link>
          </div>
          
          {/* Interactive Product Cards Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 md:gap-6">
            {featuredProducts.map((product, index) => {
              // Random rotation for lively effect (between -5 and 5 degrees)
              const randomRotation = (index * 7.3) % 11 - 5;
              // Staggered animation delays
              const delay = index * 0.1;
              // Random scale variation for more dynamic look
              const scaleVariation = 1 + (index % 3) * 0.05;
              
              // Different animation types for variety
              const animationType = index % 4;
              let animationClass = '';
              let animationDuration = '';
              
              switch (animationType) {
                case 0:
                  animationClass = 'gentleFloat';
                  animationDuration = '4s';
                  break;
                case 1:
                  animationClass = 'gentleRotate';
                  animationDuration = '5s';
                  break;
                case 2:
                  animationClass = 'breathe';
                  animationDuration = '3s';
                  break;
                case 3:
                  animationClass = 'continuousFloat';
                  animationDuration = '6s';
                  break;
              }
              
              return (
                <Link
                  key={product.id}
                  to={`/product/${product.id}`}
                  className="group relative fade-in transform transition-all duration-500 hover:scale-110 hover:z-20"
                  style={{
                    animation: `fadeInUp 0.6s ease-out ${delay}s both, ${animationClass} ${animationDuration} ease-in-out infinite`,
                    animationDelay: `${delay}s, ${index * 0.2}s`,
                    transform: `rotate(${randomRotation}deg) scale(${scaleVariation})`,
                  }}
                >
                  <div className="relative w-full aspect-square rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 bg-white group-hover:rotate-0">
                    {/* Live Badge for Hamsters */}
                    {product.category === 'hamster' && (
                      <div className="absolute top-3 left-3 bg-primary-500 text-white px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1 shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:bg-primary-600 group-hover:shadow-xl group-hover:animate-pulse z-30 animate-pulse">
                        <span className="group-hover:animate-bounce inline-block animate-bounce" style={{ animationDuration: '1.5s' }}>🐹</span>
                        <span>Live</span>
                      </div>
                    )}
                    
                    {/* Image with parallax effect */}
                    <div className="absolute inset-0 overflow-hidden">
                      <img
                        src={product.image || 'https://placehold.co/400x400/d4c4a8/8a6d4a?text=Product'}
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-125"
                        loading="lazy"
                        style={{
                          animation: `breathe ${3 + (index % 3)}s ease-in-out infinite`,
                          animationDelay: `${index * 0.3}s`
                        }}
                      />
                    </div>
                    
                    {/* Gradient overlay that appears on hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    
                    {/* Product name appears on hover */}
                    <div className="absolute bottom-0 left-0 right-0 p-4 transform translate-y-full group-hover:translate-y-0 transition-transform duration-500">
                      <h3 className="text-white font-semibold text-sm md:text-base drop-shadow-lg">
                        {product.name}
                      </h3>
                      <p className="text-white/90 text-xs mt-1 drop-shadow">
                        {formatCurrency(product.price)}
                      </p>
                    </div>
                    
                    {/* Floating particles effect - now continuous */}
                    <div className="absolute inset-0 opacity-30 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
                      {[...Array(6)].map((_, i) => (
                        <div
                          key={i}
                          className="absolute w-2 h-2 bg-white/30 rounded-full"
                          style={{
                            left: `${20 + i * 15}%`,
                            top: `${10 + (i % 3) * 30}%`,
                            animation: `float ${2 + (i % 3)}s ease-in-out infinite`,
                            animationDelay: `${i * 0.3}s`
                          }}
                        />
                      ))}
                    </div>
                    
                    {/* Shine effect - now continuous */}
                    <div className="absolute inset-0 opacity-20 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none">
                      <div 
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12"
                        style={{
                          animation: `shine ${3 + (index % 2)}s ease-in-out infinite`,
                          animationDelay: `${index * 0.5}s`
                        }}
                      ></div>
                    </div>
                  </div>
                  
                  {/* Glow effect - now continuous */}
                  <div 
                    className="absolute inset-0 rounded-2xl bg-primary-200/20 group-hover:bg-primary-200/30 blur-xl transition-all duration-500 -z-10"
                    style={{
                      animation: `glowPulse ${4 + (index % 3)}s ease-in-out infinite`,
                      animationDelay: `${index * 0.4}s`
                    }}
                  ></div>
                </Link>
              );
            })}
          </div>
          
          {/* Decorative elements */}
          <div className="absolute top-0 left-0 w-64 h-64 bg-primary-100/20 rounded-full blur-3xl -z-10"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-primary-200/20 rounded-full blur-3xl -z-10"></div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary-600 text-white relative overflow-hidden">
        <div className="container mx-auto px-4 text-center relative z-10">
          <h2 className="text-4xl font-bold mb-4">Ready to Bring Home a New Friend?</h2>
          <p className="text-xl mb-8 text-primary-100">
            Browse our selection of adorable hamsters and essential supplies
          </p>
          <Link to="/shop" className="btn-primary bg-white text-primary-600 hover:bg-gray-100 text-lg px-8 py-3 inline-block">
            Start Shopping
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;

