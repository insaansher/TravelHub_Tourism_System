import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { X, MapPin, Star, Clock, Users, Calendar, Award, CheckCircle, CreditCard, User, Mail, Phone, LogIn } from 'lucide-react';
import toast from 'react-hot-toast';

const PackageModal = ({ package: pkg, isOpen, onClose, getImageUrl }) => {
  const [bookingStep, setBookingStep] = useState('details'); // 'details', 'form', 'confirm'
  const [bookingData, setBookingData] = useState({
    name: '',
    email: '',
    phone: '',
    travelers: 1,
    travelDate: '',
    specialRequests: '',
    packageType: 'Standard'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsAuthenticated(!!token);
  }, []);

  if (!isOpen || !pkg) return null;

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Please log in to make a booking.');
        navigate('/login');
        return;
      }

      // Validate required fields
      if (!bookingData.name || !bookingData.email || !bookingData.phone || !bookingData.travelDate) {
        toast.error('Please fill in all required fields.');
        setIsSubmitting(false);
        return;
      }

      // Validate travel date is in the future
      const travelDate = new Date(bookingData.travelDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (travelDate < today) {
        toast.error('Travel date must be in the future.');
        setIsSubmitting(false);
        return;
      }

      const bookingPayload = {
        packageId: String(pkg._id),
        packageTitle: pkg.title,
        name: bookingData.name,
        email: bookingData.email,
        phone: bookingData.phone,
        travelers: Number(bookingData.travelers),
        travelDate: travelDate.toISOString(),
        packageType: bookingData.packageType,
        totalPrice: Number(pkg.price * bookingData.travelers + (bookingData.packageType === 'Premium' ? 200 : bookingData.packageType === 'Luxury' ? 500 : 0)),
        specialRequests: bookingData.specialRequests || ''
      };

      console.log('Package data:', { id: pkg._id, title: pkg.title, price: pkg.price });
      console.log('Package data:', { id: pkg._id, title: pkg.title, price: pkg.price });
      console.log('Sending booking payload:', bookingPayload);

      const response = await axios.post('/api/bookings', bookingPayload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Booking submitted successfully! We will contact you soon.');
      setBookingStep('confirm');
    } catch (error) {
      console.error('Booking error:', error);
      console.error('Error response:', error.response);
      console.error('Error status:', error.response?.status);
      console.error('Error data:', error.response?.data);

      if (error.response?.status === 401) {
        toast.error('Please log in to make a booking.');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
      } else if (error.response?.status === 403) {
        toast.error('Only travelers can make bookings. Please log in with a traveler account.');
        navigate('/login');
      } else if (error.response?.data?.error) {
        toast.error(`Booking failed: ${error.response.data.error}`);
      } else {
        toast.error('Failed to submit booking. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetModal = () => {
    setBookingStep('details');
    setBookingData({
      name: '',
      email: '',
      phone: '',
      travelers: 1,
      travelDate: '',
      specialRequests: '',
      packageType: 'Standard'
    });
  };

  const handleClose = () => {
    resetModal();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-md"
        onClick={handleClose}
      ></div>

      {/* Modal Content */}
      <div className="relative bg-white rounded-3xl shadow-2xl max-w-5xl w-full max-h-[95vh] overflow-hidden">
        {/* Header with Image */}
        <div className="relative h-72 md:h-80 overflow-hidden rounded-t-3xl">
          <img
            src={getImageUrl(pkg.image)}
            alt={pkg.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>

          {/* Close Button */}
          <button
            onClick={handleClose}
            className="absolute top-6 right-6 z-10 w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-white/30 transition-colors duration-300 shadow-lg"
          >
            <X className="w-6 h-6 text-white" />
          </button>

          {/* Header Content */}
          <div className="absolute bottom-6 left-6 right-6 text-white">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3">
                <div className="bg-white/20 backdrop-blur-sm rounded-full px-3 py-1 flex items-center">
                  <Star className="w-4 h-4 text-yellow-400 fill-current mr-1" />
                  <span className="text-sm font-medium">4.9</span>
                </div>
                <div className="bg-white/20 backdrop-blur-sm rounded-full px-3 py-1 flex items-center">
                  <Clock className="w-4 h-4 mr-1" />
                  <span className="text-sm">{pkg.duration}</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold">${pkg.price}</div>
                <div className="text-sm opacity-90">per person</div>
              </div>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-2">{pkg.title}</h2>
            <div className="flex items-center text-sm opacity-90">
              <MapPin className="w-4 h-4 mr-1" />
              <span>Amazing destination with unforgettable experiences</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-8 max-h-[calc(95vh-320px)] overflow-y-auto">
          {bookingStep === 'details' && (
            <>
              {/* Package Overview */}
              <div className="mb-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Package Overview</h3>
                <p className="text-gray-600 leading-relaxed text-lg">
                  {pkg.description}
                </p>
              </div>

              {/* Key Features */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                <div>
                  <h4 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                    <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                    What's Included
                  </h4>
                  <div className="space-y-3">
                    {[
                      'Premium accommodation with breakfast',
                      'Guided tours and cultural experiences',
                      'All transportation within itinerary',
                      'Professional English-speaking guide',
                      'Travel insurance included',
                      '24/7 customer support'
                    ].map((item, idx) => (
                      <div key={idx} className="flex items-center text-gray-600">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                    <Award className="w-5 h-5 text-blue-500 mr-2" />
                    Package Details
                  </h4>
                  <div className="space-y-4">
                    <div className="bg-gradient-to-r from-blue-50 to-teal-50 p-4 rounded-xl">
                      <div className="font-semibold text-blue-900">Duration</div>
                      <div className="text-blue-700 text-lg">{pkg.duration}</div>
                    </div>
                    <div className="bg-gradient-to-r from-teal-50 to-green-50 p-4 rounded-xl">
                      <div className="font-semibold text-teal-900">Best Time</div>
                      <div className="text-teal-700 text-lg">March - October</div>
                    </div>
                    <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-4 rounded-xl">
                      <div className="font-semibold text-purple-900">Group Size</div>
                      <div className="text-purple-700 text-lg">8-15 people</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4">
                {isAuthenticated ? (
                  <button
                    onClick={() => setBookingStep('form')}
                    className="flex-1 bg-gradient-to-r from-teal-500 to-blue-500 text-white py-4 px-8 rounded-2xl font-semibold hover:from-teal-600 hover:to-blue-600 transition-all duration-300 transform hover:scale-105 flex items-center justify-center shadow-lg"
                  >
                    <Users className="w-5 h-5 mr-2" />
                    Book This Package
                  </button>
                ) : (
                  <button
                    onClick={() => navigate('/login')}
                    className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 text-white py-4 px-8 rounded-2xl font-semibold hover:from-orange-600 hover:to-red-600 transition-all duration-300 transform hover:scale-105 flex items-center justify-center shadow-lg"
                  >
                    <LogIn className="w-5 h-5 mr-2" />
                    Login to Book
                  </button>
                )}
                <Link
                  to={`/booking/${pkg._id}`}
                  className="flex-1 border-2 border-gray-300 text-gray-700 py-4 px-8 rounded-2xl font-semibold hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50 transition-all duration-300 flex items-center justify-center"
                >
                  <Calendar className="w-5 h-5 mr-2" />
                  View Details
                </Link>
              </div>
            </>
          )}

          {bookingStep === 'form' && (
            <>
              {/* Booking Form */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold text-gray-900">Complete Your Booking</h3>
                  <button
                    onClick={() => setBookingStep('details')}
                    className="text-blue-600 hover:text-blue-700 font-medium"
                  >
                    ← Back to Details
                  </button>
                </div>

                <form onSubmit={handleBookingSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Full Name *
                      </label>
                      <div className="relative">
                        <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                        <input
                          type="text"
                          required
                          value={bookingData.name}
                          onChange={(e) => setBookingData({...bookingData, name: e.target.value})}
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                          placeholder="Enter your full name"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email Address *
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                        <input
                          type="email"
                          required
                          value={bookingData.email}
                          onChange={(e) => setBookingData({...bookingData, email: e.target.value})}
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                          placeholder="Enter your email"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Phone Number *
                      </label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                        <input
                          type="tel"
                          required
                          value={bookingData.phone}
                          onChange={(e) => setBookingData({...bookingData, phone: e.target.value})}
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                          placeholder="Enter your phone number"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Number of Travelers *
                      </label>
                      <select
                        required
                        value={bookingData.travelers}
                        onChange={(e) => setBookingData({...bookingData, travelers: parseInt(e.target.value)})}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      >
                        {[1,2,3,4,5,6,7,8,9,10].map(num => (
                          <option key={num} value={num}>{num} {num === 1 ? 'Traveler' : 'Travelers'}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Travel Date *
                      </label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                        <input
                          type="date"
                          required
                          value={bookingData.travelDate}
                          onChange={(e) => setBookingData({...bookingData, travelDate: e.target.value})}
                          min={new Date().toISOString().split('T')[0]}
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Package Type
                      </label>
                      <select
                        value={bookingData.packageType}
                        onChange={(e) => setBookingData({...bookingData, packageType: e.target.value})}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      >
                        <option value="Standard">Standard Package</option>
                        <option value="Premium">Premium Package (+$200)</option>
                        <option value="Luxury">Luxury Package (+$500)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Special Requests (Optional)
                    </label>
                    <textarea
                      value={bookingData.specialRequests}
                      onChange={(e) => setBookingData({...bookingData, specialRequests: e.target.value})}
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
                      placeholder="Any special requirements or requests..."
                    />
                  </div>

                  {/* Price Summary */}
                  <div className="bg-gradient-to-r from-gray-50 to-blue-50 p-6 rounded-2xl border border-gray-200">
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">Booking Summary</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Package Price (x{bookingData.travelers})</span>
                        <span>${pkg.price * bookingData.travelers}</span>
                      </div>
                      {bookingData.packageType !== 'Standard' && (
                        <div className="flex justify-between">
                          <span>{bookingData.packageType} Upgrade</span>
                          <span>${bookingData.packageType === 'Premium' ? 200 : 500}</span>
                        </div>
                      )}
                      <div className="border-t border-gray-300 pt-2 flex justify-between font-semibold text-lg">
                        <span>Total Amount</span>
                        <span className="text-blue-600">
                          ${pkg.price * bookingData.travelers + (bookingData.packageType === 'Premium' ? 200 : bookingData.packageType === 'Luxury' ? 500 : 0)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-gradient-to-r from-green-500 to-teal-500 text-white py-4 px-8 rounded-2xl font-semibold hover:from-green-600 hover:to-teal-600 transition-all duration-300 transform hover:scale-105 flex items-center justify-center shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2"></div>
                        Processing...
                      </>
                    ) : (
                      <>
                        <CreditCard className="w-5 h-5 mr-2" />
                        Complete Booking
                      </>
                    )}
                  </button>
                </form>
              </div>
            </>
          )}

          {bookingStep === 'confirm' && (
            <>
              {/* Booking Confirmation */}
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="w-10 h-10 text-green-600" />
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-4">Booking Confirmed!</h3>
                <p className="text-lg text-gray-600 mb-6">
                  Thank you for booking with us. Your booking has been submitted successfully.
                </p>
                <div className="bg-gradient-to-r from-blue-50 to-teal-50 p-6 rounded-2xl mb-6">
                  <h4 className="font-semibold text-gray-900 mb-2">Booking Details</h4>
                  <p className="text-gray-600">Package: {pkg.title}</p>
                  <p className="text-gray-600">Travelers: {bookingData.travelers}</p>
                  <p className="text-gray-600">Date: {bookingData.travelDate}</p>
                  <p className="text-gray-600 font-semibold">
                    Total: ${pkg.price * bookingData.travelers + (bookingData.packageType === 'Premium' ? 200 : bookingData.packageType === 'Luxury' ? 500 : 0)}
                  </p>
                </div>
                <p className="text-sm text-gray-500 mb-6">
                  You will receive a confirmation email shortly with all the details and next steps.
                </p>
                <button
                  onClick={handleClose}
                  className="bg-gradient-to-r from-blue-500 to-teal-500 text-white py-3 px-8 rounded-xl font-semibold hover:from-blue-600 hover:to-teal-600 transition-all duration-300"
                >
                  Close
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default PackageModal;