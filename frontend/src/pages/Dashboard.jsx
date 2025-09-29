import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart3, Calendar, MapPin, Package, Clock, CheckCircle, XCircle, DollarSign, TrendingUp } from 'lucide-react';
import UserLayout from '../components/UserLayout';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    approvedBookings: 0,
    rejectedBookings: 0,
    totalSpent: 0
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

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
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem('token');
        const userRes = await axios.get('/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setUser(userRes.data);

        const bookingsRes = await axios.get('/api/bookings', {
          headers: { Authorization: `Bearer ${token}` }
        });

        const bookings = bookingsRes.data;

        // Calculate stats
        const totalBookings = bookings.length;
        const pendingBookings = bookings.filter(b => b.status === 'Pending').length;
        const approvedBookings = bookings.filter(b => b.status === 'Approved').length;
        const rejectedBookings = bookings.filter(b => b.status === 'Rejected').length;
        const totalSpent = bookings
          .filter(b => b.status === 'Approved')
          .reduce((sum, b) => sum + (b.packageId?.price || 0), 0);

        setStats({
          totalBookings,
          pendingBookings,
          approvedBookings,
          rejectedBookings,
          totalSpent
        });

        // Process recent bookings (last 10)
        const recentBookingsData = bookings
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 10)
          .map(booking => ({
            id: booking._id,
            title: booking.status === 'Approved' ? 'Booking confirmed' :
                   booking.status === 'Pending' ? 'Booking submitted' : 'Booking updated',
            description: `${booking.packageId?.title || 'Package'} - ${booking.status}`,
            timestamp: new Date(booking.createdAt),
            status: booking.status,
            packageName: booking.packageId?.title || 'Unknown Package',
            price: booking.packageId?.price || 0,
            icon: booking.status === 'Approved' ? CheckCircle :
                  booking.status === 'Pending' ? Clock : XCircle,
            iconColor: booking.status === 'Approved' ? 'text-green-600' :
                      booking.status === 'Pending' ? 'text-orange-600' : 'text-red-600',
            bgColor: booking.status === 'Approved' ? 'bg-green-100' :
                    booking.status === 'Pending' ? 'bg-orange-100' : 'bg-red-100'
          }));

        setRecentBookings(recentBookingsData);

      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchUserData();
  }, []);

  const cards = [
    { title: 'Total Bookings', value: stats.totalBookings, icon: Calendar, color: 'bg-blue-500', bgColor: 'bg-blue-50 dark:bg-blue-900/20' },
    { title: 'Pending', value: stats.pendingBookings, icon: Clock, color: 'bg-orange-500', bgColor: 'bg-orange-50 dark:bg-orange-900/20' },
    { title: 'Approved', value: stats.approvedBookings, icon: CheckCircle, color: 'bg-green-500', bgColor: 'bg-green-50 dark:bg-green-900/20' },
    { title: 'Total Spent', value: `$${stats.totalSpent}`, icon: DollarSign, color: 'bg-purple-500', bgColor: 'bg-purple-50 dark:bg-purple-900/20' }
  ];

  if (loading) {
    return (
      <UserLayout>
        <div className="flex justify-center items-center min-h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      </UserLayout>
    );
  }

  return (
    <UserLayout>
      <div className="lg:pl-72">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        {/* Header Section */}
        <div className="mb-8 lg:mb-12">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Welcome back, {user?.name || 'Traveler'}!
              </h1>
              <p className="text-gray-600 dark:text-gray-400 text-base sm:text-lg max-w-2xl">
                Here's an overview of your travel bookings and activities.
              </p>
            </div>
            <div className="flex items-center justify-end">
              <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400 bg-green-50 dark:bg-green-900/20 px-3 py-2 rounded-full border border-green-200 dark:border-green-800">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="font-medium">Account Active</span>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-8 lg:mb-12">
          {cards.map((card, index) => (
            <div key={index} className={`${card.bgColor} rounded-xl lg:rounded-2xl p-4 lg:p-6 hover:shadow-xl hover:scale-[1.02] transition-all duration-300 border border-gray-200 dark:border-gray-700 backdrop-blur-sm`}>
              <div className="flex items-center justify-between mb-4">
                <div className={`p-2 lg:p-3 rounded-lg lg:rounded-xl ${card.color} hover:scale-110 transition-transform duration-300`}>
                  <card.icon className="h-5 w-5 lg:h-6 lg:w-6 text-white" />
                </div>
                <div className="opacity-20 hover:opacity-40 transition-opacity duration-300">
                  <card.icon className="h-8 w-8 lg:h-10 lg:w-10 text-white" />
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-xs lg:text-sm font-semibold text-gray-600 dark:text-gray-300">{card.title}</p>
                <p className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-white">{card.value}</p>
                <div className="flex items-center text-xs lg:text-sm">
                  <span className="text-green-600 dark:text-green-400 font-medium">
                    {index === 0 ? '+15%' : index === 1 ? 'Active' : index === 2 ? '+8%' : '+12%'}
                  </span>
                  <span className="text-gray-500 dark:text-gray-400 ml-2">
                    {index === 0 ? 'from last month' : index === 1 ? 'awaiting approval' : index === 2 ? 'this month' : 'total savings'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="bg-white dark:bg-gray-800 rounded-xl lg:rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-4 lg:p-8 mb-6 lg:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 lg:mb-8">
            <div>
              <h2 className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-white">Quick Actions</h2>
              <p className="text-gray-600 dark:text-gray-400 mt-1 text-sm lg:text-base">Plan your next adventure</p>
            </div>
            <div className="hidden sm:flex items-center space-x-2">
              <div className="w-2 h-2 lg:w-3 lg:h-3 bg-blue-500 rounded-full"></div>
              <div className="w-2 h-2 lg:w-3 lg:h-3 bg-purple-500 rounded-full"></div>
              <div className="w-2 h-2 lg:w-3 lg:h-3 bg-green-500 rounded-full"></div>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-6">
            <Link
              to="/destinations"
              className="group flex items-center p-4 lg:p-6 bg-gradient-to-br from-green-50 to-emerald-100 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg lg:rounded-2xl hover:shadow-xl hover:scale-[1.02] transition-all duration-300 border border-green-200 dark:border-green-800"
            >
              <div className="p-3 lg:p-4 bg-green-500 rounded-lg lg:rounded-2xl mr-3 lg:mr-4 group-hover:rotate-12 transition-transform duration-300 flex-shrink-0">
                <MapPin className="h-6 w-6 lg:h-8 lg:w-8 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-green-900 dark:text-green-100 text-sm lg:text-lg truncate">Explore Destinations</p>
                <p className="text-green-700 dark:text-green-300 text-xs lg:text-sm">Discover new places</p>
              </div>
            </Link>

            <Link
              to="/packages"
              className="group flex items-center p-4 lg:p-6 bg-gradient-to-br from-purple-50 to-violet-100 dark:from-purple-900/20 dark:to-violet-900/20 rounded-lg lg:rounded-2xl hover:shadow-xl hover:scale-[1.02] transition-all duration-300 border border-purple-200 dark:border-purple-800"
            >
              <div className="p-3 lg:p-4 bg-purple-500 rounded-lg lg:rounded-2xl mr-3 lg:mr-4 group-hover:rotate-12 transition-transform duration-300 flex-shrink-0">
                <Package className="h-6 w-6 lg:h-8 lg:w-8 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-purple-900 dark:text-purple-100 text-sm lg:text-lg truncate">Browse Packages</p>
                <p className="text-purple-700 dark:text-purple-300 text-xs lg:text-sm">Find your perfect trip</p>
              </div>
            </Link>

            <Link
              to="/my-bookings"
              className="group flex items-center p-4 lg:p-6 bg-gradient-to-br from-orange-50 to-red-100 dark:from-orange-900/20 dark:to-red-900/20 rounded-lg lg:rounded-2xl hover:shadow-xl hover:scale-[1.02] transition-all duration-300 border border-orange-200 dark:border-orange-800"
            >
              <div className="p-3 lg:p-4 bg-orange-500 rounded-lg lg:rounded-2xl mr-3 lg:mr-4 group-hover:rotate-12 transition-transform duration-300 flex-shrink-0">
                <Calendar className="h-6 w-6 lg:h-8 lg:w-8 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-orange-900 dark:text-orange-100 text-sm lg:text-lg truncate">My Bookings</p>
                <p className="text-orange-700 dark:text-orange-300 text-xs lg:text-sm">View all bookings</p>
              </div>
            </Link>

            <div className="group flex items-center p-4 lg:p-6 bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg lg:rounded-2xl hover:shadow-xl hover:scale-[1.02] transition-all duration-300 border border-blue-200 dark:border-blue-800 cursor-pointer">
              <div className="p-3 lg:p-4 bg-blue-500 rounded-lg lg:rounded-2xl mr-3 lg:mr-4 group-hover:rotate-12 transition-transform duration-300 flex-shrink-0">
                <TrendingUp className="h-6 w-6 lg:h-8 lg:w-8 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-blue-900 dark:text-blue-100 text-sm lg:text-lg truncate">Travel Stats</p>
                <p className="text-blue-700 dark:text-blue-300 text-xs lg:text-sm">Your travel insights</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white dark:bg-gray-800 rounded-xl lg:rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-4 lg:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 lg:mb-8">
            <div>
              <h2 className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-white">Recent Activity</h2>
              <p className="text-gray-600 dark:text-gray-400 mt-1 text-sm lg:text-base">Your latest booking updates</p>
            </div>
            <Link
              to="/my-bookings"
              className="inline-flex items-center px-4 lg:px-6 py-2 lg:py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg lg:rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-300 font-medium text-sm lg:text-base"
            >
              View All Bookings
            </Link>
          </div>

          <div className="space-y-4 lg:space-y-6">
            {/* Activity Items */}
            {recentBookings.length > 0 ? (
              recentBookings.map((booking) => (
                <div key={booking.id} className="flex items-start space-x-3 lg:space-x-4 p-3 lg:p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg lg:rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200">
                  <div className={`w-10 h-10 lg:w-12 lg:h-12 ${booking.bgColor} rounded-lg lg:rounded-full flex items-center justify-center flex-shrink-0`}>
                    <booking.icon className={`w-5 h-5 lg:w-6 lg:h-6 ${booking.iconColor}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 dark:text-white text-sm lg:text-base truncate">{booking.title}</p>
                    <p className="text-gray-600 dark:text-gray-400 text-xs lg:text-sm truncate">{booking.description}</p>
                    <p className="text-gray-500 dark:text-gray-500 text-xs mt-1 truncate">{booking.packageName} - ${booking.price}</p>
                  </div>
                  <div className="flex-shrink-0">
                    <span className="text-gray-500 dark:text-gray-400 text-xs lg:text-sm">{getTimeAgo(booking.timestamp)}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 lg:py-12">
                <div className="w-16 h-16 lg:w-24 lg:h-24 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="w-8 h-8 lg:w-12 lg:h-12 text-gray-400 dark:text-gray-500" />
                </div>
                <p className="text-gray-600 dark:text-gray-400 mb-4 text-sm lg:text-base">No recent activity to display</p>
                <Link
                  to="/packages"
                  className="inline-flex items-center px-4 lg:px-6 py-2 lg:py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg lg:rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-300 font-medium text-sm lg:text-base"
                >
                  Start Your Journey
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
      </div>
    </UserLayout>
  );
};

export default Dashboard;