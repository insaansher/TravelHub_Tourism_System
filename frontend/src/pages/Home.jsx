import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { MapPin, Star, Clock, Users } from 'lucide-react';
import DestinationModal from '../components/DestinationModal';

const Home = () => {
  const [destinations, setDestinations] = useState([]);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDestination, setSelectedDestination] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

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
    const fetchData = async () => {
      try {
        const [destRes, packRes] = await Promise.all([
          axios.get('/api/destinations'),
          axios.get('/api/packages')
        ]);
        setDestinations(destRes.data.slice(0, 3)); // Show first 3
        setPackages(packRes.data.slice(0, 3));
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const openDestinationModal = (destination) => {
    setSelectedDestination(destination);
    setIsModalOpen(true);
  };

  const closeDestinationModal = () => {
    setIsModalOpen(false);
    setSelectedDestination(null);
  };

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
    <div className="min-h-screen">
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
              <Star className="w-4 h-4 mr-2 text-yellow-300" />
              <span className="text-sm font-medium">Premium Travel Experiences</span>
            </div>

            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
              Discover Your
              <span className="block bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                Next Adventure
              </span>
            </h1>

            <p className="text-xl md:text-2xl mb-12 text-blue-100 max-w-3xl mx-auto leading-relaxed">
              Explore breathtaking destinations and create unforgettable memories with our curated travel packages designed for every traveler.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link
                to="/packages"
                className="group bg-white text-gray-900 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-gray-50 transition-all duration-300 transform hover:scale-105 hover:shadow-2xl flex items-center"
              >
                <MapPin className="w-5 h-5 mr-2" />
                Start Exploring
              </Link>

              <Link
                to="/destinations"
                className="group border-2 border-white/30 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-white/10 hover:border-white/50 transition-all duration-300 backdrop-blur-sm"
              >
                View Destinations
              </Link>
            </div>
          </div>
        </div>

        {/* Floating Elements */}
        <div className="absolute top-20 left-10 w-20 h-20 bg-white/10 rounded-full blur-xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-32 h-32 bg-yellow-300/20 rounded-full blur-2xl animate-pulse delay-1000"></div>
      </section>

      {/* Featured Destinations */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-blue-100 text-blue-800 mb-4">
              <MapPin className="w-4 h-4 mr-2" />
              <span className="text-sm font-medium">Explore the World</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Featured Destinations
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Discover breathtaking locations that will create unforgettable memories for your next journey.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {destinations.map((destination, index) => (
              <div
                key={destination._id}
                onClick={() => openDestinationModal(destination)}
                className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl overflow-hidden transform hover:-translate-y-2 transition-all duration-300 border border-gray-100 cursor-pointer"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <div className="relative overflow-hidden">
                  <img
                    src={getImageUrl(destination.image)}
                    alt={destination.title}
                    className="w-full h-56 object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full p-2">
                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex items-center mb-3">
                    <MapPin className="w-4 h-4 text-blue-500 mr-2" />
                    <span className="text-sm text-gray-500 font-medium">{destination.location}</span>
                  </div>

                  <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">
                    {destination.title}
                  </h3>

                  <p className="text-gray-600 mb-4 line-clamp-3">
                    {destination.description.substring(0, 120)}...
                  </p>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {destination.attractions.slice(0, 3).map((attraction, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium"
                      >
                        {attraction}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link
              to="/destinations"
              className="group inline-flex items-center bg-gradient-to-r from-blue-600 to-teal-500 text-white px-8 py-4 rounded-xl font-semibold hover:from-blue-700 hover:to-teal-600 transition-all duration-300 transform hover:scale-105 hover:shadow-xl"
            >
              <MapPin className="w-5 h-5 mr-2" />
              View All Destinations
              <div className="ml-2 transform group-hover:translate-x-1 transition-transform">→</div>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Destination Spotlight */}
      {destinations.length > 0 && (
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-purple-100 to-pink-100 text-purple-800 mb-4">
                <Star className="w-4 h-4 mr-2" />
                <span className="text-sm font-medium">Destination Spotlight</span>
              </div>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                Discover Our Top Destination
              </h2>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                Experience the magic of our most popular destination, where unforgettable adventures await.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              {/* Left Column - Destination Image */}
              <div className="relative group">
                <div className="relative overflow-hidden rounded-3xl shadow-2xl">
                  <img
                    src={getImageUrl(destinations[0].image)}
                    alt={destinations[0].title}
                    className="w-full h-96 lg:h-[500px] object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                  {/* Floating Badge */}
                  <div className="absolute top-6 left-6 bg-white/95 backdrop-blur-sm rounded-2xl px-4 py-2 shadow-lg">
                    <div className="flex items-center">
                      <Star className="w-4 h-4 text-yellow-500 fill-current mr-2" />
                      <span className="text-sm font-bold text-gray-900">Top Rated</span>
                    </div>
                  </div>

                  {/* Location Badge */}
                  <div className="absolute bottom-6 left-6 bg-black/70 backdrop-blur-sm rounded-xl px-4 py-2">
                    <div className="flex items-center text-white">
                      <MapPin className="w-4 h-4 mr-2" />
                      <span className="text-sm font-medium">{destinations[0].location}</span>
                    </div>
                  </div>
                </div>

                {/* Decorative Elements */}
                <div className="absolute -top-4 -right-4 w-24 h-24 bg-gradient-to-br from-blue-400 to-teal-500 rounded-full opacity-20 animate-pulse"></div>
                <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full opacity-10 animate-pulse delay-1000"></div>
              </div>

              {/* Right Column - Destination Details */}
              <div className="space-y-8">
                <div>
                  <h3 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                    {destinations[0].title}
                  </h3>
                  <p className="text-lg text-gray-600 leading-relaxed mb-6">
                    {destinations[0].description}
                  </p>

                  {/* Attractions */}
                  <div className="mb-8">
                    <h4 className="text-xl font-semibold text-gray-900 mb-4">Popular Attractions</h4>
                    <div className="flex flex-wrap gap-3">
                      {destinations[0].attractions.slice(0, 4).map((attraction, idx) => (
                        <span
                          key={idx}
                          className="px-4 py-2 bg-gradient-to-r from-blue-50 to-teal-50 text-blue-700 rounded-full text-sm font-medium border border-blue-100"
                        >
                          {attraction}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link
                    to={`/booking/${destinations[0]._id}`}
                    className="group flex-1 bg-gradient-to-r from-blue-600 to-teal-500 text-white py-4 px-8 rounded-2xl font-semibold hover:from-blue-700 hover:to-teal-600 transition-all duration-300 transform hover:scale-105 hover:shadow-xl flex items-center justify-center shadow-lg"
                  >
                    <Users className="w-5 h-5 mr-2" />
                    Book Now
                    <div className="ml-2 transform group-hover:translate-x-1 transition-transform">→</div>
                  </Link>

                  <Link
                    to="/destinations"
                    className="group flex-1 border-2 border-gray-300 text-gray-700 py-4 px-8 rounded-2xl font-semibold hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50 transition-all duration-300 flex items-center justify-center"
                  >
                    <MapPin className="w-5 h-5 mr-2" />
                    View Details
                  </Link>
                </div>

                {/* Additional Info */}
                <div className="grid grid-cols-2 gap-6 pt-6 border-t border-gray-200">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600 mb-1">
                      {destinations[0].attractions?.length || 0}
                    </div>
                    <div className="text-sm text-gray-600">Attractions</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-teal-600 mb-1">
                      4.8
                    </div>
                    <div className="text-sm text-gray-600">Rating</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Featured Packages */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-teal-100 text-teal-800 mb-4">
              <Users className="w-4 h-4 mr-2" />
              <span className="text-sm font-medium">Curated Experiences</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Popular Packages
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Choose from our handpicked travel packages designed to offer the best experiences at great value.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {packages.map((pkg, index) => (
              <div
                key={pkg._id}
                className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl overflow-hidden transform hover:-translate-y-2 transition-all duration-300 border border-gray-100"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <div className="relative overflow-hidden">
                  <img
                    src={getImageUrl(pkg.image)}
                    alt={pkg.title}
                    className="w-full h-56 object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                  {/* Price Badge */}
                  <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm rounded-xl px-3 py-2 shadow-lg">
                    <div className="text-2xl font-bold text-teal-600">${pkg.price}</div>
                  </div>

                  {/* Duration Badge */}
                  <div className="absolute bottom-4 left-4 bg-black/70 backdrop-blur-sm rounded-lg px-3 py-1">
                    <div className="flex items-center text-white text-sm">
                      <Clock className="w-3 h-3 mr-1" />
                      {pkg.duration}
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-teal-600 transition-colors">
                    {pkg.title}
                  </h3>

                  <p className="text-gray-600 mb-6 line-clamp-3">
                    {pkg.description.substring(0, 120)}...
                  </p>

                  <Link
                    to={`/booking/${pkg._id}`}
                    className="group/btn w-full bg-gradient-to-r from-teal-500 to-blue-500 text-white py-3 px-6 rounded-xl font-semibold hover:from-teal-600 hover:to-blue-600 transition-all duration-300 transform hover:scale-105 flex items-center justify-center shadow-lg hover:shadow-xl"
                  >
                    <Users className="w-4 h-4 mr-2" />
                    Book Now
                    <div className="ml-2 transform group-hover/btn:translate-x-1 transition-transform">→</div>
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link
              to="/packages"
              className="group inline-flex items-center bg-gradient-to-r from-teal-500 to-blue-500 text-white px-8 py-4 rounded-xl font-semibold hover:from-teal-600 hover:to-blue-600 transition-all duration-300 transform hover:scale-105 hover:shadow-xl"
            >
              <Users className="w-5 h-5 mr-2" />
              View All Packages
              <div className="ml-2 transform group-hover:translate-x-1 transition-transform">→</div>
            </Link>
          </div>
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

export default Home;