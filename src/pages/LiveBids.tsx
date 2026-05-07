import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Gavel,
  Clock,
  AlertTriangle,
  User,
  TrendingUp,
  AlertCircle,
  Crown,
  Zap,
  Eye,
  Heart,
  Share2,
  RefreshCw,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { useAuth } from '../contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import { useAppSelector, useAppDispatch } from '@/hooks/reduxHooks';
import { placeBidRequest, cancelBidRequest, acceptBidRequest, rejectBidRequest } from '@/redux/slices/bidSlice';
import { getBikeDetailsRequest } from '@/redux/slices/bikeSlice';
import { likeBikeRequest, dislikeBikeRequest } from '@/redux/slices/likeSlice';
import ConfirmDelete from '@/components/modals/ConfirmDelete';
import consumer from '@/lib/actionCable';
import Spinner from '@/components/common/Spinner';
import WalletInstructions from '@/components/modals/WalletInstructions';

interface LiveBid {
  id: string;
  user_id: string;
  user_name: string;
  amount: number;
  created_at: Date;
  isWinning: boolean;
}

const LiveBids: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { bikes, wallet, refreshData } = useApp();
  const { user } = useAuth();
  const [liveBids, setLiveBids] = useState<LiveBid[]>([]);
  const [winningBid, setWinningBid] = useState<LiveBid | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showBidModal, setShowBidModal] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [walletInstructionModal, setWalletInstructionModal] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);
  const [bidToCancel, setBidToCancel] = useState<number | null>(null);
  const { carDetail: bike } = useAppSelector((state: any) => state.bike);
  const [isLiked, setIsLiked] = useState(false);
  const [buyerBids, setBuyerBids] = useState([]);
  const [latestBid, setLatestBid] = useState<LiveBid | null>(null);
  const currentBid = bike?.current_bid || 0;
  const minimumPrice = bike && Number(currentBid) > 0 ? Number(currentBid) + 500 : bike?.starting_price || 0;
  const [bidAmount, setBidAmount] = useState('');
  const [lastBidAmount, setLastBidAmount] = useState(currentBid);

  useEffect(() => {
    if (id) {
      dispatch(getBikeDetailsRequest(id)).finally(() => setLoading(false));
    }
  }, [dispatch, id]);

  useEffect(() => {
    if (!autoRefresh || !consumer) return;
    const subscription = consumer.subscriptions.create(
      { channel: 'BidsChannel', bike_id: id },
      {
        connected: () => {
          console.log('WebSocket connected to BidsChannel');
        },
        disconnected: () => {
          console.log('WebSocket disconnected');
        },
        received: (data: any) => {
          setLiveBids((prevBids) => {
            let updatedBids;
            if (data.bid_status === 'cancelled') {
              updatedBids = prevBids.filter(bid => bid.id != data.id);
            } else {
              updatedBids = [...prevBids, data];
              setLastBidAmount(parseFloat(data.amount));
            }
            const sortedBids = [...updatedBids].sort((a, b) => {
              if (b.amount !== a.amount) {
                return b.amount - a.amount;
              }
              return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
            });
            return sortedBids.map((bid, index) => ({
              ...bid,
              isWinning: index === 0,
            }));
          });
          handleRefresh();
        },
      }
    );
    return () => {
      subscription.unsubscribe();
      consumer.disconnect();
    };
  }, [id, autoRefresh]);

  useEffect(() => {
    if (bike) {
      setLiveBids(bike.bids.filter((bid) => bid.bid_status != 'cancelled'));
      setWinningBid(liveBids.find(bid => bid.isWinning));
      setIsLiked(bike?.is_liked);
      setBidAmount(Number(minimumPrice) || 0);
      setHasEnded(bike.end_time && new Date(bike?.end_time) < new Date());
      setBuyerBids(bike.bids.filter((bid) => bid.bike_id == bike.id && bid.user_id == user?.id && bid.bid_status != 'cancelled'));
      setLatestBid(buyerBids?.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0]);
    }
  }, [bike]);

  const handleRefresh = useCallback(async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    try {
      await dispatch(getBikeDetailsRequest(id));
      await refreshData();
      setError(null);
    } catch (err) {
      setError('Failed to refresh data. Please try again.');
    } finally {
      setTimeout(() => setIsRefreshing(false), 1000);
    }
  }, [dispatch, id, refreshData, isRefreshing]);

  useEffect(() => {
    if (bike) {
      const activeBids = (bike.bids ?? []).filter(
        (bid) => bid.bid_status !== 'cancelled'
      );

      const sortedByDate = [...activeBids].sort(
        (a, b) => new Date(a.created_at) - new Date(b.created_at)
      );

      const lastActiveBid = sortedByDate
        .filter((b) => b.bid_status === 'pending')
        .at(-1);

      const sortedBids = [...activeBids].sort((a, b) => {
        if (b.amount !== a.amount) return b.amount - a.amount;
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });

      const updatedBids = sortedBids.map((bid) => ({
        ...bid,
        isWinning: lastActiveBid ? bid.id === lastActiveBid.id : false,
      }));

      setLiveBids(updatedBids);
      setLastBidAmount(parseFloat(bike.current_bid));
    }
  }, [bike]);

  const canCancelBid = (bike: any) => {
    if (bike.bike_status !== 'active') return false;
    if (!bike.end_time) return false;
    const endTime = new Date(bike.end_time).getTime();
    const now = Date.now();
    const tenMinutesLater = now + 10 * 60 * 1000;
    return endTime > tenMinutesLater;
  };

  const handleCancelBid = async (
    bikeId: number,
    bidId: number,
    carEndTime: string,
    onClose?: () => void
  ) => {
    try {
      const now = new Date();
      const endTime = new Date(carEndTime);
      const tenMinutesBeforeEnd = new Date(endTime.getTime() - 10 * 60 * 1000);
      if (now > tenMinutesBeforeEnd) {
        return;
      }
      const result = await dispatch(cancelBidRequest(bikeId, bidId));
      if (result) {
        if (onClose) onClose();
        await dispatch(getBikeDetailsRequest(id));
        await refreshData();
      }
    } catch (error) {
      console.error("Cancel bid failed:", error);
    }
  };

  const getTimeRemaining = (endTime: Date) => {
    const endDate = new Date(endTime);
    const now = new Date();
    const remaining = endDate.getTime() - now.getTime();
    if (remaining <= 0) return 'Ended';
    const days = Math.floor(remaining / (1000 * 60 * 60 * 24));
    const hours = Math.floor((remaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((remaining % (1000 * 60)) / 1000);
    if (days > 0) return `${days}d ${hours}h ${minutes}m`;
    if (hours > 0) return `${hours}h ${minutes}m ${seconds}s`;
    if (minutes > 0) return `${minutes}m ${seconds}s`;
    return `${seconds}s`;
  };

  const handleBidSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(bidAmount);
    try {
      const result = await dispatch(placeBidRequest(bike.id, amount));
      if (result) {
        handleRefresh();
        setShowBidModal(false);
        setBidAmount('');
      }
    } catch (error) {
      alert('Failed to place bid. Please try again.');
    }
  };

  const handlePlaceBid = () => {
    if (user && user.wallet?.balance < parseFloat(bidAmount)) {
      setWalletInstructionModal(true);
    } else {
      setShowBidModal(true);
    }
  };

  const handleLike = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate('/login');
      return;
    }
    if (isLiked) {
      const result = await dispatch(dislikeBikeRequest(bike.id));
      if (result) {
        setIsLiked(false);
        await dispatch(getBikeDetailsRequest(id));
        await refreshData();
      }
    } else {
      const result = await dispatch(likeBikeRequest(bike.id));
      if (result) {
        setIsLiked(true);
        await dispatch(getBikeDetailsRequest(id));
        await refreshData();
      }
    }
  };

  const handleAcceptBid = async (
    bidId: number,
  ) => {
    setLoading(true);
    try {
      const result = await dispatch(acceptBidRequest(bike.id, bidId));
      if (result) {
        setLoading(false);
        await dispatch(getBikeDetailsRequest(id));
        await refreshData();
      }
    } catch (error) {
      console.error('Accept bid failed:', error);
      setLoading(false);
    }
  };

  const handleRejectBid = async (
    bidId: number,
  ) => {
    setLoading(true);
    try {
      const result = await dispatch(rejectBidRequest(bike.id, bidId));
      if (result) {
        setLoading(false);
        await dispatch(getBikeDetailsRequest(id));
        await refreshData();
      }
    } catch (error) {
      console.error('Reject bid failed:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return <Spinner />;
  }

  if (!bike) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Bike not found</h1>
          <Link to="/auctions" className="text-blue-600 hover:text-blue-700">
            ← Back to auctions
          </Link>
        </div>
      </div>
    );
  }

  if (bike && user && user.role != 'admin' && bike.seller.user_status === 'blocked') {
    navigate('/');
    return;
  }

  const isActive = bike.bike_status === 'active';
  const canBid = user?.role === 'buyer' && isActive;
  const myBids = liveBids.filter(bid => bid.user_id === user?.id);
  const isWinning = winningBid && winningBid.bid_status === 'pending' && winningBid?.user_id === user?.id;

  const images = bike.is_bundle
    ? (bike.bundle_bikes || []).flatMap((childBike) => childBike.images || []).slice(0, 5)
    : bike.images || [];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link
                to={`/bike/${bike.id}`}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="h-5 w-5 text-gray-600" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Live Bidding - {bike.bundle_name || `${bike.make} ${bike.model}`}
                </h1>
                <p className="text-gray-600 flex items-center">
                  <Eye className="h-4 w-4 mr-1" />
                  {liveBids.length} total bids
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="p-2 text-gray-600 hover:text-blue-600 transition-colors"
              >
                <RefreshCw className={`h-5 w-5 ${isRefreshing ? 'animate-spin' : ''}`} />
              </button>
              {user.role == 'buyer' && (
                <>
                  <button
                    type="button"
                    className="p-2 bg-white rounded-full shadow hover:bg-gray-50"
                    onClick={handleLike}
                  >
                    <Heart
                      className="h-4 w-4"
                      fill={isLiked ? 'red' : 'none'}
                      stroke={isLiked ? 'red' : 'currentColor'}
                    />
                  </button>
                  <button className="p-2 text-gray-600 hover:text-blue-600 transition-colors">
                    <Share2 className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Bike Info & Bidding */}
          <div className="lg:col-span-2 space-y-6">
            {/* Bike Summary */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-start space-x-4">
                <img
                  src={images[0] || 'https://via.placeholder.com/400x300?text=No+Image'}
                  alt={bike.is_bundle ? bike.bundle_name : `${bike.make} ${bike.model}`}
                  className="w-24 h-24 object-cover rounded-lg"
                />
                {bike.bundle_name ? (
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-gray-900">
                      {bike.bundle_name}
                    </h2>
                  </div>
                ) : (
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-gray-900">
                      {bike.bundle_name || `${bike.make} ${bike.model}`}
                    </h2>
                    <p className="text-gray-600">{bike.location} • {bike.mileage.toLocaleString()} km</p>
                    <p className="text-sm text-gray-500 mt-1">VIN: {bike.vin}</p>
                  </div>
                )}
                <div className="text-right">
                  <p className="text-sm text-gray-600">Starting Price</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {bike.starting_price.toLocaleString()} MAD
                  </p>
                </div>
              </div>
            </div>

            {/* Current Status */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="flex items-center justify-center mb-2">
                    <Crown className="h-8 w-8 text-yellow-500" />
                  </div>
                  <p className="text-sm text-gray-600">Current Highest Bid</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {lastBidAmount.toLocaleString()} MAD
                  </p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center mb-2">
                    <Clock className="h-8 w-8 text-red-500" />
                  </div>
                  <p className="text-sm text-gray-600">Time Remaining</p>
                  <p className="text-2xl font-bold text-red-500">
                    {getTimeRemaining(bike.end_time)}
                  </p>
                  {isActive && (
                    <p className="text-sm text-gray-500 mt-1">Live auction</p>
                  )}
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center mb-2">
                    <TrendingUp className="h-8 w-8 text-green-500" />
                  </div>
                  <p className="text-sm text-gray-600">Total Bids</p>
                  <p className="text-3xl font-bold text-gray-900">{liveBids.length}</p>
                  {user?.role === 'buyer' && (
                    <p className="text-sm text-gray-500 mt-1">
                      {myBids.length} by you
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Bidding Section */}
            {canBid && (
              <div className="bg-white rounded-lg shadow p-6">
                {isWinning && (
                  <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Crown className="h-5 w-5 text-green-600" />
                      <span className="text-green-800 font-medium">You are currently winning!</span>
                    </div>
                  </div>
                )}
                {isActive && (
                  <div className="space-y-4">
                    {hasEnded ? (
                      <span className="inline-flex items-center space-x-1 px-3 py-1 text-sm font-medium text-white bg-gray-400 rounded-md select-none">
                        <Gavel className="h-4 w-4" />
                        <span>Auction Ended</span>
                      </span>
                    ) : (
                      <>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">{latestBid ? 'Your Latest Bid' : 'Place Your Bid'}</h3>
                        <div className="flex items-center space-x-4">
                          <div className="flex-1">
                            <input
                              type="number"
                              value={bidAmount}
                              onChange={(e) => setBidAmount(e.target.value)}
                              min={minimumPrice}
                              step="1000"
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg"
                              placeholder={`Min: ${minimumPrice} MAD`}
                              disabled={!user}
                            />
                          </div>
                          <button
                            onClick={() => handlePlaceBid()}
                            disabled={!user || !bidAmount || parseFloat(bidAmount) < minimumPrice}
                            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                          >
                            <Gavel className="h-5 w-5" />
                            <span>{latestBid && latestBid.bid_status === 'pending' ? 'Place New Bid' : 'Place Bid'}</span>
                          </button>
                        </div>
                        {latestBid && latestBid.bid_status === 'pending' && canCancelBid(bike) && (
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              setBidToCancel(latestBid.id);
                              setIsConfirmOpen(true);
                            }}
                            className="w-full bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center space-x-2"
                          >
                            <AlertTriangle className="h-5 w-5" />
                            <span>Cancel Latest Bid</span>
                          </button>
                        )}
                        {latestBid && latestBid.bid_status === 'pending' && (
                          <div className="w-full bg-green-600 text-white py-3 rounded-lg flex items-center justify-center space-x-2 cursor-default">
                            <Gavel className="h-5 w-5" />
                            <span>Bid Placed</span>
                          </div>
                        )}
                        <div className="mt-4 text-sm text-gray-600">
                          <p>• 10% ({bidAmount ? (parseFloat(bidAmount) * 0.1).toLocaleString() : '0'} MAD) will be blocked from your wallet</p>
                          <p>• Available balance: {user?.wallet?.balance.toLocaleString() || '0'} MAD</p>
                          <p>• You can {latestBid ? 'cancel your latest bid or place a new bid' : 'remove your bid'} anytime {canCancelBid(bike) ? '' : '10 minutes before auction ends'}</p>
                          {latestBid && (
                            <p>• Your latest bid: {latestBid.amount} MAD (Locked: {latestBid.locked_amount} MAD)</p>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Auto-refresh Toggle */}
            <div className="bg-white rounded-lg shadow p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Zap className="h-5 w-5 text-yellow-500" />
                  <span className="text-sm font-medium text-gray-700">Live Updates</span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoRefresh}
                    onChange={(e) => setAutoRefresh(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
            </div>
          </div>

          {/* Right Column - Live Bid History */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Live Bid History</h3>
                <p className="text-sm text-gray-600">Real-time bidding activity</p>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {liveBids && liveBids.length > 0 ? (
                  [...liveBids]
                    .sort(
                      (a, b) =>
                        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
                    )
                    .map((bid, index) => (
                      <div
                        key={bid.id}
                        className={`p-4 border-b border-gray-100
                          ${bid.bid_status === 'pending' && bid.isWinning ? "bg-green-50 border-green-200" : ""}
                          ${bid.user_id === user?.id ? "bg-blue-50" : ""}`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
                                ${bid.bid_status === 'pending' && bid.isWinning ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}`}
                            >
                              {bid.bid_status === 'pending' && bid.isWinning ? (
                                <Crown className="h-4 w-4" />
                              ) : (
                                index + 1
                              )}
                            </div>

                            {user?.role === "admin" ? (
                              <div className="flex flex-col">
                                <p
                                  className={`font-bold ${
                                    bid.bid_status === 'pending' && bid.isWinning ? "text-green-600" : "text-gray-900"
                                  }`}
                                >
                                  {bid.user_name}
                                </p>
                                <p className="text-xs text-gray-600">
                                  {bid.user_email}
                                </p>
                              </div>
                            ) : (
                              <div className="flex flex-col">
                                <p
                                  className={`font-bold ${
                                    bid.bid_status === 'pending' && bid.isWinning ? "text-green-600" : "text-gray-900"
                                  }`}
                                >
                                  {bid.amount.toLocaleString()} MAD
                                </p>
                              </div>
                            )}
                          </div>

                          <div className="flex flex-col items-end">
                            {user?.role === "admin" ? (
                              <>
                                <p
                                  className={`font-bold ${
                                    bid.isWinning ? "text-green-600" : "text-gray-900"
                                  }`}
                                >
                                  {bid.amount.toLocaleString()} MAD
                                </p>
                                <p className="text-xs text-gray-500">
                                  {formatDistanceToNow(new Date(bid.created_at), {
                                    addSuffix: true,
                                  })}
                                </p>
                              </>
                            ) : (
                              <>
                                {bid.user_id === user?.id && (
                                  <p className="text-sm font-medium text-gray-900">You</p>
                                )}

                                {(isActive || bike.bike_status == "pending") &&
                                  user?.role === "seller" &&
                                  bike.seller_id == user.id &&
                                  bid.bid_status === 'pending' &&
                                  bid.isWinning && (
                                    <div className="flex flex-row items-center space-x-3">
                                      <button
                                        onClick={() => handleAcceptBid(bid.id)}
                                        className="bg-green-600 mb-2 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center space-x-2 w-20"
                                      >
                                        <CheckCircle className="h-4 w-4" />
                                        <span>Accept</span>
                                      </button>

                                      <button
                                        onClick={() => handleRejectBid(bid.id)}
                                        className="bg-red-600 mb-2 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center space-x-2 w-20"
                                      >
                                        <XCircle className="h-4 w-4" />
                                        <span>Reject</span>
                                      </button>
                                    </div>
                                  )}

                                <p className="text-xs text-gray-500">
                                  {formatDistanceToNow(new Date(bid.created_at), {
                                    addSuffix: true,
                                  })}
                                </p>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                ) : (
                  <p className="p-4 text-sm text-gray-600">No bids yet.</p>
                )}
              </div>
            </div>

            {/* Reserve Price Info */}
            {bike?.show_reserve_price && bike?.reserve_price && (
              <div className="bg-white rounded-lg shadow p-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-3">Reserve Price</h4>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Reserve:</span>
                  <span className="font-bold text-gray-900">
                    {bike.reserve_price.toLocaleString()} MAD
                  </span>
                </div>
                {parseFloat(bike.current_bid) >= parseFloat(bike.reserve_price) ? (
                  <div className="mt-3 p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <AlertCircle className="h-4 w-4 text-green-600" />
                      <span className="text-sm text-green-800 font-medium">Reserve Met!</span>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 p-3 bg-yellow-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <AlertCircle className="h-4 w-4 text-yellow-600" />
                      <span className="text-sm text-yellow-800">
                        {(bike.reserve_price - bike.current_bid).toLocaleString()} MAD to reserve
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bid Confirmation Modal */}
      {showBidModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Confirm Your Bid</h3>
            <form onSubmit={handleBidSubmit}>
              <div className="mb-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-600">Your Bid:</span>
                    <span className="text-xl font-bold text-gray-900">
                      {parseFloat(bidAmount).toLocaleString()} MAD
                    </span>
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-600">Lock Amount (10%):</span>
                    <span className="font-semibold text-orange-600">
                      {(parseFloat(bidAmount) * 0.1).toLocaleString()} MAD
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Remaining Balance:</span>
                    <span className="font-semibold text-gray-900">
                      {((user?.wallet?.balance || 0) - parseFloat(bidAmount) * 0.1).toLocaleString()} MAD
                    </span>
                  </div>
                </div>
              </div>
              <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  By placing this bid, 10% will be blocked from your wallet. If you win, you'll have 72 hours to pay the remaining 90% and pick up the bike.
                </p>
              </div>
              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => setShowBidModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Confirm Bid
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDelete
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={() =>
          bidToCancel &&
          handleCancelBid(bike.id, bidToCancel, bike.end_time, () => setIsConfirmOpen(false))
        }
        title="Cancel Bid"
        message="Are you sure you want to cancel your bid?"
        confirmButtonText="Yes, Cancel"
        cancelButtonText="No, Keep"
        warningMessage={
          bidToCancel && !canCancelBid(bike)
            ? "You cannot cancel your bid within the last 10 minutes of the auction."
            : undefined
        }
      />
      <WalletInstructions isOpen={walletInstructionModal} onClose={() => setWalletInstructionModal(false)} />
    </div>
  );
};

export default LiveBids;