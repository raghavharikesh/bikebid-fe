import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Bike, Clock, DollarSign, Users, TrendingUp, Eye, Edit } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { formatDistanceToNow } from 'date-fns';
import { useAuth } from '@/contexts/AuthContext';
import BikeCard from '@/components/ui/BikeCard';

const SellerDashboard: React.FC = () => {
  const { bikes } = useApp();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  const myBikes = Array.isArray(bikes)
    ? bikes.filter((bike) => bike.seller.id === user?.id)
    : [];
  const activeBikes = myBikes.filter(bike => bike.bike_status === 'active');
  const upcomingBikes = myBikes.filter(bike => bike.bike_status === 'upcoming');
  const pendingBikes = myBikes.filter(bike => bike.bike_status === 'pending');
  const closingBikes = myBikes.filter(bike => bike.bike_status === 'closing');
  const soldBikes = myBikes.filter(bike => bike.bike_status === 'sold');
  const totalBids = myBikes.reduce((sum, bike) => sum + bike.bids_count, 0);
  const totalRevenue = soldBikes.reduce((sum, bike) => sum + parseFloat(bike.current_bid), 0);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming': return 'bg-blue-100 text-blue-800';
      case 'active': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-gray-100 text-gray-800';
      case 'closing': return 'bg-yellow-100 text-yellow-800';
      case 'sold': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTimeRemaining = (end_time: Date) => {
    const endDate = new Date(end_time);
    const now = new Date();
    const remaining = endDate.getTime() - now.getTime();
   
    if (remaining <= 0) return 'Ended';
   
    const hours = Math.floor(remaining / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
   
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Dashboard Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            {/* Left side */}
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Seller Dashboard</h1>
              <p className="text-gray-600 capitalize">
                Welcome back, {user?.first_name}! ({user.seller_type == 'individual' ? 'private' : user.seller_type})
              </p>
            </div>

            {/* Right side */}
            <div className="flex items-center space-x-6">
              {user?.seller_type === 'garage' && (
                <div className="text-right">
                  <p className="text-sm text-gray-500">Subscription</p>
                  <p className="text-sm font-medium text-green-600">
                    {user?.is_trial_active ? 'Trial' : 'Not Active'}
                  </p>
                </div>
              )}

              {user.user_status === 'verified' &&
              (user.seller_type !== 'garage' || user.is_trial_active) ? (
                <Link
                  to="/seller/add-bundle"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center space-x-2"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Bundle</span>
                </Link>
              ) : (
                <div className="flex flex-col items-end space-y-2">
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


      {/* Quick Stats */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <Bike className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Total Listings</p>
                <p className="text-2xl font-bold text-gray-900">{myBikes.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Active Auctions</p>
                <p className="text-2xl font-bold text-gray-900">{activeBikes.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Total Bids</p>
                <p className="text-2xl font-bold text-gray-900">{totalBids}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <DollarSign className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900">
                  {totalRevenue.toLocaleString()} MAD
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="border-b border-gray-200">
            <nav
              className="
                flex overflow-x-auto no-scrollbar
                sm:justify-start md:justify-center
                px-2 sm:px-4 md:px-6
                space-x-4 sm:space-x-6 md:space-x-8
              "
            >
              {[
                { key: 'overview', label: 'Overview' },
                { key: 'upcoming', label: `Upcoming (${upcomingBikes.length})` },
                { key: 'active', label: `Active (${activeBikes.length})` },
                { key: 'pending', label: `Pending (${pendingBikes.length})` },
                { key: 'closing', label: `Closing (${closingBikes.length})` },
                { key: 'sold', label: `Sold (${soldBikes.length})` },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`
                    whitespace-nowrap py-3 sm:py-4 px-2 sm:px-3 border-b-2 font-medium
                    text-xs sm:text-sm md:text-base transition-colors duration-200
                    ${
                      activeTab === tab.key
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }
                  `}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
          <div className="p-6">
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
                  <div className="space-y-4">
                    {myBikes.slice(0, 5).map((bike) => (
                      <div key={bike.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <img
                            src={bike.is_bundle ? bike.bundle_bikes[0]?.images?.[0] : bike.images?.[0]}
                            alt={`${bike.make} ${bike.model}`}
                            className="w-12 h-12 object-cover rounded"
                          />
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {bike.is_bundle ? bike.bundle_name : `${bike.make} ${bike.model}`}
                            </p>
                            <p className="text-xs text-gray-600">
                              {bike.bids_count} bids • {bike.current_bid.toLocaleString()} MAD
                            </p>
                          </div>
                        </div>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(bike.bike_status)}`}>
                          {bike.bike_status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance</h3>
                  <div className="space-y-4">
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Average Bid per Bike</span>
                        <span className="text-lg font-bold text-blue-600">
                          {myBikes.length > 0 ? (totalBids / myBikes.length).toFixed(1) : '0'} bids
                        </span>
                      </div>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Success Rate</span>
                        <span className="text-lg font-bold text-green-600">
                          {myBikes.length > 0 ? ((soldBikes.length / myBikes.length) * 100).toFixed(1) : '0'}%
                        </span>
                      </div>
                    </div>
                    <div className="p-4 bg-orange-50 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Average Sale Price</span>
                        <span className="text-lg font-bold text-orange-600">
                          {soldBikes.length > 0 ? (totalRevenue / soldBikes.length).toLocaleString() : '0'} MAD
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            {(activeTab === 'active' || activeTab === 'upcoming' || activeTab === 'pending' || activeTab === 'closing' || activeTab === 'sold') && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {(activeTab === 'active' ? activeBikes :
                  activeTab === 'upcoming' ? upcomingBikes :
                  activeTab === 'pending' ? pendingBikes :
                  activeTab === 'closing' ? closingBikes :
                  soldBikes).map((bike) => (
                  <BikeCard
                    key={bike.id}
                    bike={bike}
                    user={user}
                  />
                ))}
              </div>
            )}
            {(activeTab === 'active' && activeBikes.length === 0 ||
              activeTab === 'upcoming' && upcomingBikes.length === 0 ||
              activeTab === 'pending' && pendingBikes.length === 0 ||
              activeTab === 'closing' && closingBikes.length === 0 ||
              activeTab === 'sold' && soldBikes.length === 0) && (
              <div className="text-center py-12">
                <Bike className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No bikes found for this category.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SellerDashboard;