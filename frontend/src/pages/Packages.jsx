import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Search, Star, Clock, Users, MapPin, Calendar, Package, TrendingUp, Heart } from 'lucide-react';
import PackageModal from '../components/PackageModal';
import toast from 'react-hot-toast';
import { addNotification } from '../utils/notifications';

const Packages = () => {
  const [packages, setPackages] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem('user-favorites');
    return saved ? JSON.parse(saved) : [];
  });

  // Helper function to get full image URL
  const getImageUrl = (imagePath) => {
    if (!imagePath) return '/placeholder.jpg';
    // If it's already a full URL, return as is
    if (imagePath.startsWith('http')) return imagePath;
    // Normalize path separators and construct the full URL
    const normalizedPath = imagePath.replace(/\\/g, '/');
    return `http://localhost:5000/${normalizedPath}`;
  };

  useEffect(() => {
    const fetchPackages = async () => {
      try {
        const res = await axios.get('/api/packages');
        setPackages(res.data);
      } catch (error) {
        console.error('Error fetching packages:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPackages();
  }, []);

  // Load favorites from localStorage on component mount
  useEffect(() => {
    const savedFavorites = localStorage.getItem('user-favorites');
    if (savedFavorites) {
      try {
        const parsedFavorites = JSON.parse(savedFavorites);
        setFavorites(parsedFavorites);
      } catch (error) {
        console.error('Error parsing favorites from localStorage:', error);
      }
    }
  }, []);

  const openPackageModal = (pkg) => {
    setSelectedPackage(pkg);
    setIsModalOpen(true);
  };

  const closePackageModal = () => {
    setIsModalOpen(false);
    setSelectedPackage(null);
  };

  const toggleFavorite = (e, pkg) => {
    e.stopPropagation(); // Prevent opening modal when clicking favorite button
    e.preventDefault(); // Additional prevention

    const isFavorited = favorites.some(fav => fav.id === pkg._id && fav.type === 'package');

    if (isFavorited) {
      const updatedFavorites = favorites.filter(fav => !(fav.id === pkg._id && fav.type === 'package'));
      setFavorites(updatedFavorites);
      localStorage.setItem('user-favorites', JSON.stringify(updatedFavorites));
      toast.success('Removed from favorites');
    } else {
      const newFavorite = {
        id: pkg._id,
        type: 'package',
        title: pkg.title,
        description: pkg.description,
        image: getImageUrl(pkg.image),
        rating: 4.9,
        duration: pkg.duration,
        price: pkg.price,
        addedDate: new Date(),
        tags: ['Adventure', 'Package']
      };
      const updatedFavorites = [...favorites, newFavorite];
      setFavorites(updatedFavorites);
      localStorage.setItem('user-favorites', JSON.stringify(updatedFavorites));
      toast.success('Added to favorites');
      addNotification('Package Added to Favorites', `${pkg.title} has been added to your favorites!`, 'favorite');
    }
  };

  const isFavorited = (packageId) => {
    return favorites.some(fav => fav.id === packageId && fav.type === 'package');
  };

  const filteredPackages = packages.filter(pkg =>
    pkg.title.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary border-t-transparent"></div>
          <div className="absolute inset-0 rounded-full border-4 border-secondary/20 animate-pulse"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Enhanced Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-teal-600 via-blue-600 to-purple-500 text-white">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            backgroundSize: '60px 60px'
          }}></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="text-center">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-8">
              <Package className="w-4 h-4 mr-2 text-yellow-300" />
              <span className="text-sm font-medium">Travel Packages</span>
            </div>

            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
              Find Your Perfect
              <span className="block bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                Journey
              </span>
            </h1>

            <p className="text-xl md:text-2xl mb-12 text-blue-100 max-w-3xl mx-auto leading-relaxed">
              Choose from our carefully crafted travel packages designed to offer exceptional experiences at great value.
            </p>

            {/* Enhanced Search Bar */}
            <div className="max-w-2xl mx-auto mb-8">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
                  <Search className="h-6 w-6 text-white/70" />
                </div>
                <input
                  type="text"
                  placeholder="Search packages by name..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="block w-full pl-14 pr-6 py-5 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl text-white placeholder-white/70 focus:ring-4 focus:ring-white/20 focus:border-white/40 transition-all duration-300 text-lg"
                />
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                <div className="text-3xl font-bold mb-2">{packages.length}</div>
                <div className="text-blue-100">Packages</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                <div className="text-3xl font-bold mb-2">
                  {packages.reduce((acc, pkg) => acc + pkg.price, 0) / packages.length || 0}
                </div>
                <div className="text-blue-100">Avg Price</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                <div className="text-3xl font-bold mb-2">4.9</div>
                <div className="text-blue-100">Avg Rating</div>
              </div>
            </div>
          </div>
        </div>

        {/* Floating Elements */}
        <div className="absolute top-20 left-10 w-20 h-20 bg-white/10 rounded-full blur-xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-32 h-32 bg-yellow-300/20 rounded-full blur-2xl animate-pulse delay-1000"></div>
      </section>

      {/* Packages Grid */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filteredPackages.length === 0 ? (
            <div className="text-center py-16">
              <div className="bg-white/50 backdrop-blur-sm rounded-3xl p-12 max-w-md mx-auto border border-white/20">
                <Package className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                <h3 className="text-xl font-medium text-gray-900 mb-2">No packages found</h3>
                <p className="text-gray-500">Try adjusting your search terms</p>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-12">
                <div className="flex items-center space-x-4">
                  <div className="inline-flex items-center px-4 py-2 rounded-full bg-white shadow-lg border border-gray-100">
                    <Package className="w-4 h-4 mr-2 text-teal-500" />
                    <span className="text-sm font-medium text-gray-700">
                      {filteredPackages.length} package{filteredPackages.length !== 1 ? 's' : ''}
                      {search && ` for "${search}"`}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredPackages.map((pkg, index) => (
                  <div
                    key={pkg._id}
                    onClick={() => openPackageModal(pkg)}
                    className="group bg-white rounded-3xl shadow-lg hover:shadow-2xl overflow-hidden transform hover:-translate-y-3 transition-all duration-500 border border-gray-100 cursor-pointer"
                    style={{ animationDelay: `${index * 150}ms` }}
                  >
                    <div className="relative overflow-hidden">
                      <img
                        src={getImageUrl(pkg.image)}
                        alt={pkg.title}
                        className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                      {/* Price Badge */}
                      <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm rounded-2xl px-4 py-3 shadow-xl">
                        <div className="text-center">
                          <div className="text-sm text-gray-500 font-medium">Starting from</div>
                          <div className="text-3xl font-bold text-teal-600">${pkg.price}</div>
                        </div>
                      </div>

                      {/* Duration Badge */}
                      <div className="absolute bottom-4 left-4 bg-black/70 backdrop-blur-sm rounded-xl px-4 py-2">
                        <div className="flex items-center text-white text-sm">
                          <Clock className="w-4 h-4 mr-2" />
                          {pkg.duration}
                        </div>
                      </div>

                      {/* Rating Badge */}
                      <div className="absolute top-4 left-4 bg-yellow-400/90 backdrop-blur-sm rounded-xl px-3 py-2">
                        <div className="flex items-center text-black">
                          <Star className="w-4 h-4 fill-current mr-1" />
                          <span className="font-semibold">4.9</span>
                        </div>
                      </div>

                      {/* Favorite Button */}
                      <button
                        type="button"
                        onClick={(e) => toggleFavorite(e, pkg)}
                        className="absolute top-4 right-20 p-2 bg-white/95 backdrop-blur-sm rounded-2xl shadow-lg hover:scale-110 transition-all duration-300 z-10"
                      >
                        <Heart
                          className={`w-5 h-5 transition-colors duration-300 ${
                            isFavorited(pkg._id)
                              ? 'text-red-500 fill-current'
                              : 'text-gray-600 hover:text-red-500'
                          }`}
                        />
                      </button>

                      {/* Hover Overlay */}
                      <div className="absolute inset-0 bg-teal-600/0 group-hover:bg-teal-600/10 transition-colors duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                        <div className="bg-white/95 backdrop-blur-sm rounded-full p-4 transform scale-0 group-hover:scale-100 transition-transform duration-300">
                          <Package className="w-6 h-6 text-teal-600" />
                        </div>
                      </div>
                    </div>

                    <div className="p-6">
                      <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-teal-600 transition-colors duration-300">
                        {pkg.title}
                      </h3>

                      <p className="text-gray-600 mb-6 line-clamp-3 leading-relaxed">
                        {pkg.description}
                      </p>

                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center text-sm text-gray-500">
                          <Calendar className="w-4 h-4 mr-1" />
                          Flexible dates
                        </div>
                        <div className="flex items-center text-sm text-gray-500">
                          <Users className="w-4 h-4 mr-1" />
                          Group tours
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                        <div className="text-teal-600 hover:text-teal-700 font-semibold text-sm transition-colors group-hover:translate-x-1 transform duration-300">
                          View Details →
                        </div>
                        <div className="text-sm text-gray-500">
                          Book now
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* Package Modal */}
      <PackageModal
        package={selectedPackage}
        isOpen={isModalOpen}
        onClose={closePackageModal}
        getImageUrl={getImageUrl}
      />
    </div>
  );
};

export default Packages;