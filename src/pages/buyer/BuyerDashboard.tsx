import React, { useEffect, useState } from 'react';
import { useApp } from '@/contexts/AppContext';
import { useAuth } from '@/contexts/AuthContext';
import { useAppSelector, useAppDispatch } from '@/hooks/reduxHooks';
import { getBuyerListingRequest } from '@/redux/slices/bikeSlice';
import { Gavel, Heart, Bike, Clock } from 'lucide-react';
import BikeCard from '@/components/ui/BikeCard';

const BuyerDashboard: React.FC = () => {
  const { user } = useAuth();
  const dispatch = useAppDispatch();
  const { active_bikes = [], pending_bikes = [], closing_bikes = [], buyer_bikes = [], liked_bikes = [] } = useAppSelector((state: RootState) => state.bike.myBikes || {});
  const [activeTab, setActiveTab] = useState('active');
  const [bidPlacing, setBidPlacing] = useState(false);

  useEffect(() => {
    dispatch(getBuyerListingRequest());
  }, [dispatch, bidPlacing]);

  const totalBuyerBidCount = active_bikes.reduce((sum, bike) => {
    const buyerBids = bike.bids?.filter(bid => bid.user_id === user.id) || [];
    return sum + buyerBids.length;
  }, 0);

  const sortedLikedBikes = [...liked_bikes].sort((a, b) => {
    if (a.bike_status === 'active' && b.bike_status !== 'active') return -1;
    if (a.bike_status !== 'active' && b.bike_status === 'active') return 1;
    return 0;
  });

  const formatBalance = (value: number | string | null | undefined): string => {
    if (value == null || value === '') return '0';
    const num = Number(value);
    return num.toLocaleString('en-US', {
      minimumFractionDigits: num % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2 md:gap-0">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Buyer Dashboard</h1>
              <p className="text-gray-600">Welcome back, {user?.first_name}!</p>
            </div>
            <div className="text-left md:text-right">
              <p className="text-sm text-gray-500">Wallet Balance</p>
              <p className="text-2xl font-bold text-blue-600">
                {formatBalance(user?.wallet?.balance)} MAD
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <Gavel className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Active Bids</p>
                <p className="text-2xl font-bold text-gray-900">{totalBuyerBidCount}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <Heart className="h-8 w-8 text-red-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Watchlist</p>
                <p className="text-2xl font-bold text-gray-900">{liked_bikes.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Live Auctions</p>
                <p className="text-2xl font-bold text-gray-900">{active_bikes.length}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow mb-8">
          <div className="border-b border-gray-200">
            <nav className="overflow-hidden flex space-x-8 px-6 whitespace-nowrap  overflow-x-scroll w-full">
              <button
                onClick={() => setActiveTab('active')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'active'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Active ({active_bikes.length})
              </button>
              <button
                onClick={() => setActiveTab('pending')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'pending'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Pending ({pending_bikes.length})
              </button>
              <button
                onClick={() => setActiveTab('closing')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'closing'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Closing ({closing_bikes.length})
              </button>
              <button
                onClick={() => setActiveTab('sold')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'sold'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Sold ({buyer_bikes.length})
              </button>
              <button
                onClick={() => setActiveTab('watchlist')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'watchlist'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Watchlist ({liked_bikes.length})
              </button>
            </nav>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(activeTab === 'active' ? active_bikes :
                activeTab === 'pending' ? pending_bikes :
                activeTab === 'closing' ? closing_bikes :
                activeTab === 'watchlist' ? sortedLikedBikes :
                buyer_bikes).map((bike) => (
                <BikeCard
                  key={bike.id}
                  bike={bike}
                  user={user}
                  setBidPlacing={setBidPlacing}
                />
              ))}
            </div>
            {(activeTab === 'active' && active_bikes.length === 0 ||
              activeTab === 'pending' && pending_bikes.length === 0 ||
              activeTab === 'closing' && closing_bikes.length === 0 ||
              activeTab === 'watchlist' && liked_bikes.length === 0 ||
              activeTab === 'sold' && buyer_bikes.length === 0) && (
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

export default BuyerDashboard;