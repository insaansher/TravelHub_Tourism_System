import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Search, UserCheck, UserX, Mail, Shield, ShieldCheck, User, Calendar, Crown, Clock, BookOpen, CheckCircle, Clock as PendingClock, Grid, List } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUserData, setNewUserData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Traveler'
  });
  const [showReportModal, setShowReportModal] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'table'

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const [usersRes, bookingsRes] = await Promise.all([
        axios.get('/api/users', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/bookings', { headers: { Authorization: `Bearer ${token}` } })
      ]);
      setUsers(usersRes.data);
      setBookings(bookingsRes.data);
    } catch (error) {
      toast.error('Failed to fetch data');
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getUserBookingStats = (userId) => {
    const userBookings = bookings.filter(booking => booking.userId === userId);
    const totalBookings = userBookings.length;
    const approvedBookings = userBookings.filter(booking => booking.status === 'Approved').length;
    const pendingBookings = userBookings.filter(booking => booking.status === 'Pending').length;
    return { totalBookings, approvedBookings, pendingBookings };
  };

  const getUserActivityStatus = (user) => {
    const lastUpdate = new Date(user.updatedAt);
    const now = new Date();
    const daysSinceUpdate = Math.floor((now - lastUpdate) / (1000 * 60 * 60 * 24));
    
    if (daysSinceUpdate <= 7) return { status: 'Active', color: 'text-green-600 dark:text-green-400', bgColor: 'bg-green-100 dark:bg-green-900/30' };
    if (daysSinceUpdate <= 30) return { status: 'Recent', color: 'text-blue-600 dark:text-blue-400', bgColor: 'bg-blue-100 dark:bg-blue-900/30' };
    return { status: 'Inactive', color: 'text-gray-600 dark:text-gray-400', bgColor: 'bg-gray-100 dark:bg-gray-900/30' };
  };

  const handleRoleChange = async (id, role) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(`/api/users/${id}`, { role }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('User role updated successfully!');
      fetchData();
    } catch (error) {
      console.error('Error updating user:', error);
      toast.error('Failed to update user');
    }
  };

  const handleBlockToggle = async (id, isBlocked) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(`/api/users/${id}`, { isBlocked }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success(`User ${isBlocked ? 'blocked' : 'unblocked'} successfully!`);
      fetchData();
    } catch (error) {
      console.error('Error updating user:', error);
      toast.error('Failed to update user');
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/users', newUserData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('User created successfully!');
      setShowAddUserModal(false);
      setNewUserData({ name: '', email: '', password: '', role: 'Traveler' });
      fetchData();
    } catch (error) {
      console.error('Error creating user:', error);
      toast.error(error.response?.data?.message || 'Failed to create user');
    }
  };

  const generateUserReport = () => {
    const csvContent = [
      ['Name', 'Email', 'Role', 'Status', 'Joined Date', 'Last Updated', 'Total Bookings', 'Approved Bookings', 'Pending Bookings', 'Activity Status'],
      ...filteredUsers.map(user => [
        user.name,
        user.email,
        user.role,
        user.isBlocked ? 'Blocked' : 'Active',
        new Date(user.createdAt).toLocaleDateString(),
        new Date(user.updatedAt).toLocaleDateString(),
        getUserBookingStats(user._id).totalBookings,
        getUserBookingStats(user._id).approvedBookings,
        getUserBookingStats(user._id).pendingBookings,
        getUserActivityStatus(user).status
      ])
    ];

    const csvString = csvContent.map(row => row.map(field => `"${field}"`).join(',')).join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `user_report_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('User report downloaded successfully!');
    setShowReportModal(false);
  };

  const generateActivityReport = () => {
    const activeUsers = users.filter(user => getUserActivityStatus(user).status === 'Active').length;
    const recentUsers = users.filter(user => getUserActivityStatus(user).status === 'Recent').length;
    const inactiveUsers = users.filter(user => getUserActivityStatus(user).status === 'Inactive').length;
    const blockedUsers = users.filter(user => user.isBlocked).length;
    const totalBookings = bookings.length;
    const approvedBookings = bookings.filter(booking => booking.status === 'Approved').length;
    const pendingBookings = bookings.filter(booking => booking.status === 'Pending').length;

    const csvContent = [
      ['Metric', 'Count'],
      ['Total Users', users.length],
      ['Active Users', activeUsers],
      ['Recent Users', recentUsers],
      ['Inactive Users', inactiveUsers],
      ['Blocked Users', blockedUsers],
      ['Total Bookings', totalBookings],
      ['Approved Bookings', approvedBookings],
      ['Pending Bookings', pendingBookings]
    ];

    const csvString = csvContent.map(row => row.map(field => `"${field}"`).join(',')).join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `activity_report_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Activity report downloaded successfully!');
    setShowReportModal(false);
  };

  const getRoleIcon = (role) => {
    return role === 'Admin' ? <Crown className="w-4 h-4" /> : <User className="w-4 h-4" />;
  };

  const getRoleColor = (role) => {
    return role === 'Admin' ? 'bg-gradient-to-r from-purple-500 to-indigo-600' : 'bg-gradient-to-r from-blue-500 to-cyan-600';
  };

  const getStatusColor = (isBlocked) => {
    return isBlocked ? 'bg-gradient-to-r from-red-400 to-pink-500' : 'bg-gradient-to-r from-green-400 to-emerald-500';
  };

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(search.toLowerCase()) ||
    user.email.toLowerCase().includes(search.toLowerCase())
  );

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
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-10">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-500 to-cyan-600 bg-clip-text text-transparent">
              Manage Users
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">Manage user accounts, roles, and permissions with modern control</p>
          </div>
          <div className="flex space-x-4 mt-4 sm:mt-0">
            <button
              onClick={() => setShowReportModal(true)}
              className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-600 text-white text-sm font-semibold rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-300"
            >
              <BookOpen className="w-5 h-5 mr-2" />
              Generate Report
            </button>
            <button
              onClick={() => setShowAddUserModal(true)}
              className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white text-sm font-semibold rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-300"
            >
              <User className="w-5 h-5 mr-2" />
              Add New User
            </button>
          </div>
        </div>

        {/* Search Bar and View Toggle */}
        <div className="mb-8 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="relative max-w-md flex-1">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 w-5 h-5" />
            <input
              type="text"
              placeholder="Search users by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-4 border border-gray-200 dark:border-gray-600 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 shadow-lg hover:shadow-xl"
            />
          </div>

          {/* View Toggle */}
          <div className="flex items-center bg-white dark:bg-gray-800 rounded-2xl p-1 shadow-lg border border-gray-200 dark:border-gray-600">
            <button
              onClick={() => setViewMode('grid')}
              className={`flex items-center px-4 py-2 rounded-xl transition-all duration-300 ${
                viewMode === 'grid'
                  ? 'bg-gradient-to-r from-blue-500 to-cyan-600 text-white shadow-lg'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Grid className="w-4 h-4 mr-2" />
              Grid
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`flex items-center px-4 py-2 rounded-xl transition-all duration-300 ${
                viewMode === 'table'
                  ? 'bg-gradient-to-r from-blue-500 to-cyan-600 text-white shadow-lg'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <List className="w-4 h-4 mr-2" />
              Table
            </button>
          </div>
        </div>

        {/* Users Display */}
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredUsers.map((user) => (
              <div key={user._id} className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-2xl hover:scale-105 transition-all duration-300 group">
                {/* Card Header with Gradient */}
                <div className="bg-gradient-to-r from-blue-500 to-cyan-600 p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                        <User className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-white font-bold text-lg">{user.name}</h3>
                        <p className="text-blue-100 text-sm">User ID: {user._id.slice(-6)}</p>
                      </div>
                    </div>
                    <div className={`px-3 py-1 text-xs font-semibold rounded-full flex items-center space-x-1 text-white ${getRoleColor(user.role)} shadow-lg`}>
                      {getRoleIcon(user.role)}
                      <span>{user.role}</span>
                    </div>
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-6">
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Mail className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{user.email}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Email Address</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Calendar className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {new Date(user.createdAt).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Joined Date</p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Clock className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {new Date(user.updatedAt).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Last Updated</p>
                        </div>
                      </div>
                    </div>

                    {/* Booking Statistics */}
                    <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4">
                      <div className="flex items-center space-x-2 mb-3">
                        <BookOpen className="w-4 h-4 text-blue-500" />
                        <span className="text-sm font-semibold text-gray-900 dark:text-white">Booking Activity</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="bg-white dark:bg-gray-800 rounded-lg p-2">
                          <p className="text-lg font-bold text-blue-600 dark:text-blue-400">{getUserBookingStats(user._id).totalBookings}</p>
                          <p className="text-xs text-gray-600 dark:text-gray-400">Total</p>
                        </div>
                        <div className="bg-white dark:bg-gray-800 rounded-lg p-2">
                          <p className="text-lg font-bold text-green-600 dark:text-green-400">{getUserBookingStats(user._id).approvedBookings}</p>
                          <p className="text-xs text-gray-600 dark:text-gray-400">Approved</p>
                        </div>
                        <div className="bg-white dark:bg-gray-800 rounded-lg p-2">
                          <p className="text-lg font-bold text-yellow-600 dark:text-yellow-400">{getUserBookingStats(user._id).pendingBookings}</p>
                          <p className="text-xs text-gray-600 dark:text-gray-400">Pending</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className={`px-4 py-2 text-xs font-semibold rounded-full flex items-center space-x-2 text-white ${getStatusColor(user.isBlocked)} shadow-lg`}>
                        <div className={`w-2 h-2 rounded-full ${user.isBlocked ? 'bg-red-200' : 'bg-green-200'}`}></div>
                        <span>{user.isBlocked ? 'Blocked' : 'Active'}</span>
                      </div>
                      <div className={`px-3 py-1 text-xs font-semibold rounded-full flex items-center space-x-1 ${getUserActivityStatus(user).bgColor} ${getUserActivityStatus(user).color} border border-current/20`}>
                        <div className="w-2 h-2 rounded-full bg-current opacity-60"></div>
                        <span>{getUserActivityStatus(user).status}</span>
                      </div>
                    </div>
                  </div>

                  {/* Action Controls */}
                  <div className="space-y-4 mt-6 pt-4 border-t border-gray-100 dark:border-gray-700">
                    <div>
                      <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-3">
                        <Shield className="w-4 h-4 inline mr-2 text-blue-500" />
                        User Role
                      </label>
                      <select
                        value={user.role}
                        onChange={(e) => handleRoleChange(user._id, e.target.value)}
                        className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      >
                        <option value="Traveler">Traveler</option>
                        <option value="Admin">Admin</option>
                      </select>
                    </div>

                    <button
                      onClick={() => handleBlockToggle(user._id, !user.isBlocked)}
                      className={`w-full inline-flex items-center justify-center px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-300 ${
                        user.isBlocked
                          ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:shadow-lg hover:scale-105'
                          : 'bg-gradient-to-r from-red-500 to-pink-600 text-white hover:shadow-lg hover:scale-105'
                      }`}
                    >
                      {user.isBlocked ? (
                        <>
                          <UserCheck className="w-4 h-4 mr-2" />
                          Unblock User
                        </>
                      ) : (
                        <>
                          <UserX className="w-4 h-4 mr-2" />
                          Block User
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold">User</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Role</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Activity</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Bookings</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Joined</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
                  {filteredUsers.map((user) => (
                    <tr key={user._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-200">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-600 rounded-full flex items-center justify-center flex-shrink-0">
                            <User className="w-5 h-5 text-white" />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900 dark:text-white">{user.name}</div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleColor(user.role)} text-white`}>
                          {getRoleIcon(user.role)}
                          <span className="ml-1">{user.role}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium text-white ${getStatusColor(user.isBlocked)}`}>
                          <div className={`w-2 h-2 rounded-full mr-1 ${user.isBlocked ? 'bg-red-200' : 'bg-green-200'}`}></div>
                          {user.isBlocked ? 'Blocked' : 'Active'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getUserActivityStatus(user).bgColor} ${getUserActivityStatus(user).color} border border-current/20`}>
                          <div className="w-2 h-2 rounded-full bg-current opacity-60 mr-1"></div>
                          {getUserActivityStatus(user).status}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                        <div className="flex space-x-2">
                          <span className="text-blue-600 dark:text-blue-400 font-medium">{getUserBookingStats(user._id).totalBookings}</span>
                          <span className="text-gray-400">/</span>
                          <span className="text-green-600 dark:text-green-400">{getUserBookingStats(user._id).approvedBookings}</span>
                          <span className="text-gray-400">/</span>
                          <span className="text-yellow-600 dark:text-yellow-400">{getUserBookingStats(user._id).pendingBookings}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {new Date(user.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <select
                            value={user.role}
                            onChange={(e) => handleRoleChange(user._id, e.target.value)}
                            className="px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-600 transition-all duration-200"
                          >
                            <option value="Traveler">Traveler</option>
                            <option value="Admin">Admin</option>
                          </select>
                          <button
                            onClick={() => handleBlockToggle(user._id, !user.isBlocked)}
                            className={`inline-flex items-center px-3 py-2 border rounded-lg text-sm font-medium transition-all duration-200 ${
                              user.isBlocked
                                ? 'border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 bg-white dark:bg-gray-800 hover:bg-green-50 dark:hover:bg-green-900/20'
                                : 'border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 bg-white dark:bg-gray-800 hover:bg-red-50 dark:hover:bg-red-900/20'
                            }`}
                          >
                            {user.isBlocked ? (
                              <>
                                <UserCheck className="w-4 h-4 mr-1" />
                                Unblock
                              </>
                            ) : (
                              <>
                                <UserX className="w-4 h-4 mr-1" />
                                Block
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {filteredUsers.length === 0 && (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-gradient-to-r from-blue-400 to-cyan-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <User className="w-10 h-10 text-white" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No users found</h3>
            <p className="text-gray-600 dark:text-gray-400">No users match your search criteria. Try adjusting your search terms.</p>
          </div>
        )}
      </div>

      {/* Add New User Modal */}
      {showAddUserModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Add New User</h2>
              <button
                onClick={() => setShowAddUserModal(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  value={newUserData.name}
                  onChange={(e) => setNewUserData({...newUserData, name: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={newUserData.email}
                  onChange={(e) => setNewUserData({...newUserData, email: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Password
                </label>
                <input
                  type="password"
                  value={newUserData.password}
                  onChange={(e) => setNewUserData({...newUserData, password: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  User Role
                </label>
                <select
                  value={newUserData.role}
                  onChange={(e) => setNewUserData({...newUserData, role: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="Traveler">Traveler</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>

              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => setShowAddUserModal(false)}
                  className="flex-1 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-300"
                >
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Generate Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Generate Report</h2>
              <button
                onClick={() => setShowReportModal(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Choose the type of report you want to generate. The report will be downloaded as a CSV file.
              </p>

              <button
                onClick={generateUserReport}
                className="w-full p-4 bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-300 text-left"
              >
                <div className="flex items-center">
                  <User className="w-6 h-6 mr-3" />
                  <div>
                    <h3 className="font-semibold">User Details Report</h3>
                    <p className="text-sm opacity-90">Complete user information including bookings and activity status</p>
                  </div>
                </div>
              </button>

              <button
                onClick={generateActivityReport}
                className="w-full p-4 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-300 text-left"
              >
                <div className="flex items-center">
                  <BookOpen className="w-6 h-6 mr-3" />
                  <div>
                    <h3 className="font-semibold">Activity Summary Report</h3>
                    <p className="text-sm opacity-90">User activity statistics and booking summaries</p>
                  </div>
                </div>
              </button>

              <div className="flex justify-end mt-6">
                <button
                  onClick={() => setShowReportModal(false)}
                  className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-300"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default ManageUsers;