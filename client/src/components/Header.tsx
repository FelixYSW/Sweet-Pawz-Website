import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingCart, Menu, LogIn, LogOut, User } from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import { useState } from 'react';

const Header = () => {
  const itemCount = useCartStore(state => state.getItemCount());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="bg-white shadow-md sticky top-0 z-50 backdrop-blur-sm bg-white/95">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          <Link to="/home" className="flex items-center space-x-2 group">
            <img 
              src="/logo.png" 
              alt="SweetPawz Logo" 
              className="h-16 w-auto rounded-2xl group-hover:scale-105 transition-transform duration-300"
            />
          </Link>

          <nav className="hidden md:flex items-center space-x-8">
            <NavLink 
              to="/home" 
              className={({ isActive }) => 
                `transition-all duration-300 font-medium relative group focus-visible:outline-2 focus-visible:outline-primary-500 focus-visible:outline-offset-2 focus-visible:rounded px-2 py-1 ${
                  isActive 
                    ? 'text-primary-600 font-bold' 
                    : 'text-gray-700 hover:text-primary-600'
                }`
              }
            >
              Home
              <span className={`absolute bottom-0 left-0 h-0.5 bg-primary-600 transition-all duration-300 ${
                location.pathname === '/home' ? 'w-full' : 'w-0 group-hover:w-full'
              }`}></span>
            </NavLink>
            <NavLink 
              to="/shop" 
              className={() => {
                const shopActive = location.pathname.startsWith('/shop') || location.pathname.startsWith('/product');
                const isCheckout = location.pathname === '/checkout';
                return `transition-all duration-300 font-medium relative group focus-visible:outline-2 focus-visible:outline-primary-500 focus-visible:outline-offset-2 focus-visible:rounded px-2 py-1 ${
                  shopActive && !isCheckout
                    ? 'text-primary-600 font-bold' 
                    : 'text-gray-700 hover:text-primary-600'
                }`;
              }}
            >
              Shop
              <span className={`absolute bottom-0 left-0 h-0.5 bg-primary-600 transition-all duration-300 ${
                (location.pathname.startsWith('/shop') || location.pathname.startsWith('/product')) && location.pathname !== '/checkout' ? 'w-full' : 'w-0 group-hover:w-full'
              }`}></span>
            </NavLink>
            <NavLink 
              to="/appointments" 
              className={({ isActive }) => 
                `transition-all duration-300 font-medium relative group focus-visible:outline-2 focus-visible:outline-primary-500 focus-visible:outline-offset-2 focus-visible:rounded px-2 py-1 ${
                  isActive 
                    ? 'text-primary-600 font-bold' 
                    : 'text-gray-700 hover:text-primary-600'
                }`
              }
            >
              Book Appointment
              <span className={`absolute bottom-0 left-0 h-0.5 bg-primary-600 transition-all duration-300 ${
                location.pathname === '/appointments' ? 'w-full' : 'w-0 group-hover:w-full'
              }`}></span>
            </NavLink>
            <NavLink 
              to="/about" 
              className={({ isActive }) => 
                `transition-all duration-300 font-medium relative group focus-visible:outline-2 focus-visible:outline-primary-500 focus-visible:outline-offset-2 focus-visible:rounded px-2 py-1 ${
                  isActive 
                    ? 'text-primary-600 font-bold' 
                    : 'text-gray-700 hover:text-primary-600'
                }`
              }
            >
              About
              <span className={`absolute bottom-0 left-0 h-0.5 bg-primary-600 transition-all duration-300 ${
                location.pathname === '/about' ? 'w-full' : 'w-0 group-hover:w-full'
              }`}></span>
            </NavLink>
            <NavLink 
              to="/contact" 
              className={({ isActive }) => 
                `transition-all duration-300 font-medium relative group focus-visible:outline-2 focus-visible:outline-primary-500 focus-visible:outline-offset-2 focus-visible:rounded px-2 py-1 ${
                  isActive 
                    ? 'text-primary-600 font-bold' 
                    : 'text-gray-700 hover:text-primary-600'
                }`
              }
            >
              Contact
              <span className={`absolute bottom-0 left-0 h-0.5 bg-primary-600 transition-all duration-300 ${
                location.pathname === '/contact' ? 'w-full' : 'w-0 group-hover:w-full'
              }`}></span>
            </NavLink>
          </nav>

          <div className="flex items-center space-x-4">
            {isAuthenticated && (
              <div className="hidden md:flex items-center space-x-2 text-sm">
                <User size={18} className="text-primary-600" />
                <span className="text-gray-700 font-medium">{user?.name}</span>
                <span className="text-xs text-gray-500 bg-primary-100 px-2 py-1 rounded">
                  {user?.role}
                </span>
              </div>
            )}
            {isAuthenticated ? (
              <>
                {user?.role === 'admin' && (
                  <NavLink
                    to="/admin"
                    className={({ isActive }) =>
                      `hidden md:block px-3 py-2 rounded-lg font-medium transition-all duration-300 ${
                        isActive
                          ? 'bg-primary-500 text-white'
                          : 'bg-primary-100 text-primary-700 hover:bg-primary-200'
                      }`
                    }
                  >
                    Admin Dashboard
                  </NavLink>
                )}
                <button
                  onClick={handleLogout}
                  className="hidden md:flex items-center space-x-2 px-3 py-2 text-gray-700 hover:text-primary-600 transition-all duration-300"
                >
                  <LogOut size={20} />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="hidden md:flex items-center space-x-2 px-3 py-2 text-gray-700 hover:text-primary-600 transition-all duration-300"
              >
                <LogIn size={20} />
                <span>Login</span>
              </Link>
            )}
            <NavLink
              to="/cart"
              className={({ isActive }) =>
                `relative p-2 transition-all duration-300 hover:scale-110 group ${
                  isActive
                    ? 'text-primary-600'
                    : 'text-gray-700 hover:text-primary-600'
                }`
              }
            >
              <ShoppingCart 
                size={24} 
                className={`group-hover:rotate-12 transition-transform duration-300 ${
                  location.pathname === '/cart' ? 'text-primary-600' : ''
                }`} 
              />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-bounce shadow-lg">
                  {itemCount}
                </span>
              )}
              {location.pathname === '/cart' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-600"></span>
              )}
            </NavLink>
            <button
              className="md:hidden p-2 text-gray-700 hover:text-primary-600 transition-all duration-300 hover:scale-110"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <Menu size={24} className={mobileMenuOpen ? 'rotate-90' : ''} style={{ transition: 'transform 0.3s' }} />
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="md:hidden py-4 border-t slide-up">
            {isAuthenticated && (
              <div className="mb-4 pb-4 border-b">
                <div className="flex items-center space-x-2 text-sm mb-2">
                  <User size={18} className="text-primary-600" />
                  <span className="text-gray-700 font-medium">{user?.name}</span>
                </div>
                {user?.role === 'admin' && (
                  <Link to="/admin" className="block text-primary-600 font-semibold" onClick={() => setMobileMenuOpen(false)}>
                    Admin Dashboard
                  </Link>
                )}
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center space-x-2 text-gray-700 mt-2"
                >
                  <LogOut size={18} />
                  <span>Logout</span>
                </button>
              </div>
            )}
            {!isAuthenticated && (
              <Link to="/login" className="block mb-4 text-primary-600 font-semibold" onClick={() => setMobileMenuOpen(false)}>
                Login
              </Link>
            )}
            <div className="flex flex-col space-y-4">
              <NavLink 
                to="/home" 
                className={({ isActive }) => 
                  `transition-all duration-300 hover:translate-x-2 focus-visible:outline-2 focus-visible:outline-primary-500 focus-visible:outline-offset-2 focus-visible:rounded px-2 py-1 ${
                    isActive 
                      ? 'text-primary-600 font-bold bg-primary-50' 
                      : 'text-gray-700 hover:text-primary-600'
                  }`
                }
                onClick={() => setMobileMenuOpen(false)}
              >
                Home
              </NavLink>
              <NavLink 
                to="/shop" 
                className={() => {
                  const shopActive = (location.pathname.startsWith('/shop') || location.pathname.startsWith('/product')) && location.pathname !== '/checkout';
                  return `transition-all duration-300 hover:translate-x-2 focus-visible:outline-2 focus-visible:outline-primary-500 focus-visible:outline-offset-2 focus-visible:rounded px-2 py-1 ${
                    shopActive 
                      ? 'text-primary-600 font-bold bg-primary-50' 
                      : 'text-gray-700 hover:text-primary-600'
                  }`;
                }}
                onClick={() => setMobileMenuOpen(false)}
              >
                Shop
              </NavLink>
              <Link
                to="/cart"
                className={`transition-all duration-300 hover:translate-x-2 focus-visible:outline-2 focus-visible:outline-primary-500 focus-visible:outline-offset-2 focus-visible:rounded px-2 py-1 flex items-center gap-2 ${
                  location.pathname === '/cart'
                    ? 'text-primary-600 font-bold bg-primary-50' 
                    : 'text-gray-700 hover:text-primary-600'
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <ShoppingCart size={18} />
                <span>Cart {itemCount > 0 && `(${itemCount})`}</span>
              </Link>
              <NavLink 
                to="/appointments" 
                className={({ isActive }) => 
                  `transition-all duration-300 hover:translate-x-2 focus-visible:outline-2 focus-visible:outline-primary-500 focus-visible:outline-offset-2 focus-visible:rounded px-2 py-1 ${
                    isActive 
                      ? 'text-primary-600 font-bold bg-primary-50' 
                      : 'text-gray-700 hover:text-primary-600'
                  }`
                }
                onClick={() => setMobileMenuOpen(false)}
              >
                Book Appointment
              </NavLink>
              <NavLink 
                to="/about" 
                className={({ isActive }) => 
                  `transition-all duration-300 hover:translate-x-2 focus-visible:outline-2 focus-visible:outline-primary-500 focus-visible:outline-offset-2 focus-visible:rounded px-2 py-1 ${
                    isActive 
                      ? 'text-primary-600 font-bold bg-primary-50' 
                      : 'text-gray-700 hover:text-primary-600'
                  }`
                }
                onClick={() => setMobileMenuOpen(false)}
              >
                About
              </NavLink>
              <NavLink 
                to="/contact" 
                className={({ isActive }) => 
                  `transition-all duration-300 hover:translate-x-2 focus-visible:outline-2 focus-visible:outline-primary-500 focus-visible:outline-offset-2 focus-visible:rounded px-2 py-1 ${
                    isActive 
                      ? 'text-primary-600 font-bold bg-primary-50' 
                      : 'text-gray-700 hover:text-primary-600'
                  }`
                }
                onClick={() => setMobileMenuOpen(false)}
              >
                Contact
              </NavLink>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;

