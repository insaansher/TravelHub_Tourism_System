import { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, MapPin, Star, Filter, Globe, Compass, Heart } from 'lucide-react';
import DestinationModal from '../components/DestinationModal';
import toast from 'react-hot-toast';
import { addNotification } from '../utils/notifications';

const Destinations = () => {
  const [destinations, setDestinations] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedDestination, setSelectedDestination] = useState(null);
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
    const fetchDestinations = async () => {
      try {
        const res = await axios.get('/api/destinations');
        setDestinations(res.data);
      } catch (error) {
        console.error('Error fetching destinations:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDestinations();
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

  const openDestinationModal = (destination) => {
    setSelectedDestination(destination);
    setIsModalOpen(true);
  };

  const closeDestinationModal = () => {
    setIsModalOpen(false);
    setSelectedDestination(null);
  };

  const toggleFavorite = (e, destination) => {
    e.stopPropagation(); // Prevent opening modal when clicking favorite button
    e.preventDefault(); // Additional prevention

    const isFavorited = favorites.some(fav => fav.id === destination._id && fav.type === 'destination');

    if (isFavorited) {
      const updatedFavorites = favorites.filter(fav => !(fav.id === destination._id && fav.type === 'destination'));
      setFavorites(updatedFavorites);
      localStorage.setItem('user-favorites', JSON.stringify(updatedFavorites));
      toast.success('Removed from favorites');
    } else {
      const newFavorite = {
        id: destination._id,
        type: 'destination',
        title: destination.title,
        description: destination.description,
        image: getImageUrl(destination.image),
        rating: 4.8,
        location: destination.location,
        addedDate: new Date(),
        tags: destination.attractions.slice(0, 3)
      };
      const updatedFavorites = [...favorites, newFavorite];
      setFavorites(updatedFavorites);
      localStorage.setItem('user-favorites', JSON.stringify(updatedFavorites));
      toast.success('Added to favorites');
      addNotification('Destination Added to Favorites', `${destination.title} has been added to your favorites!`, 'favorite');
    }
  };

  const isFavorited = (destinationId) => {
    return favorites.some(fav => fav.id === destinationId && fav.type === 'destination');
  };

  const filteredDestinations = destinations.filter(dest =>
    dest.title.toLowerCase().includes(search.toLowerCase()) ||
    dest.location.toLowerCase().includes(search.toLowerCase())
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
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-purple-600 to-teal-500 text-white">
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
              <Globe className="w-4 h-4 mr-2 text-yellow-300" />
              <span className="text-sm font-medium">Explore the World</span>
            </div>

            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
              Discover Amazing
              <span className="block bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                Destinations
              </span>
            </h1>

            <p className="text-xl md:text-2xl mb-12 text-blue-100 max-w-3xl mx-auto leading-relaxed">
              Find your perfect destination from our curated collection of breathtaking locations around the globe.
            </p>

            {/* Enhanced Search Bar */}
            <div className="max-w-2xl mx-auto mb-8">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
                  <Search className="h-6 w-6 text-white/70" />
                </div>
                <input
                  type="text"
                  placeholder="Search destinations by name or location..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="block w-full pl-14 pr-6 py-5 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl text-white placeholder-white/70 focus:ring-4 focus:ring-white/20 focus:border-white/40 transition-all duration-300 text-lg"
                />
                <div className="absolute inset-y-0 right-0 pr-6 flex items-center">
                  <Filter className="h-6 w-6 text-white/70" />
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                <div className="text-3xl font-bold mb-2">{destinations.length}</div>
                <div className="text-blue-100">Destinations</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                <div className="text-3xl font-bold mb-2">
                  {destinations.reduce((acc, dest) => acc + dest.attractions.length, 0)}
                </div>
                <div className="text-blue-100">Attractions</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                <div className="text-3xl font-bold mb-2">4.8</div>
                <div className="text-blue-100">Avg Rating</div>
              </div>
            </div>
          </div>
        </div>

        {/* Floating Elements */}
        <div className="absolute top-20 left-10 w-20 h-20 bg-white/10 rounded-full blur-xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-32 h-32 bg-yellow-300/20 rounded-full blur-2xl animate-pulse delay-1000"></div>
      </section>

      {/* Destinations Grid */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filteredDestinations.length === 0 ? (
            <div className="text-center py-16">
              <div className="bg-white/50 backdrop-blur-sm rounded-3xl p-12 max-w-md mx-auto border border-white/20">
                <Compass className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                <h3 className="text-xl font-medium text-gray-900 mb-2">No destinations found</h3>
                <p className="text-gray-500">Try adjusting your search terms</p>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-12">
                <div className="flex items-center space-x-4">
                  <div className="inline-flex items-center px-4 py-2 rounded-full bg-white shadow-lg border border-gray-100">
                    <MapPin className="w-4 h-4 mr-2 text-blue-500" />
                    <span className="text-sm font-medium text-gray-700">
                      {filteredDestinations.length} destination{filteredDestinations.length !== 1 ? 's' : ''}
                      {search && ` for "${search}"`}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredDestinations.map((destination, index) => (
                  <div
                    key={destination._id}
                    onClick={() => openDestinationModal(destination)}
                    className="group bg-white rounded-3xl shadow-lg hover:shadow-2xl overflow-hidden transform hover:-translate-y-3 transition-all duration-500 border border-gray-100 cursor-pointer"
                    style={{ animationDelay: `${index * 150}ms` }}
                  >
                    <div className="relative overflow-hidden">
                      <img
                        src={getImageUrl(destination.image)}
                        alt={destination.title}
                        className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                      {/* Rating Badge */}
                      <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm rounded-2xl px-4 py-2 shadow-lg">
                        <div className="flex items-center">
                          <Star className="w-4 h-4 text-yellow-500 fill-current mr-1" />
                          <span className="text-sm font-bold text-gray-900">4.8</span>
                        </div>
                      </div>

                      {/* Favorite Button */}
                      <button
                        type="button"
                        onClick={(e) => toggleFavorite(e, destination)}
                        className="absolute top-4 left-4 p-2 bg-white/95 backdrop-blur-sm rounded-2xl shadow-lg hover:scale-110 transition-all duration-300 z-10"
                      >
                        <Heart
                          className={`w-5 h-5 transition-colors duration-300 ${
                            isFavorited(destination._id)
                              ? 'text-red-500 fill-current'
                              : 'text-gray-600 hover:text-red-500'
                          }`}
                        />
                      </button>

                      {/* Location Badge */}
                      <div className="absolute bottom-4 left-4 bg-black/70 backdrop-blur-sm rounded-xl px-4 py-2">
                        <div className="flex items-center text-white text-sm">
                          <MapPin className="w-4 h-4 mr-2" />
                          {destination.location}
                        </div>
                      </div>

                      {/* Hover Overlay */}
                      <div className="absolute inset-0 bg-blue-600/0 group-hover:bg-blue-600/10 transition-colors duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                        <div className="bg-white/95 backdrop-blur-sm rounded-full p-4 transform scale-0 group-hover:scale-100 transition-transform duration-300">
                          <Compass className="w-6 h-6 text-blue-600" />
                        </div>
                      </div>
                    </div>

                    <div className="p-6">
                      <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors duration-300">
                        {destination.title}
                      </h3>

                      <p className="text-gray-600 mb-6 line-clamp-3 leading-relaxed">
                        {destination.description}
                      </p>

                      <div className="flex flex-wrap gap-2 mb-6">
                        {destination.attractions.slice(0, 3).map((attraction, idx) => (
                          <span
                            key={idx}
                            className="px-3 py-1 bg-gradient-to-r from-blue-50 to-teal-50 text-blue-700 rounded-full text-sm font-medium border border-blue-100"
                          >
                            {attraction}
                          </span>
                        ))}
                        {destination.attractions.length > 3 && (
                          <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm font-medium">
                            +{destination.attractions.length - 3} more
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                        <div className="flex items-center text-sm text-gray-500">
                          <Compass className="w-4 h-4 mr-1" />
                          {destination.attractions.length} attractions
                        </div>
                        <div className="text-blue-600 hover:text-blue-700 font-semibold text-sm transition-colors group-hover:translate-x-1 transform duration-300">
                          View Details →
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

      {/* Destination Modal */}
      <DestinationModal
        destination={selectedDestination}
        isOpen={isModalOpen}
        onClose={closeDestinationModal}
        getImageUrl={getImageUrl}
      />
    </div>
  );
};

export default Destinations;