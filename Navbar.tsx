
import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserRole, Notification } from '../types';
import { getSettings, getNotifications, markNotificationRead } from '../utils/storage';
import { SiteSettings } from '../types';
import AsyncImage from './AsyncImage';

const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    // Initial fetch
    setSettings(getSettings());

    // Listen for real-time updates from Admin Panel
    const handleSettingsUpdate = () => {
        setSettings(getSettings());
    };
    window.addEventListener('settingsUpdated', handleSettingsUpdate);

    return () => {
        window.removeEventListener('settingsUpdated', handleSettingsUpdate);
    };
  }, []);

  useEffect(() => {
    if (user) {
        setNotifications(getNotifications(user.id));
        const interval = setInterval(() => {
            setNotifications(getNotifications(user.id));
        }, 5000);
        return () => clearInterval(interval);
    }
  }, [user]);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  const isActive = (path: string) => location.pathname === path ? 'text-brand-600 dark:text-brand-400 font-semibold' : 'text-gray-600 dark:text-gray-300 hover:text-brand-600 dark:hover:text-brand-400';

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/courses?search=${encodeURIComponent(searchTerm.trim())}`);
      setIsMenuOpen(false);
    }
  };

  const handleNotifClick = (id: string) => {
      markNotificationRead(id);
      setNotifications(getNotifications(user!.id));
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <nav className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md shadow-sm border-b border-gray-200 dark:border-gray-700 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          {/* Logo Section */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex-shrink-0 flex items-center gap-2 group">
              {settings?.logoUrl ? (
                <AsyncImage src={settings.logoUrl} alt={settings.siteName} className="h-10 w-auto object-contain transition-transform group-hover:scale-105" />
              ) : (
                <div className="w-9 h-9 bg-gradient-to-br from-brand-500 to-brand-700 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-lg">
                  {settings?.siteName.charAt(0) || 'B'}
                </div>
              )}
              <span className="font-bold text-xl tracking-tight text-gray-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                {settings?.siteName || 'BK Academy'}
              </span>
            </Link>

            {/* Desktop Links */}
            <div className="hidden md:flex md:space-x-8">
              <Link to="/" className={`text-sm font-medium transition-colors ${isActive('/')}`}>Home</Link>
              <Link to="/courses" className={`text-sm font-medium transition-colors ${isActive('/courses')}`}>Courses</Link>
              <Link to="/community" className={`text-sm font-medium transition-colors ${isActive('/community')}`}>Community</Link>
              <Link to="/services" className={`text-sm font-medium transition-colors ${isActive('/services')}`}>Services</Link>
              {isAuthenticated && user?.role === UserRole.STUDENT && (
                <Link to="/dashboard" className={`text-sm font-medium transition-colors ${isActive('/dashboard')}`}>Dashboard</Link>
              )}
              {isAuthenticated && user?.role === UserRole.ADMIN && (
                <Link to="/admin" className={`text-sm font-medium transition-colors ${isActive('/admin')}`}>Admin</Link>
              )}
            </div>
          </div>

          {/* Search Bar & Actions */}
          <div className="hidden md:flex items-center gap-4">
            
            <form onSubmit={handleSearch} className="relative group">
               <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <i className="fas fa-search text-gray-400 group-focus-within:text-brand-500 transition-colors"></i>
               </div>
               <input 
                 type="text"
                 className="block w-full pl-10 pr-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-full leading-5 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-500 focus:outline-none focus:bg-white dark:focus:bg-gray-900 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 sm:text-sm transition-all duration-200 w-48 focus:w-64"
                 placeholder="Search courses..."
                 value={searchTerm}
                 onChange={(e) => setSearchTerm(e.target.value)}
               />
            </form>

            <div className="h-6 w-px bg-gray-300 dark:bg-gray-700"></div>

            <button 
               onClick={() => document.documentElement.classList.toggle('dark')}
               className="p-2 rounded-full text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-gray-400 transition-colors"
            >
              <i className="fas fa-moon"></i>
            </button>
            
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                 {/* Notification Bell */}
                 <div className="relative">
                    <button 
                        onClick={() => setIsNotifOpen(!isNotifOpen)}
                        className="p-2 text-gray-500 hover:text-brand-600 dark:text-gray-300 relative"
                    >
                        <i className="fas fa-bell text-lg"></i>
                        {unreadCount > 0 && (
                            <span className="absolute top-0 right-0 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold leading-none text-red-100 transform translate-x-1/4 -translate-y-1/4 bg-red-600 rounded-full">
                                {unreadCount}
                            </span>
                        )}
                    </button>
                    {isNotifOpen && (
                        <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden z-50 animate-fade-in-up">
                            <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700 font-bold dark:text-white">Notifications</div>
                            <div className="max-h-64 overflow-y-auto">
                                {notifications.length === 0 ? (
                                    <div className="px-4 py-6 text-center text-sm text-gray-500">No notifications</div>
                                ) : (
                                    notifications.map(n => (
                                        <div 
                                            key={n.id} 
                                            onClick={() => handleNotifClick(n.id)}
                                            className={`px-4 py-3 border-b border-gray-50 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer ${!n.isRead ? 'bg-blue-50 dark:bg-blue-900/10' : ''}`}
                                        >
                                            <p className={`text-sm ${!n.isRead ? 'font-semibold text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-300'}`}>{n.message}</p>
                                            <p className="text-xs text-gray-400 mt-1">{new Date(n.createdAt).toLocaleDateString()}</p>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}
                 </div>

                 <Link to="/profile" className="flex items-center gap-3 group">
                     <div className="flex flex-col items-end">
                       <span className="text-sm font-semibold text-gray-700 dark:text-gray-200 group-hover:text-brand-600 transition-colors">{user?.name}</span>
                       <span className="text-xs text-gray-500 dark:text-gray-400 uppercase">{user?.role}</span>
                     </div>
                     <div className="h-9 w-9 rounded-full overflow-hidden border-2 border-transparent group-hover:border-brand-500 transition-all shadow-sm">
                       {user?.avatar ? (
                         <AsyncImage src={user.avatar} alt="Profile" className="h-full w-full object-cover" />
                       ) : (
                         <div className="h-full w-full bg-brand-100 dark:bg-gray-700 flex items-center justify-center text-brand-600 dark:text-gray-300 font-bold">
                           {user?.name.charAt(0)}
                         </div>
                       )}
                     </div>
                 </Link>
                 <button 
                   onClick={logout}
                   className="ml-2 text-gray-500 hover:text-red-500 transition-colors"
                   title="Logout"
                 >
                   <i className="fas fa-sign-out-alt text-lg"></i>
                 </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="text-gray-700 dark:text-gray-200 hover:text-brand-600 font-medium text-sm">Log in</Link>
                <Link to="/register" className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-full text-sm font-medium transition-all shadow-md hover:shadow-lg">
                  Sign up
                </Link>
              </div>
            )}
          </div>

          <div className="flex items-center md:hidden gap-3">
            <button 
               onClick={() => document.documentElement.classList.toggle('dark')}
               className="p-2 text-gray-500 dark:text-gray-400"
            >
              <i className="fas fa-moon"></i>
            </button>
            <button
              onClick={toggleMenu}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none"
            >
              <i className={`fas ${isMenuOpen ? 'fa-times' : 'fa-bars'} text-xl`}></i>
            </button>
          </div>
        </div>
      </div>

      {isMenuOpen && (
        <div className="md:hidden bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 absolute w-full shadow-lg">
          <div className="px-4 pt-4 pb-2">
             <form onSubmit={handleSearch} className="relative">
               <input 
                 type="text"
                 className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md leading-5 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-brand-500 sm:text-sm"
                 placeholder="Search courses..."
                 value={searchTerm}
                 onChange={(e) => setSearchTerm(e.target.value)}
               />
               <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <i className="fas fa-search text-gray-400"></i>
               </div>
             </form>
          </div>
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <Link to="/" onClick={toggleMenu} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-200 hover:text-brand-600 hover:bg-gray-50 dark:hover:bg-gray-700">Home</Link>
            <Link to="/courses" onClick={toggleMenu} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-200 hover:text-brand-600 hover:bg-gray-50 dark:hover:bg-gray-700">Courses</Link>
            <Link to="/community" onClick={toggleMenu} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-200 hover:text-brand-600 hover:bg-gray-50 dark:hover:bg-gray-700">Community</Link>
            <Link to="/services" onClick={toggleMenu} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-200 hover:text-brand-600 hover:bg-gray-50 dark:hover:bg-gray-700">Services</Link>
            {isAuthenticated && (
              <>
                 <Link to="/profile" onClick={toggleMenu} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-200 hover:text-brand-600 hover:bg-gray-50 dark:hover:bg-gray-700">My Profile</Link>
                 <Link to={user?.role === UserRole.ADMIN ? "/admin" : "/dashboard"} onClick={toggleMenu} className="block px-3 py-2 rounded-md text-base font-medium text-brand-600 bg-brand-50 dark:bg-gray-900">
                    {user?.role === UserRole.ADMIN ? "Admin Panel" : "Dashboard"}
                 </Link>
                 <button onClick={() => { logout(); toggleMenu(); }} className="w-full text-left block px-3 py-2 rounded-md text-base font-medium text-red-600 hover:bg-red-50 dark:hover:bg-gray-900">Logout</button>
              </>
            )}
            {!isAuthenticated && (
              <div className="pt-4 border-t border-gray-200 dark:border-gray-700 flex flex-col gap-2">
                 <Link to="/login" onClick={toggleMenu} className="block w-full text-center px-4 py-2 border border-gray-300 shadow-sm text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">Log in</Link>
                 <Link to="/register" onClick={toggleMenu} className="block w-full text-center px-4 py-2 border border-transparent text-base font-medium rounded-md text-white bg-brand-600 hover:bg-brand-700">Sign up</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
