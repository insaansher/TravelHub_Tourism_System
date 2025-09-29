import { useState } from 'react';
import { X, MapPin, Star, Clock, Users, Camera, Award } from 'lucide-react';

const DestinationModal = ({ destination, isOpen, onClose, getImageUrl }) => {
  if (!isOpen || !destination) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      ></div>

      {/* Modal Content */}
      <div className="relative bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 z-10 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors duration-300 shadow-lg"
        >
          <X className="w-5 h-5 text-gray-600" />
        </button>

        {/* Hero Image */}
        <div className="relative h-80 md:h-96 overflow-hidden">
          <img
            src={getImageUrl(destination.image)}
            alt={destination.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>

          {/* Overlay Content */}
          <div className="absolute bottom-6 left-6 right-6 text-white">
            <div className="flex items-center mb-2">
              <MapPin className="w-5 h-5 mr-2" />
              <span className="text-sm font-medium">{destination.location}</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-2">{destination.title}</h2>
            <div className="flex items-center space-x-4">
              <div className="flex items-center">
                <Star className="w-4 h-4 text-yellow-400 fill-current mr-1" />
                <span className="text-sm font-medium">4.8 (2.3k reviews)</span>
              </div>
              <div className="flex items-center">
                <Camera className="w-4 h-4 mr-1" />
                <span className="text-sm">{destination.attractions?.length || 0} attractions</span>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-8 max-h-[calc(90vh-320px)] overflow-y-auto">
          {/* Description */}
          <div className="mb-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">About This Destination</h3>
            <p className="text-gray-600 leading-relaxed text-lg">
              {destination.description}
            </p>
          </div>

          {/* Attractions */}
          <div className="mb-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
              <Award className="w-6 h-6 mr-2 text-blue-500" />
              Popular Attractions
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {destination.attractions?.map((attraction, idx) => (
                <div
                  key={idx}
                  className="flex items-center p-4 bg-gradient-to-r from-blue-50 to-teal-50 rounded-xl border border-blue-100"
                >
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center mr-3">
                    <span className="text-white text-sm font-bold">{idx + 1}</span>
                  </div>
                  <span className="text-gray-800 font-medium">{attraction}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <div className="text-2xl font-bold text-blue-600 mb-1">
                {destination.attractions?.length || 0}
              </div>
              <div className="text-sm text-gray-600">Attractions</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <div className="text-2xl font-bold text-teal-600 mb-1">4.8</div>
              <div className="text-sm text-gray-600">Rating</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <div className="text-2xl font-bold text-purple-600 mb-1">2.3k</div>
              <div className="text-sm text-gray-600">Reviews</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <div className="text-2xl font-bold text-green-600 mb-1">95%</div>
              <div className="text-sm text-gray-600">Satisfaction</div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <button className="flex-1 bg-gradient-to-r from-blue-600 to-teal-500 text-white py-4 px-8 rounded-2xl font-semibold hover:from-blue-700 hover:to-teal-600 transition-all duration-300 transform hover:scale-105 flex items-center justify-center shadow-lg">
              <Users className="w-5 h-5 mr-2" />
              Book a Trip
            </button>
            <button className="flex-1 border-2 border-gray-300 text-gray-700 py-4 px-8 rounded-2xl font-semibold hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50 transition-all duration-300 flex items-center justify-center">
              <MapPin className="w-5 h-5 mr-2" />
              View on Map
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DestinationModal;
