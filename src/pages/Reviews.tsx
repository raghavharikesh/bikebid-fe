import React, { useState } from 'react';
import { Star, User, Calendar, ThumbsUp, Flag, Filter, Search } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns';

interface Review {
  id: string;
  sellerId: string;
  buyerId: string;
  buyer: {
    id: string;
    firstName: string;
    lastName: string;
    isVerified: boolean;
  };
  bikeId: string;
  bike: {
    make: string;
    model: string;
    year: number;
  };
  rating: number;
  comment: string;
  timestamp: Date;
  isVerified: boolean;
  helpful: number;
  reported: boolean;
}

const Reviews: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('received');
  const [filterRating, setFilterRating] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);

  // Mock review data
  const [reviews] = useState<Review[]>([
    {
      id: '1',
      sellerId: user?.id || '1',
      buyerId: '2',
      buyer: {
        id: '2',
        firstName: 'Ahmed',
        lastName: 'Hassan',
        isVerified: true,
      },
      bikeId: '1',
      bike: {
        make: 'Toyota',
        model: 'Camry',
        year: 2020,
      },
      rating: 5,
      comment: 'Excellent seller! The bike was exactly as described and the transaction was smooth. Highly recommend!',
      timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      isVerified: true,
      helpful: 12,
      reported: false,
    },
    {
      id: '2',
      sellerId: user?.id || '1',
      buyerId: '3',
      buyer: {
        id: '3',
        firstName: 'Fatima',
        lastName: 'Alaoui',
        isVerified: true,
      },
      bikeId: '2',
      bike: {
        make: 'BMW',
        model: 'X3',
        year: 2019,
      },
      rating: 4,
      comment: 'Good experience overall. The bike had minor issues not mentioned in the listing, but the seller was responsive.',
      timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      isVerified: true,
      helpful: 8,
      reported: false,
    },
    {
      id: '3',
      sellerId: user?.id || '1',
      buyerId: '4',
      buyer: {
        id: '4',
        firstName: 'Omar',
        lastName: 'Benali',
        isVerified: false,
      },
      bikeId: '3',
      bike: {
        make: 'Mercedes',
        model: 'C-Class',
        year: 2018,
      },
      rating: 5,
      comment: 'Perfect transaction! The bike was in excellent condition and the seller was very professional.',
      timestamp: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
      isVerified: false,
      helpful: 5,
      reported: false,
    },
  ]);

  const filteredReviews = reviews.filter(review => {
    const matchesSearch = 
      review.buyer.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.buyer.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.bike.make.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.bike.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.comment.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRating = filterRating === 'all' || review.rating === parseInt(filterRating);
    
    return matchesSearch && matchesRating;
  });

  const averageRating = reviews.length > 0 
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length 
    : 0;

  const ratingCounts = [5, 4, 3, 2, 1].map(rating => ({
    rating,
    count: reviews.filter(r => r.rating === rating).length,
    percentage: reviews.length > 0 ? (reviews.filter(r => r.rating === rating).length / reviews.length) * 100 : 0,
  }));

  const renderStars = (rating: number, size: string = 'h-4 w-4') => {
    return (
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map(star => (
          <Star
            key={star}
            className={`${size} ${star <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
          />
        ))}
      </div>
    );
  };

  const handleReportReview = (review: Review) => {
    setSelectedReview(review);
    setShowReportModal(true);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Reviews</h1>
              <p className="text-gray-600">Manage your reviews and ratings</p>
            </div>
            <div className="text-right">
              <div className="flex items-center space-x-2">
                {renderStars(averageRating, 'h-6 w-6')}
                <span className="text-2xl font-bold text-gray-900">
                  {averageRating.toFixed(1)}
                </span>
              </div>
              <p className="text-sm text-gray-600">{reviews.length} reviews</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Rating Summary */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Rating Breakdown</h2>
            <div className="space-y-3">
              {ratingCounts.map(({ rating, count, percentage }) => (
                <div key={rating} className="flex items-center space-x-3">
                  <div className="flex items-center space-x-1">
                    <span className="text-sm text-gray-600">{rating}</span>
                    <Star className="h-4 w-4 text-yellow-400 fill-current" />
                  </div>
                  <div className="flex-1">
                    <div className="bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-sm text-gray-600 w-8">{count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Reviews List */}
          <div className="lg:col-span-3">
            {/* Search and Filter */}
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search reviews..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <Filter className="h-4 w-4 text-gray-400" />
                    <select
                      className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={filterRating}
                      onChange={(e) => setFilterRating(e.target.value)}
                    >
                      <option value="all">All Ratings</option>
                      <option value="5">5 Stars</option>
                      <option value="4">4 Stars</option>
                      <option value="3">3 Stars</option>
                      <option value="2">2 Stars</option>
                      <option value="1">1 Star</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Reviews */}
            <div className="space-y-6">
              {filteredReviews.map((review) => (
                <div key={review.id} className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <User className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <h3 className="font-medium text-gray-900">
                            {review.buyer.firstName} {review.buyer.lastName}
                          </h3>
                          {review.buyer.isVerified && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              Verified
                            </span>
                          )}
                        </div>
                        <div className="flex items-center space-x-2 mt-1">
                          {renderStars(review.rating)}
                          <span className="text-sm text-gray-500">
                            {review.bike.year} {review.bike.make} {review.bike.model}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleReportReview(review)}
                        className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                      >
                        <Flag className="h-4 w-4" />
                      </button>
                      <div className="flex items-center space-x-1 text-sm text-gray-500">
                        <Calendar className="h-4 w-4" />
                        <span>{formatDistanceToNow(review.timestamp, { addSuffix: true })}</span>
                      </div>
                    </div>
                  </div>
                  
                  <p className="text-gray-800 mb-4">{review.comment}</p>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <button className="flex items-center space-x-1 text-sm text-gray-500 hover:text-blue-600 transition-colors">
                        <ThumbsUp className="h-4 w-4" />
                        <span>Helpful ({review.helpful})</span>
                      </button>
                      {review.isVerified && (
                        <span className="text-sm text-green-600">
                          ✓ Verified Purchase
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredReviews.length === 0 && (
              <div className="text-center py-12">
                <Star className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No reviews found</h3>
                <p className="text-gray-600">
                  {searchTerm || filterRating !== 'all' 
                    ? 'Try adjusting your search or filters' 
                    : 'You haven\'t received any reviews yet'
                  }
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Report Modal */}
      {showReportModal && selectedReview && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Report Review</h3>
            <form onSubmit={(e) => {
              e.preventDefault();
              setShowReportModal(false);
              alert('Review reported successfully!');
            }}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason for reporting
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select a reason</option>
                  <option value="inappropriate">Inappropriate content</option>
                  <option value="spam">Spam or fake review</option>
                  <option value="personal">Personal information shared</option>
                  <option value="harassment">Harassment or abuse</option>
                  <option value="other">Other</option>
                </select>
              </div>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Additional details (optional)
                </label>
                <textarea
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Provide more details about why you're reporting this review..."
                />
              </div>
              
              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reviews;