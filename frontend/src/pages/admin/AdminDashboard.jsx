import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart3, Users, MapPin, Package, Calendar, UserPlus, Edit, CheckCircle } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    users: 0,
    destinations: 0,
    packages: 0,
    bookings: 0
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  // Helper function to format time ago
  const getTimeAgo = (timestamp) => {
    const now = new Date();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes} min ago`;
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    return `${days} day${days > 1 ? 's' : ''} ago`;
  };

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('token');
        const [usersRes, destRes, packRes, bookRes] = await Promise.all([
          axios.get('/api/users', { headers: { Authorization: `Bearer ${token}` } }),
          axios.get('/api/destinations'),
          axios.get('/api/packages'),
          axios.get('/api/bookings', { headers: { Authorization: `Bearer ${token}` } })
        ]);

        // Set stats
        setStats({
          users: usersRes.data.length,
          destinations: destRes.data.length,
          packages: packRes.data.length,
          bookings: bookRes.data.length
        });

        // Process recent activities
        const activities = [];

        // Recent user registrations (last 10)
        const recentUsers = usersRes.data
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 5)
          .map(user => ({
            id: `user-${user._id}`,
            type: 'user',
            title: 'New user registered',
            description: `${user.name} joined the platform`,
            timestamp: new Date(user.createdAt),
            icon: UserPlus,
            iconColor: 'text-green-600 dark:text-green-400',
            bgColor: 'bg-green-100 dark:bg-green-900'
          }));

        // Recent bookings (last 10)
        const recentBookings = bookRes.data
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 5)
          .map(booking => ({
            id: `booking-${booking._id}`,
            type: 'booking',
            title: booking.status === 'Approved' ? 'Booking confirmed' : booking.status === 'Pending' ? 'New booking received' : 'Booking updated',
            description: `Booking #${booking._id.slice(-6)} - ${booking.status}`,
            timestamp: new Date(booking.createdAt),
            icon: booking.status === 'Approved' ? CheckCircle : Calendar,
            iconColor: booking.status === 'Approved' ? 'text-green-600 dark:text-green-400' : 'text-orange-600 dark:text-orange-400',
            bgColor: booking.status === 'Approved' ? 'bg-green-100 dark:bg-green-900' : 'bg-orange-100 dark:bg-orange-900'
          }));

        // Recent destinations (last 5)
        const recentDestinations = destRes.data
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 3)
          .map(dest => ({
            id: `dest-${dest._id}`,
            type: 'destination',
            title: 'Destination added',
            description: `${dest.title} was added to the platform`,
            timestamp: new Date(dest.createdAt),
            icon: MapPin,
            iconColor: 'text-blue-600 dark:text-blue-400',
            bgColor: 'bg-blue-100 dark:bg-blue-900'
          }));

        // Recent packages (last 5)
        const recentPackages = packRes.data
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 3)
          .map(pkg => ({
            id: `pkg-${pkg._id}`,
            type: 'package',
            title: 'Package created',
            description: `${pkg.title} package was added`,
            timestamp: new Date(pkg.createdAt),
            icon: Package,
            iconColor: 'text-purple-600 dark:text-purple-400',
            bgColor: 'bg-purple-100 dark:bg-purple-900'
          }));

        // Combine and sort all activities by timestamp (most recent first)
        const allActivities = [
          ...recentUsers,
          ...recentBookings,
          ...recentDestinations,
          ...recentPackages
        ].sort((a, b) => b.timestamp - a.timestamp).slice(0, 10);

        setRecentActivities(allActivities);

      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const cards = [
    { title: 'Total Users', value: stats.users, icon: Users, link: '/admin/users', color: 'bg-blue-500', bgColor: 'bg-blue-50 dark:bg-blue-900/20' },
    { title: 'Destinations', value: stats.destinations, icon: MapPin, link: '/admin/destinations', color: 'bg-green-500', bgColor: 'bg-green-50 dark:bg-green-900/20' },
    { title: 'Packages', value: stats.packages, icon: Package, link: '/admin/packages', color: 'bg-purple-500', bgColor: 'bg-purple-50 dark:bg-purple-900/20' },
    { title: 'Bookings', value: stats.bookings, icon: Calendar, link: '/admin/bookings', color: 'bg-orange-500', bgColor: 'bg-orange-50 dark:bg-orange-900/20' }
  ];

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex justify-center items-center min-h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="p-8">
        {/* Header Section */}
        <div className="mb-10">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Dashboard Overview
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2 text-lg">
                Welcome back! Here's what's happening with your travel platform.
              </p>
            </div>
            <div className="hidden md:block">
              <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span>System Online</span>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {cards.map((card, index) => (
            <Link key={index} to={card.link} className="group block">
              <div className={`${card.bgColor} rounded-2xl p-8 hover:shadow-2xl hover:scale-105 transition-all duration-300 border border-gray-200 dark:border-gray-700 backdrop-blur-sm`}>
                <div className="flex items-center justify-between">
                  <div>
                    <div className={`p-4 rounded-2xl ${card.color} mb-4 group-hover:scale-110 transition-transform duration-300`}>
                      <card.icon className="h-8 w-8 text-white" />
                    </div>
                    <p className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-1">{card.title}</p>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">{card.value}</p>
                  </div>
                  <div className="opacity-20 group-hover:opacity-40 transition-opacity duration-300">
                    <card.icon className="h-16 w-16 text-white" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <span className="text-green-600 dark:text-green-400 font-medium">+12%</span>
                  <span className="text-gray-500 dark:text-gray-400 ml-2">from last month</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-8 mb-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Quick Actions</h2>
              <p className="text-gray-600 dark:text-gray-400 mt-1">Manage your platform efficiently</p>
            </div>
            <div className="hidden md:flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Link
              to="/admin/destinations"
              className="group flex items-center p-6 bg-gradient-to-br from-green-50 to-emerald-100 dark:from-green-900/20 dark:to-emerald-900/20 rounded-2xl hover:shadow-xl hover:scale-105 transition-all duration-300 border border-green-200 dark:border-green-800"
            >
              <div className="p-4 bg-green-500 rounded-2xl mr-4 group-hover:rotate-12 transition-transform duration-300">
                <MapPin className="h-8 w-8 text-white" />
              </div>
              <div>
                <p className="font-bold text-green-900 dark:text-green-100 text-lg">Destinations</p>
                <p className="text-green-700 dark:text-green-300 text-sm">Add, edit, manage</p>
              </div>
            </Link>

            <Link
              to="/admin/packages"
              className="group flex items-center p-6 bg-gradient-to-br from-purple-50 to-violet-100 dark:from-purple-900/20 dark:to-violet-900/20 rounded-2xl hover:shadow-xl hover:scale-105 transition-all duration-300 border border-purple-200 dark:border-purple-800"
            >
              <div className="p-4 bg-purple-500 rounded-2xl mr-4 group-hover:rotate-12 transition-transform duration-300">
                <Package className="h-8 w-8 text-white" />
              </div>
              <div>
                <p className="font-bold text-purple-900 dark:text-purple-100 text-lg">Packages</p>
                <p className="text-purple-700 dark:text-purple-300 text-sm">Create and manage</p>
              </div>
            </Link>

            <Link
              to="/admin/bookings"
              className="group flex items-center p-6 bg-gradient-to-br from-orange-50 to-red-100 dark:from-orange-900/20 dark:to-red-900/20 rounded-2xl hover:shadow-xl hover:scale-105 transition-all duration-300 border border-orange-200 dark:border-orange-800"
            >
              <div className="p-4 bg-orange-500 rounded-2xl mr-4 group-hover:rotate-12 transition-transform duration-300">
                <Calendar className="h-8 w-8 text-white" />
              </div>
              <div>
                <p className="font-bold text-orange-900 dark:text-orange-100 text-lg">Bookings</p>
                <p className="text-orange-700 dark:text-orange-300 text-sm">Review and approve</p>
              </div>
            </Link>

            <Link
              to="/admin/users"
              className="group flex items-center p-6 bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl hover:shadow-xl hover:scale-105 transition-all duration-300 border border-blue-200 dark:border-blue-800"
            >
              <div className="p-4 bg-blue-500 rounded-2xl mr-4 group-hover:rotate-12 transition-transform duration-300">
                <Users className="h-8 w-8 text-white" />
              </div>
              <div>
                <p className="font-bold text-blue-900 dark:text-blue-100 text-lg">Users</p>
                <p className="text-blue-700 dark:text-blue-300 text-sm">Control accounts</p>
              </div>
            </Link>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Recent Activity</h2>
              <p className="text-gray-600 dark:text-gray-400 mt-1">Monitor user actions and system events</p>
            </div>
            <button className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-300 font-medium">
              View All
            </button>
          </div>

          <div className="space-y-6">
            {/* Activity Items */}
            {recentActivities.length > 0 ? (
              recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-center p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
                  <div className={`w-12 h-12 ${activity.bgColor} rounded-full flex items-center justify-center mr-4`}>
                    <activity.icon className={`w-6 h-6 ${activity.iconColor}`} />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900 dark:text-white">{activity.title}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{activity.description}</p>
                  </div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">{getTimeAgo(activity.timestamp)}</span>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                </div>
                <p className="text-gray-600 dark:text-gray-400">No recent activity to display</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;