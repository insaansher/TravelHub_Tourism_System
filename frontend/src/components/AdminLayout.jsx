import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  MapPin,
  Package,
  Calendar,
  Users,
  User,
  Menu,
  X,
  LogOut,
  Home,
  Moon,
  Sun,
  Search,
  Bell,
  Settings
} from 'lucide-react';
import { createPortal } from 'react-dom';

const AdminLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    // Check localStorage for saved theme preference
    const saved = localStorage.getItem('admin-theme');
    return saved ? JSON.parse(saved) : true; // Default to dark mode
  });
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: 'New Booking Received',
      message: 'A new booking has been made for Mountain Adventure Tour',
      time: '2 minutes ago',
      read: false,
      type: 'booking'
    },
    {
      id: 2,
      title: 'Payment Processed',
      message: 'Payment of $299.00 has been successfully processed',
      time: '15 minutes ago',
      read: false,
      type: 'payment'
    },
    {
      id: 3,
      title: 'System Update',
      message: 'System maintenance completed successfully',
      time: '1 hour ago',
      read: true,
      type: 'system'
    }
  ]);
  const location = useLocation();
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user') || 'null');

  // Apply dark mode to document when it changes
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    // Save to localStorage
    localStorage.setItem('admin-theme', JSON.stringify(darkMode));
  }, [darkMode]);

  // Close notifications dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationsOpen && !event.target.closest('.notification-container')) {
        setNotificationsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [notificationsOpen]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  const toggleNotifications = () => {
    setNotificationsOpen(!notificationsOpen);
  };

  const markNotificationAsRead = (id) => {
    setNotifications(notifications.map(notif =>
      notif.id === id ? { ...notif, read: true } : notif
    ));
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(notif => ({ ...notif, read: true })));
  };

  const unreadCount = notifications.filter(notif => !notif.read).length;

  const navigation = [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard, color: 'text-blue-500' },
    { name: 'Destinations', href: '/admin/destinations', icon: MapPin, color: 'text-green-500' },
    { name: 'Packages', href: '/admin/packages', icon: Package, color: 'text-purple-500' },
    { name: 'Bookings', href: '/admin/bookings', icon: Calendar, color: 'text-orange-500' },
    { name: 'Users', href: '/admin/users', icon: Users, color: 'text-indigo-500' },
    { name: 'Profile', href: '/admin/profile', icon: User, color: 'text-pink-500' },
  ];

  const isActive = (href) => {
    if (href === '/admin') {
      return location.pathname === '/admin';
    }
    return location.pathname.startsWith(href);
  };

  const NotificationDropdown = () => {
    return createPortal(
      <div className="absolute top-0 right-0 notification-container">
        <div className="absolute right-0 mt-3 w-80 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 z-50">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Notifications</h3>
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
                >
                  Mark all read
                </button>
              )}
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                No notifications
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  onClick={() => markNotificationAsRead(notification.id)}
                  className={`p-4 border-b border-gray-100 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors ${
                    !notification.read ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                      notification.type === 'booking' ? 'bg-green-500' :
                      notification.type === 'payment' ? 'bg-blue-500' :
                      'bg-gray-500'
                    }`}></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {notification.title}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                        {notification.message}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {notification.time}
                      </p>
                    </div>
                    {!notification.read && (
                      <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-2"></div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-3 border-t border-gray-200 dark:border-gray-700">
            <button className="w-full text-center text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium">
              View all notifications
            </button>
          </div>
        </div>
      </div>,
      document.body
    );
  };

  return (
    <div className="min-h-screen flex bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-72 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-all duration-300 ease-in-out lg:translate-x-0 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 shadow-xl`}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-center h-20 px-6 bg-gradient-to-r from-blue-600 to-blue-700 dark:from-blue-600 dark:to-purple-600">
            <Link to="/" className="text-2xl font-bold text-white flex items-center space-x-2">
              <div className="w-8 h-8 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                <LayoutDashboard className="w-5 h-5" />
              </div>
              <span>TravelAdmin</span>
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-8 space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`group flex items-center px-4 py-4 text-sm font-medium rounded-xl transition-all duration-200 ${
                    active
                      ? 'bg-blue-50 dark:bg-blue-600 text-blue-700 dark:text-white shadow-lg border border-blue-200 dark:border-blue-600'
                      : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
                  }`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <Icon className={`w-6 h-6 mr-4 transition-colors duration-200 ${active ? 'text-blue-700 dark:text-white' : item.color}`} />
                  <span className="font-semibold">{item.name}</span>
                  {active && (
                    <div className="ml-auto w-2 h-2 bg-blue-700 dark:bg-white rounded-full"></div>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* User info and controls */}
          <div className="p-6 border-t border-gray-200 dark:border-gray-700">
            {/* User info */}
            <div className="flex items-center mb-6">
              <div className="flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center bg-gray-100 dark:bg-gray-700">
                <User className="w-6 h-6 text-gray-600 dark:text-gray-300" />
              </div>
              <div className="ml-4 flex-1 min-w-0">
                <p className="text-sm font-semibold truncate text-gray-900 dark:text-white">{user?.name}</p>
                <p className="text-xs truncate text-gray-500 dark:text-gray-400">{user?.email}</p>
              </div>
            </div>

            {/* Logout button */}
            <button
              onClick={handleLogout}
              className="flex items-center w-full px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900 hover:text-red-700 dark:hover:text-red-300 border border-red-200 dark:border-red-800"
            >
              <LogOut className="w-5 h-5 mr-3" />
              Sign Out
            </button>
          </div>
        </div>
      </div>

      {/* Top header */}
      <header className="fixed top-0 left-0 right-0 z-40 lg:left-72 bg-white/95 dark:bg-gray-800/95 backdrop-blur-xl border-b border-gray-200/60 dark:border-gray-700/60 shadow-lg shadow-gray-900/10">
        <div className="flex items-center justify-between h-20 px-6 lg:px-8">
          {/* Left Section */}
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-3 rounded-2xl transition-all duration-300 lg:hidden text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white hover:scale-105 active:scale-95 shadow-sm hover:shadow-md"
            >
              <Menu className="w-6 h-6" />
            </button>

            <div className="hidden sm:flex items-center space-x-3">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
                <LayoutDashboard className="w-5 h-5 text-white" />
              </div>
              <div className="hidden lg:block">
                <h1 className="text-lg font-bold text-gray-900 dark:text-white">Admin Panel</h1>
                <p className="text-xs text-gray-600 dark:text-gray-300">Travel Management System</p>
              </div>
            </div>

            <div className="h-8 w-px bg-gray-300 dark:bg-gray-600 hidden sm:block"></div>

            <Link to="/" className="group flex items-center px-4 py-2.5 text-sm font-medium rounded-2xl transition-all duration-300 text-gray-800 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 hover:text-blue-700 dark:text-gray-200 dark:hover:bg-gradient-to-r dark:hover:from-blue-900/30 dark:hover:to-purple-900/30 dark:hover:text-blue-300 hover:scale-105 active:scale-95 shadow-sm hover:shadow-md border border-transparent hover:border-blue-200 dark:hover:border-blue-700">
              <Home className="w-5 h-5 mr-2 group-hover:rotate-12 transition-transform duration-300" />
              <span className="font-semibold">Back to Website</span>
            </Link>
          </div>

          {/* Right Section */}
          <div className="flex items-center space-x-3">
            {/* Search Bar */}
            <div className="hidden md:flex items-center">
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
                <div className="relative flex items-center">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-700 dark:text-gray-300 w-4 h-4 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-300 z-10" />
                  <input
                    type="text"
                    placeholder="Search anything..."
                    className="pl-12 pr-4 py-3 w-72 border border-gray-300 dark:border-gray-600 rounded-2xl focus:ring-4 focus:ring-blue-500/30 focus:border-blue-500 transition-all duration-300 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 shadow-sm hover:shadow-md focus:shadow-xl backdrop-blur-sm hover:bg-gray-50 dark:hover:bg-gray-700 focus:bg-white dark:focus:bg-gray-800"
                  />
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center space-x-1">
              {/* Mobile Search */}
              <button className="p-3 rounded-2xl text-gray-700 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white transition-all duration-300 hover:scale-105 active:scale-95 shadow-sm hover:shadow-md md:hidden">
                <Search className="w-5 h-5" />
              </button>

              {/* Notifications */}
              <div className="relative notification-container">
                <button
                  onClick={toggleNotifications}
                  className="relative p-3 rounded-2xl text-gray-700 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white transition-all duration-300 hover:scale-105 active:scale-95 shadow-sm hover:shadow-md group"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-r from-red-500 to-pink-500 rounded-full text-xs flex items-center justify-center text-white shadow-lg animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-pink-500 rounded-2xl opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
                </button>

                {/* Notifications Dropdown */}
                {notificationsOpen && <NotificationDropdown />}
              </div>
            </div>

            <div className="h-8 w-px bg-gray-300 dark:bg-gray-600"></div>

            {/* Theme Switcher */}
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-200 hidden lg:block">Theme</span>
                <button
                  onClick={toggleDarkMode}
                  className={`relative inline-flex h-9 w-16 items-center rounded-2xl transition-all duration-300 ${
                    darkMode ? 'bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg shadow-blue-500/25' : 'bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500'
                  } hover:scale-105 active:scale-95`}
                >
                  <span
                    className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-lg transition-all duration-300 ${
                      darkMode ? 'translate-x-8' : 'translate-x-1'
                    }`}
                  >
                    {darkMode ? (
                      <Moon className="w-4 h-4 text-purple-600 absolute top-1 left-1" />
                    ) : (
                      <Sun className="w-4 h-4 text-yellow-500 absolute top-1 left-1" />
                    )}
                  </span>
                </button>
              </div>
            </div>

            <div className="h-8 w-px bg-gray-300 dark:bg-gray-600"></div>

            {/* User Profile */}
            <div className="flex items-center space-x-3">
              <div className="relative group">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer">
                  <User className="w-6 h-6 text-white" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white dark:border-gray-800 shadow-sm"></div>
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-bold text-gray-900 dark:text-white leading-tight">{user?.name}</p>
                <p className="text-xs text-gray-700 dark:text-gray-300 font-medium">Administrator</p>
              </div>
              <button className="relative p-3 rounded-2xl text-gray-700 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white transition-all duration-300 hover:scale-105 active:scale-95 shadow-sm hover:shadow-md group">
                <Settings className="w-5 h-5" />
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-72 pt-20">
        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <div className="w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;