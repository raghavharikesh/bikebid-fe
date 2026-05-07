import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Eye,
  Heart,
  Edit,
  Trash2,
  Clock,
  DollarSign,
  Users,
  TrendingUp,
  Search,
  Filter,
  Calendar,
  MapPin,
  Bike,
  AlertCircle,
  CheckCircle,
  XCircle,
  Verified,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { useAuth } from '@/contexts/AuthContext';
import { useAppSelector, useAppDispatch } from '@/hooks/reduxHooks';
import { getMyListingRequest } from '@/redux/slices/bikeSlice';
import { formatDistanceToNow } from 'date-fns';
import BikeCard from '@/components/ui/BikeCard';

// Utility function to validate dates
const isValidDate = (date: any): boolean => {
  return date != null && !isNaN(new Date(date).getTime());
};

const MyListings: React.FC = () => {
  const { user } = useAuth();
  const dispatch = useAppDispatch();
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedCar, setSelectedCar] = useState<string | null>(null);
  const { myBikes } = useAppSelector((state: RootState) => state.bike);

  useEffect(() => {
    dispatch(getMyListingRequest());
  }, [dispatch]);

  // Filter bikes for current seller
  const myListing = Array.isArray(myBikes) ? myBikes.filter(bike => bike.seller?.id === user?.id) : [];

  const filteredBikes = useMemo(() => {
    return [...myListing]
      .filter((bike) => {
        const matchesSearch = bike.is_bundle
          ? bike.bundle_name?.toLowerCase().includes(searchTerm.toLowerCase())
          : bike.make.toLowerCase().includes(searchTerm.toLowerCase()) ||
            bike.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
            bike.vin.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesTab = activeTab === 'all' || bike.bike_status === activeTab;

        return matchesSearch && matchesTab;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'newest':
            return isValidDate(b.created_at) && isValidDate(a.created_at)
              ? new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
              : 0;
          case 'oldest':
            return isValidDate(a.created_at) && isValidDate(b.created_at)
              ? new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
              : 0;
          case 'price_high':
            return (b.is_bundle ? parseFloat(b.bundle_price || '0') : parseFloat(b.current_bid || '0')) -
                   (a.is_bundle ? parseFloat(a.bundle_price || '0') : parseFloat(a.current_bid || '0'));
          case 'price_low':
            return (a.is_bundle ? parseFloat(a.bundle_price || '0') : parseFloat(a.current_bid || '0')) -
                   (b.is_bundle ? parseFloat(b.bundle_price || '0') : parseFloat(b.current_bid || '0'));
          case 'most_bids':
            return (b.bids_count || 0) - (a.bids_count || 0);
          default:
            return 0;
        }
      });
  }, [myListing, searchTerm, activeTab, sortBy]);

  const getStatusColor = (status: string | null) => {
    switch (status) {
      case 'upcoming': return 'bg-blue-100 text-blue-800';
      case 'active': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'closing': return 'bg-gray-100 text-gray-800';
      case 'sold': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string | null) => {
    switch (status) {
      case 'upcoming': return <Calendar className="h-4 w-4" />;
      case 'active': return <TrendingUp className="h-4 w-4" />;
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'closing': return <XCircle className="h-4 w-4" />;
      case 'sold': return <CheckCircle className="h-4 w-4" />;
      default: return <AlertCircle className="h-4 w-4" />;
    }
  };

  const getTimeRemaining = (endTime: string | null) => {
    if (!endTime || !isValidDate(endTime)) {
      return 'Ended';
    }

    const now = new Date();
    const end = new Date(endTime);
    const remaining = end.getTime() - now.getTime();

    if (remaining <= 0) return 'Ended';

    const days = Math.floor(remaining / (1000 * 60 * 60 * 24));
    const hours = Math.floor((remaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const handleDeleteCar = (bikeId: string) => {
    setSelectedCar(bikeId);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    setShowDeleteModal(false);
    setSelectedCar(null);
    alert('Listing deleted successfully!');
  };

  const stats = {
    total: myListing.length,
    active: myListing.filter(bike => bike.bike_status === 'active').length,
    upcoming: myListing.filter(bike => bike.bike_status === 'upcoming').length,
    sold: myListing.filter(bike => bike.bike_status === 'sold').length,
    totalBids: myListing.reduce((sum, bike) => sum + (bike.bids_count || 0), 0),
    totalRevenue: myListing
      .filter(bike => bike.bike_status === 'sold')
      .reduce((sum, bike) => sum + (bike.is_bundle ? parseFloat(bike.bundle_price || '0') : parseFloat(bike.current_bid || '0')), 0),
  };

  // Fallback image URL
  const fallbackImage = 'https://via.placeholder.com/400x300?text=No+Image+Available';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">My Listings</h1>
              <p className="text-gray-600">Manage your bike and bundle listings</p>
            </div>
            <div className="flex justify-center items-center">
              {user.user_status === 'verified' && (user.seller_type !== 'garage' || user.is_trial_active) ? (
                <div className="flex space-x-4">
                  <Link
                    to="/seller/add-bundle"
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center space-x-2"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Bundle</span>
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col items-center space-y-2">
                  <button
                    disabled
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg opacity-50 cursor-not-allowed inline-flex items-center space-x-2"
                    title={
                      user.user_status !== 'verified'
                        ? 'You must be approved by an admin to add a listing'
                        : user.seller_type === 'garage' && !user.is_trial_active
                        ? 'Please upgrade your subscription plan to add listings.'
                        : 'You cannot add a listing'
                    }
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Listing</span>
                  </button>
                  <span className="text-sm text-red-600">
                    {user.user_status !== 'verified'
                      ? 'You are not approved by admin'
                      : user.seller_type === 'garage' && !user.is_trial_active
                      ? 'Your trial has expired'
                      : 'Action not allowed'}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <Bike className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Total Listings</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Active Auctions</p>
                <p className="text-2xl font-bold text-gray-900">{stats.active}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Total Bids</p>
                <p className="text-2xl font-bold text-gray-900">{isNaN(stats.totalBids) ? 0 : stats.totalBids}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <DollarSign className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900">
                  {(isNaN(stats.totalRevenue) ? 0 : stats.totalRevenue).toLocaleString()} MAD
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by make, model, VIN, or bundle name..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-64"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex items-center space-x-2">
                <Filter className="h-4 w-4 text-gray-400" />
                <select
                  className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="price_high">Highest Price</option>
                  <option value="price_low">Lowest Price</option>
                  <option value="most_bids">Most Bids</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {[
                { key: 'all', label: 'All', count: stats.total },
                { key: 'upcoming', label: 'Upcoming', count: myListing.filter(c => c.bike_status === 'upcoming').length },
                { key: 'active', label: 'Active', count: stats.active },
                { key: 'pending', label: 'Pending', count: 0 },
                { key: 'closing', label: 'Closing', count: myListing.filter(c => c.bike_status === 'closing').length },
                { key: 'sold', label: 'Sold', count: stats.sold },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.key
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {filteredBikes.length === 0 ? (
              <div className="text-center py-12">
                <Bike className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No listings found</h3>
                <p className="text-gray-600 mb-4">
                  {searchTerm
                    ? 'No bikes or bundles match your search criteria'
                    : activeTab === 'all'
                    ? "You haven't listed any bikes or bundles yet"
                    : `No ${activeTab} listings found`}
                </p>
                <div className="flex justify-center">
                  {activeTab === 'all' && !searchTerm && (
                    <div className="flex justify-center items-center space-x-4">
                      {user.user_status === 'verified' && (user.seller_type !== 'garage' || user.is_trial_active) ? (
                        <>
                          <Link
                            to="/seller/add-bike"
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center space-x-2"
                          >
                            <Plus className="h-4 w-4" />
                            <span>Add Your First Bike</span>
                          </Link>
                          <Link
                            to="/seller/add-bundle"
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center space-x-2"
                          >
                            <Plus className="h-4 w-4" />
                            <span>Add Your First Bundle</span>
                          </Link>
                        </>
                      ) : (
                        <div className="flex flex-col items-center space-y-2">
                          <button
                            disabled
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg opacity-50 cursor-not-allowed inline-flex items-center space-x-2"
                            title={
                              user.user_status !== 'verified'
                                ? 'You must be approved by an admin to add a listing'
                                : user.seller_type === 'garage' && !user.is_trial_active
                                ? 'Please upgrade your subscription plan to add listings.'
                                : 'You cannot add a listing'
                            }
                          >
                            <Plus className="h-4 w-4" />
                            <span>Add Listing</span>
                          </button>
                          <span className="text-sm text-red-600">
                            {user.user_status !== 'verified'
                              ? 'You are not approved by admin'
                              : user.seller_type === 'garage' && !user.is_trial_active
                              ? 'Your trial has expired'
                              : 'Action not allowed'}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredBikes?.map((bike) => (
                  <BikeCard
                    key={bike.id}
                    bike={bike}
                    user={user}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <AlertCircle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Delete Listing</h3>
                <p className="text-sm text-gray-600">This action cannot be undone</p>
              </div>
            </div>

            <p className="text-gray-700 mb-6">
              Are you sure you want to delete this {filteredBikes.find(bike => bike.id === selectedCar)?.is_bundle ? 'bundle' : 'bike'} listing? This will permanently remove it from the platform.
            </p>

            <div className="flex space-x-4">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyListings;