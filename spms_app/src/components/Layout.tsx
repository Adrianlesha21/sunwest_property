import React from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { 
  LayoutDashboard, 
  Building2, 
  Receipt, 
  Users, 
  AlertTriangle, 
  BarChart3, 
  LogOut 
} from 'lucide-react';

export const Layout: React.FC = () => {
  const { currentUser, logout, currency, toggleCurrency } = useAppContext();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Units', path: '/units', icon: Building2 },
    { name: 'Rent & Bills', path: '/rent', icon: Receipt },
    { name: 'Tenants', path: '/tenants', icon: Users },
    { name: 'Dues', path: '/dues', icon: AlertTriangle },
    { name: 'Revenue', path: '/revenue', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen-dvh bg-background text-on-background flex flex-col">
      {/* Header Banner — Compact on mobile, spacious on desktop */}
      <header className="fixed top-0 left-0 w-full h-14 md:h-16 bg-surface-container-lowest border-b border-outline-variant flex justify-between items-center px-3 sm:px-4 md:px-margin-desktop z-40">
        <div className="flex items-center gap-2 cursor-pointer active:scale-95 transition-transform duration-150" onClick={() => navigate('/dashboard')}>
          <div className="bg-primary text-on-primary p-1.5 rounded flex items-center justify-center">
            <Building2 className="w-4 h-4 md:w-5 md:h-5" />
          </div>
          <span className="font-headline-md text-headline-md font-bold text-primary text-[18px] md:text-[24px]">SPMS</span>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <button
            data-testid="currency-toggle"
            onClick={toggleCurrency}
            className="bg-primary text-on-primary px-2.5 sm:px-3 py-1.5 rounded-full font-semibold hover:bg-primary-container active:scale-95 transition-all text-[11px] sm:text-xs"
          >
            {currency === 'USD' ? 'USD ($)' : 'TZS (Sh)'}
          </button>
          <span className="hidden sm:inline-block text-body-md text-on-surface-variant font-medium">
            Welcome, <strong className="text-primary">{currentUser?.username || 'Landlord'}</strong>
          </span>
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-primary-container border-2 border-outline-variant overflow-hidden flex items-center justify-center text-on-primary-container font-semibold text-xs sm:text-sm">
            {currentUser?.username?.substring(0, 2).toUpperCase() || 'LL'}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex flex-1 pt-14 md:pt-16 min-h-screen-dvh">
        {/* Sidebar Navigation (Desktop only — hidden on mobile, ZipTravel pattern) */}
        <aside className="hidden md:flex flex-col fixed left-0 top-16 w-[260px] h-[calc(100vh-64px)] bg-surface border-r border-outline-variant p-4 justify-between z-30">
          <nav className="space-y-1">
            {navItems.map((item) => {
               const isActive = location.pathname === item.path;
               const Icon = item.icon;
               const testIdMap: Record<string, string> = {
                 '/dashboard': 'nav-link-dashboard',
                 '/units': 'nav-link-units',
                 '/rent': 'nav-link-rent',
                 '/tenants': 'nav-link-tenants',
                 '/dues': 'nav-link-dues',
                 '/revenue': 'nav-link-revenue',
               };
               return (
                 <Link
                   key={item.name}
                   to={item.path}
                   data-testid={testIdMap[item.path]}
                   className={`flex items-center gap-3 px-4 py-3 rounded text-body-md transition-colors ${
                     isActive
                       ? 'bg-primary text-on-primary font-semibold shadow-sm'
                       : 'text-on-surface-variant hover:bg-surface-container-low hover:text-primary'
                   }`}
                 >
                   <Icon className={`w-5 h-5 ${isActive ? 'text-on-primary' : 'text-outline'}`} />
                   <span>{item.name}</span>
                 </Link>
               );
            })}
          </nav>

          <button
            data-testid="logout-button"
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 text-body-md font-semibold text-error hover:bg-error-container/10 rounded transition-colors border border-transparent hover:border-error/20"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </aside>

        {/* Content Panel — Full-width on mobile, offset on desktop */}
        <main className="flex-1 md:pl-[260px] pb-20 md:pb-8 min-h-screen bg-background">
          <div className="p-3 sm:p-4 md:p-8 max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Bottom Navigation (Mobile only — ZipTravel native-app-style tab bar) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-surface-container-lowest/85 backdrop-blur-xl border-t border-outline-variant flex items-center justify-around pt-1.5 pb-safe z-50 shadow-[0_-2px_10px_rgba(0,0,0,0.06)]" style={{ paddingBottom: `max(env(safe-area-inset-bottom, 6px), 6px)` }}>
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          const testIdMap: Record<string, string> = {
            '/dashboard': 'nav-link-dashboard',
            '/units': 'nav-link-units',
            '/rent': 'nav-link-rent',
            '/tenants': 'nav-link-tenants',
            '/dues': 'nav-link-dues',
            '/revenue': 'nav-link-revenue',
          };
          return (
            <Link
              key={item.name}
              to={item.path}
              data-testid={`${testIdMap[item.path]}-mobile`}
              className={`flex flex-col items-center gap-0.5 py-1 px-2 min-w-[44px] min-h-[44px] justify-center rounded-lg transition-all duration-200 active:scale-90 ${
                isActive 
                  ? 'text-primary' 
                  : 'text-outline active:text-primary/70'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : ''}`} />
              <span className={`text-[10px] leading-none ${isActive ? 'font-bold' : 'font-medium'}`}>
                {item.name.replace(' & Bills', '')}
              </span>
              {/* Active indicator dot */}
              {isActive && <span className="w-1 h-1 rounded-full bg-primary mt-0.5" />}
            </Link>
          );
        })}
        <button
          data-testid="logout-button-mobile"
          onClick={handleLogout}
          className="flex flex-col items-center gap-0.5 py-1 px-2 min-w-[44px] min-h-[44px] justify-center rounded-lg text-error active:scale-90 transition-transform duration-200"
        >
          <LogOut className="w-5 h-5" />
          <span className="text-[10px] font-medium leading-none">Logout</span>
        </button>
      </nav>
    </div>
  );
};
