import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { MapPin, Phone, Mail, Facebook, Twitter, Instagram, Youtube } from 'lucide-react';

const Footer = () => {
  const [topDestinations, setTopDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    const fetchTopDestinations = async () => {
      try {
        const response = await axios.get('/api/destinations');
        // Get top 5 destinations
        setTopDestinations(response.data.slice(0, 5));
      } catch (error) {
        console.error('Error fetching destinations:', error);
        // Fallback to hardcoded destinations if API fails
        setTopDestinations([
          { _id: '1', title: 'Bali, Indonesia' },
          { _id: '2', title: 'Paris, France' },
          { _id: '3', title: 'Tokyo, Japan' },
          { _id: '4', title: 'Dubai, UAE' },
          { _id: '5', title: 'Santorini, Greece' }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchTopDestinations();
  }, []);

  return (
    <footer className="bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* Pages Column */}
          <div className="space-y-6">
            <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-teal-400 bg-clip-text text-transparent">
              Pages
            </h3>
            <div className="space-y-3">
              <Link
                to="/"
                className="block text-gray-300 hover:text-white transition-colors duration-300 hover:translate-x-1 transform"
              >
                Home
              </Link>
              <Link
                to="/destinations"
                className="block text-gray-300 hover:text-white transition-colors duration-300 hover:translate-x-1 transform"
              >
                Destinations
              </Link>
              <Link
                to="/packages"
                className="block text-gray-300 hover:text-white transition-colors duration-300 hover:translate-x-1 transform"
              >
                Packages
              </Link>
              <Link
                to="/dashboard"
                className="block text-gray-300 hover:text-white transition-colors duration-300 hover:translate-x-1 transform"
              >
                Dashboard
              </Link>
            </div>
          </div>

          {/* Top Destinations Column */}
          <div className="space-y-6">
            <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-teal-400 bg-clip-text text-transparent">
              Top Destinations
            </h3>
            <div className="space-y-3">
              {loading ? (
                // Loading skeleton
                Array.from({ length: 5 }).map((_, index) => (
                  <div key={index} className="animate-pulse">
                    <div className="h-4 bg-gray-700 rounded w-32"></div>
                  </div>
                ))
              ) : (
                topDestinations.map((destination) => (
                  <Link
                    key={destination._id}
                    to="/destinations"
                    className="block text-gray-300 hover:text-white transition-colors duration-300 hover:translate-x-1 transform"
                  >
                    {destination.title}
                  </Link>
                ))
              )}
            </div>
          </div>

          {/* Contact Details Column */}
          <div className="space-y-6">
            <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-teal-400 bg-clip-text text-transparent">
              Contact Details
            </h3>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <MapPin className="w-5 h-5 text-blue-400 mt-1 flex-shrink-0" />
                <div className="text-gray-300">
                  <p className="font-medium">Address</p>
                  <p className="text-sm">123 Travel Street<br />Adventure City, AC 12345</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Phone className="w-5 h-5 text-blue-400 flex-shrink-0" />
                <div className="text-gray-300">
                  <p className="font-medium">Phone</p>
                  <p className="text-sm">+1 (555) 123-4567</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Mail className="w-5 h-5 text-blue-400 flex-shrink-0" />
                <div className="text-gray-300">
                  <p className="font-medium">Email</p>
                  <p className="text-sm">info@travelcompany.com</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Footer with Copyright and Social Media */}
      <div className="border-t border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            {/* Copyright */}
            <div className="text-gray-400 text-sm">
              © {currentYear} Travel Company. All rights reserved.
            </div>

            {/* Social Media Icons */}
            <div className="flex space-x-4">
              <a
                href="#"
                className="w-10 h-10 bg-gray-700 hover:bg-blue-600 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-lg"
                aria-label="Facebook"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 bg-gray-700 hover:bg-blue-400 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-lg"
                aria-label="Twitter"
              >
                <Twitter className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 bg-gray-700 hover:bg-pink-600 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-lg"
                aria-label="Instagram"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 bg-gray-700 hover:bg-red-600 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-lg"
                aria-label="YouTube"
              >
                <Youtube className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;