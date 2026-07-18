import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Building2, Lock, User } from 'lucide-react';

export const Login: React.FC = () => {
  const { login, currentUser } = useAppContext();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    if (currentUser) {
      navigate('/dashboard');
    }
  }, [currentUser, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!username || !password) {
      setError('All fields are required');
      return;
    }
    
    setLoading(true);
    try {
      const success = await login(username, password);
      if (success) {
        navigate('/dashboard');
      } else {
        setError('Invalid credentials. (Use admin / admin123)');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div data-testid="login-page" className="min-h-screen bg-background flex flex-col justify-center items-center px-4 py-12">
      <div className="flex items-center gap-2 mb-8">
        <div className="bg-primary text-on-primary p-2 rounded flex items-center justify-center shadow-md">
          <Building2 className="w-6 h-6" />
        </div>
        <span className="font-headline-lg text-headline-lg font-bold text-primary">SPMS</span>
      </div>

      <div className="w-full max-w-md bg-surface-container-lowest border border-outline-variant rounded p-8 shadow-sm">
        <div className="text-center mb-6">
          <h2 className="font-headline-md text-headline-md text-primary font-bold">Welcome Back</h2>
          <p className="text-on-surface-variant font-body-md mt-2">Sign in to manage your property portfolio</p>
        </div>

        {error && (
          <div data-testid="auth-error" className="mb-4 p-3 bg-error-container/20 border border-error/20 text-error rounded text-body-md">
            {error}
          </div>
        )}

        <form data-testid="login-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-label-md font-label-md uppercase tracking-wider text-on-surface-variant mb-2">
              Username or Phone Number
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-outline">
                <User className="w-5 h-5" />
              </span>
              <input
                data-testid="username-input"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-outline-variant rounded focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-body-md text-on-surface"
                placeholder="Enter username or phone number"
              />
            </div>
          </div>

          <div>
            <label className="block text-label-md font-label-md uppercase tracking-wider text-on-surface-variant mb-2">
              Password
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-outline">
                <Lock className="w-5 h-5" />
              </span>
              <input
                data-testid="password-input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-outline-variant rounded focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-body-md text-on-surface"
                placeholder="Enter admin123"
              />
            </div>
          </div>

          <button
            data-testid="login-submit"
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3 bg-primary hover:bg-primary-container text-on-primary rounded-full font-semibold transition-colors shadow-sm active:scale-95 duration-150 disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="text-center mt-6">
          <p className="text-body-md text-on-surface-variant">
            Don't have an account?{' '}
            <Link data-testid="goto-signup" to="/signup" className="text-secondary font-semibold hover:underline">
              Create an Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
