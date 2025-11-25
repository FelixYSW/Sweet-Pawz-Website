import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';
import { login, register } from '../api/auth';
import { fetchCart } from '../api/cart';
import { Lock, User, Mail, UserPlus, Eye, EyeOff } from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login: setAuth } = useAuthStore();
  const { sessionId, setCart } = useCartStore();
  const [isRegistering, setIsRegistering] = useState(false);
  const [formData, setFormData] = useState({ 
    username: '', 
    password: '', 
    name: '', 
    email: '' 
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const from = (location.state as any)?.from?.pathname || '/home';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let response;
      if (isRegistering) {
        response = await register(formData.username, formData.password, formData.name, formData.email, sessionId);
      } else {
        response = await login(formData.username, formData.password, sessionId);
      }

      if (response.success && response.user && response.token) {
        setAuth(response.user, response.token);
        
        // Load user's cart after login/register
        try {
          const cartData = await fetchCart();
          setCart(cartData.items || [], cartData.total || 0);
        } catch (error) {
          console.error('Failed to load cart after login:', error);
        }
        
        // Redirect based on role
        if (response.user.role === 'admin') {
          navigate('/admin', { replace: true });
        } else if (response.user.role === 'customer') {
          navigate('/home', { replace: true });
        } else {
          navigate(from, { replace: true });
        }
      } else {
        setError(response.error || (isRegistering ? 'Registration failed' : 'Invalid username or password'));
      }
    } catch (err) {
      setError(isRegistering ? 'Registration failed. Please try again.' : 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsRegistering(!isRegistering);
    setError('');
    setFormData({ username: '', password: '', name: '', email: '' });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100 py-12 px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <img src="/logo.png" alt="SweetPawz" className="h-32 md:h-40 w-auto rounded-2xl" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            {isRegistering ? 'Create Account' : 'Welcome Back'}
          </h2>
          <p className="text-gray-600">
            {isRegistering ? 'Register to start shopping' : 'Sign in to access your account'}
          </p>
        </div>

        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-primary-50 border border-primary-200 text-primary-800 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            {isRegistering && (
              <>
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Full Name *</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                      className="input-focus w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg"
                      placeholder="Enter your full name"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Email *</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                      className="input-focus w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg"
                      placeholder="Enter your email"
                    />
                  </div>
                </div>
              </>
            )}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Username *</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  required
                  className="input-focus w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg"
                  placeholder="Enter username"
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">Password *</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                  className="input-focus w-full pl-10 pr-12 py-2 border border-gray-300 rounded-lg"
                  placeholder="Enter password"
                />
                <button
                  type="button"
                  onMouseDown={() => setShowPassword(true)}
                  onMouseUp={() => setShowPassword(false)}
                  onMouseLeave={() => setShowPassword(false)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-primary-600 transition-colors p-1"
                  title="Hold to view password"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-3 text-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>{isRegistering ? 'Creating account...' : 'Signing in...'}</span>
                </>
              ) : (
                <>
                  {isRegistering ? <UserPlus size={20} /> : <Lock size={20} />}
                  <span>{isRegistering ? 'Create Account' : 'Sign In'}</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <button
              onClick={toggleMode}
              className="w-full text-center text-primary-600 hover:text-primary-700 font-semibold transition-colors"
            >
              {isRegistering 
                ? 'Already have an account? Sign in' 
                : "Don't have an account? Register here"}
            </button>
          </div>

          {!isRegistering && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <p className="text-sm text-gray-600 text-center mb-4">Demo Accounts:</p>
              <div className="space-y-2 text-sm">
              <div className="bg-primary-50 p-3 rounded-lg">
                <p className="font-semibold text-primary-700">Customer:</p>
                <p className="text-gray-600">Username: <span className="font-mono">customer</span></p>
                <p className="text-gray-600">Password: <span className="font-mono">12345678</span></p>
              </div>
                <div className="bg-primary-50 p-3 rounded-lg">
                  <p className="font-semibold text-primary-700">Admin:</p>
                  <p className="text-gray-600">Username: <span className="font-mono">admin</span></p>
                  <p className="text-gray-600">Password: <span className="font-mono">12345678</span></p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;

