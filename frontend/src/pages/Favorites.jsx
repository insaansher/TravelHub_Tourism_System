import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Heart, MapPin, Package, Star, Trash2, Eye, Clock } from 'lucide-react';
import UserLayout from '../components/UserLayout';
import toast from 'react-hot-toast';

const Favorites = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const token = localStorage.getItem('token');
        const userRes = await axios.get('/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setUser(userRes.data);

        // Load favorites from localStorage
        const savedFavorites = localStorage.getItem('user-favorites');
        if (savedFavorites) {
          try {
            const parsedFavorites = JSON.parse(savedFavorites);
            // Validate and convert addedDate strings back to Date objects
            const favoritesWithDates = parsedFavorites
              .filter(fav => fav && fav.id && fav.type && fav.title) // Basic validation
              .map(fav => ({
                ...fav,
                addedDate: fav.addedDate ? new Date(fav.addedDate) : new Date()
              }));
            setFavorites(favoritesWithDates);
          } catch (error) {
            console.error('Error parsing favorites from localStorage:', error);
            // Clear corrupted data
            localStorage.removeItem('user-favorites');
            setFavorites([]);
          }
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
        toast.error('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    fetchFavorites();
  }, []);

  const filteredFavorites = favorites.filter(fav => {
    if (activeTab === 'all') return true;
    return fav.type === activeTab;
  });

  const removeFavorite = (id) => {
    const updatedFavorites = favorites.filter(fav => fav.id !== id);
    setFavorites(updatedFavorites);
    localStorage.setItem('user-favorites', JSON.stringify(updatedFavorites));
    toast.success('Removed from favorites');
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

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
        {/* Header */}
        <div className="mb-6 lg:mb-8">
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-red-500 to-pink-600 bg-clip-text text-transparent">
              My Favorites
            </h1>
            <p className="text-gray-600 dark:text-gray-400 text-base sm:text-lg max-w-2xl">
              Your saved destinations and packages for future adventures
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white dark:bg-gray-800 rounded-xl lg:rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-4 lg:p-6 mb-6 lg:mb-8">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: 'All Favorites', count: favorites.length },
              { id: 'destination', label: 'Destinations', count: favorites.filter(f => f.type === 'destination').length },
              { id: 'package', label: 'Packages', count: favorites.filter(f => f.type === 'package').length }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 min-w-0 px-3 lg:px-4 py-2 lg:py-3 rounded-lg lg:rounded-xl font-medium transition-all duration-200 text-sm lg:text-base ${
                  activeTab === tab.id
                    ? 'bg-red-500 text-white shadow-lg'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
              >
                <span className="truncate">{tab.label}</span>
                <span className="ml-2 text-xs lg:text-sm">({tab.count})</span>
              </button>
            ))}
          </div>
        </div>

        {/* Favorites Grid */}
        {filteredFavorites.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-6">
            {filteredFavorites.map((favorite) => (
              <div key={favorite.id} className="bg-white dark:bg-gray-800 rounded-xl lg:rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200 dark:border-gray-700 overflow-hidden group">
                {/* Image */}
                <div className="relative h-48 sm:h-52 lg:h-56 bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800">
                  {favorite.image ? (
                    <img
                      src={favorite.image}
                      alt={favorite.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextElementSibling.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div className="absolute inset-0 flex items-center justify-center" style={{ display: favorite.image ? 'none' : 'flex' }}>
                    {favorite.type === 'destination' ? (
                      <MapPin className="w-12 h-12 lg:w-16 lg:h-16 text-gray-400 dark:text-gray-500" />
                    ) : (
                      <Package className="w-12 h-12 lg:w-16 lg:h-16 text-gray-400 dark:text-gray-500" />
                    )}
                  </div>
                  {/* Remove button */}
                  <button
                    onClick={() => removeFavorite(favorite.id)}
                    className="absolute top-3 right-3 p-2 bg-white/90 dark:bg-gray-800/90 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-red-50 dark:hover:bg-red-900/20"
                  >
                    <Trash2 className="w-4 h-4 lg:w-5 lg:h-5 text-red-500" />
                  </button>
                  {/* Favorite indicator */}
                  <div className="absolute top-3 left-3">
                    <div className="p-1.5 lg:p-2 bg-red-500 rounded-full">
                      <Heart className="w-3 h-3 lg:w-4 lg:h-4 text-white fill-current" />
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="p-4 lg:p-5">
                  <div className="space-y-3">
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white text-base lg:text-lg line-clamp-2 group-hover:text-red-500 transition-colors">
                        {favorite.title}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 text-sm mt-1 line-clamp-2">
                        {favorite.description}
                      </p>
                    </div>

                    {/* Rating */}
                    <div className="flex items-center space-x-1">
                      <Star className="w-4 h-4 text-yellow-400 fill-current" />
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        {favorite.rating}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        ({Math.floor(Math.random() * 500) + 50} reviews)
                      </span>
                    </div>

                    {/* Details */}
                    <div className="space-y-1">
                      {favorite.type === 'destination' ? (
                        <>
                          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                            <MapPin className="w-4 h-4 mr-2 flex-shrink-0" />
                            <span className="truncate">{favorite.location}</span>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                            <Clock className="w-4 h-4 mr-2 flex-shrink-0" />
                            <span>{favorite.duration}</span>
                          </div>
                          <div className="text-lg lg:text-xl font-bold text-red-500">
                            {typeof favorite.price === 'number' ? `₹${favorite.price.toLocaleString()}` : favorite.price}
                          </div>
                        </>
                      )}
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-1.5">
                      {favorite.tags.slice(0, 2).map((tag, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-xs font-medium"
                        >
                          {tag}
                        </span>
                      ))}
                      {favorite.tags.length > 2 && (
                        <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 rounded-full text-xs">
                          +{favorite.tags.length - 2}
                        </span>
                      )}
                    </div>

                    {/* Added date */}
                    <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                      <Heart className="w-3 h-3 mr-1" />
                      Added {formatDate(favorite.addedDate)}
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col sm:flex-row gap-2">
                      <Link
                        to={favorite.type === 'destination' ? '/destinations' : '/packages'}
                        className="flex-1 flex items-center justify-center px-3 lg:px-4 py-2 lg:py-2.5 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 rounded-lg lg:rounded-xl hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors duration-200 font-medium text-sm lg:text-base"
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        View Details
                      </Link>
                      {favorite.type === 'package' && (
                        <Link
                          to="/booking"
                          className="flex-1 flex items-center justify-center px-3 lg:px-4 py-2 lg:py-2.5 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-lg lg:rounded-xl hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors duration-200 font-medium text-sm lg:text-base"
                        >
                          Book Now
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-xl lg:rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-8 lg:p-12 text-center">
            <div className="max-w-md mx-auto space-y-4">
              <div className="w-16 h-16 lg:w-20 lg:h-20 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto">
                <Heart className="w-8 h-8 lg:w-10 lg:h-10 text-gray-400 dark:text-gray-500" />
              </div>
              <div>
                <h3 className="text-lg lg:text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  {activeTab === 'all' ? 'No favorites yet' : `No ${activeTab}s in favorites`}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm lg:text-base">
                  Start exploring and save your favorite destinations and packages for later!
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 lg:gap-4 justify-center">
                <Link
                  to="/destinations"
                  className="inline-flex items-center justify-center px-4 lg:px-6 py-2.5 lg:py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg lg:rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-300 font-medium text-sm lg:text-base"
                >
                  <MapPin className="w-4 h-4 lg:w-5 lg:h-5 mr-2" />
                  Explore Destinations
                </Link>
                <Link
                  to="/packages"
                  className="inline-flex items-center justify-center px-4 lg:px-6 py-2.5 lg:py-3 bg-gradient-to-r from-green-500 to-teal-600 text-white rounded-lg lg:rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-300 font-medium text-sm lg:text-base"
                >
                  <Package className="w-4 h-4 lg:w-5 lg:h-5 mr-2" />
                  Browse Packages
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
      </div>
    </UserLayout>
  );
};

export default Favorites;