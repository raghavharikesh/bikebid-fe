import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package, Heart, Warehouse, Shield, MapPin, Clock, Check, X, Gavel, Plus, Eye, Edit, Verified, AlertTriangle, FileText, Bike as BikeIcon } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Bike, User, Order } from '@/types';
import BidModal from './BidModal';
import AuctionSettingsModal from '@/components/modals/AuctionSettingsModal';
import ConfirmDelete from '@/components/modals/ConfirmDelete';
import BikeOrderDetails from '@/components/modals/BikeOrderDetails';
import ParkingSlotModal from '@/components/modals/ParkingSlotModal';
import WalletInstructions from '@/components/modals/WalletInstructions';
import { placeBidRequest, cancelBidRequest, acceptBidRequest, rejectBidRequest } from '@/redux/slices/bidSlice';
import { likeBikeRequest, dislikeBikeRequest } from '@/redux/slices/likeSlice';
import { markBikeSoldRequest, addBikeSlotRequest } from '@/redux/slices/admin/bikeSlice';
import { getDashboardDataRequest } from '@/redux/slices/admin/dashboardSlice';
import { useAppDispatch, useAppSelector } from '@/hooks/reduxHooks';
import { useApp } from '@/contexts/AppContext';
import axios from 'axios';

interface BikeCardProps {
  bike: Bike;
  user?: User;
  setBidPlacing?: () => void;
}

const BikeCard: React.FC<BikeCardProps> = ({ bike, user, setBidPlacing }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { refreshData } = useApp();
  const [likeCount, setLikeCount] = useState(bike.likes_count || 0);
  const [isLiked, setIsLiked] = useState(bike.is_liked);
  const [isBidModalOpen, setIsBidModalOpen] = useState(false);
  const [isAuctionModalOpen, setIsAuctionModalOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isParkingModalOpen, setIsParkingModalOpen] = useState(false);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isConfirmSoldOpen, setIsConfirmSoldOpen] = useState(false);
  const [walletInstructionModal, setWalletInstructionModal] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoadingOrder, setIsLoadingOrder] = useState(false);
  const [loading, setLoading] = useState(false);
  const mileage = !bike.is_bundle && bike.mileage.toLocaleString();
  const fuelType = bike.fuel_type;
  const currentBid = bike.current_bid || 0;
  const minimumPrice = Number(currentBid) > 0 ? Number(currentBid) + 500 : bike.starting_price;
  const bidCount = bike.bids_count || 0;
  const endTime = bike.end_time;
  const pendingExpireTime = bike.pending_expires_at;
  const startTime = bike.start_time;
  const location = bike.location || `${bike.address?.state || 'Unknown'}, ${bike.address?.country || 'Unknown'}`;
  const isSeller = user?.role === 'seller';
  const isAdmin = user?.role === 'admin';
  const isBuyer = user?.role === 'buyer';
  const isUpcoming = bike.bike_status === 'upcoming';
  const isActive = bike.bike_status === 'active';
  const isPending = bike.bike_status === 'pending';
  const hasEnded = bike.end_time && new Date(bike.end_time) < new Date();
  const buyerBids = bike.bids.filter((bid: any) => bid.bike_id === bike.id && bid.user_id === user?.id && bid.bid_status !== 'cancelled');
  const latestBid = buyerBids?.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0];
  const carBids = bike.bids.filter(
    (bid: Bid) => bid.bike_id === bike.id && bid.bid_status !== "cancelled"
  );

  const lastBid = [...carBids]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )[0];

  const [bidToCancel, setBidToCancel] = useState<number | null>(null);

  const getTimeRemaining = (endTime: string | Date) => {
    if (!endTime) return 'Not Started';

    const endDate = new Date(endTime);
    if (isNaN(endDate.getTime())) return 'Invalid Date';
    const now = new Date();
    const remaining = endDate.getTime() - now.getTime();
    if (remaining <= 0) return 'Ended';
    const days = Math.floor(remaining / (1000 * 60 * 60 * 24));
    const hours = Math.floor((remaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
    const pad = (n: number) => String(n).padStart(2, '0');
    if (days > 0) return `${days}d ${pad(hours)}h`;
    if (hours > 0) return `${pad(hours)}h ${pad(minutes)}m`;
    return `${pad(minutes)}m`;
  };

  const handlePlaceBid = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (user && user.wallet?.balance < parseFloat(minimumPrice * 0.1)) {
      setWalletInstructionModal(true);
    } else {
      setIsBidModalOpen(true);
    }
  };

  const getStatusColor = (status: string | null) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'upcoming': return 'bg-blue-100 text-blue-800';
      case 'active': return 'bg-green-100 text-green-800';
      case 'closing': return 'bg-gray-100 text-gray-800';
      case 'sold': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const adminStatusColor = () => {
    switch (bike.bike_status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'sold': return 'bg-blue-100 text-blue-800';
      default: return 'bg-red-100 text-red-800';
    }
  };

  const canCancelBid = (bike: Bike) => {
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
    setBidPlacing?.(true);
    setLoading(true);
    try {
      const now = new Date();
      const endTime = new Date(carEndTime);
      const tenMinutesBeforeEnd = new Date(endTime.getTime() - 10 * 60 * 1000);
      if (now > tenMinutesBeforeEnd) {
        return;
      }
      const result = await dispatch(cancelBidRequest(bikeId, bidId));
      if (result) {
        setLoading(false);
        setBidPlacing?.(false);
        if (onClose) onClose();
        await refreshData();
      }
    } catch (error) {
      console.error("Cancel bid failed:", error);
      setLoading(false);
      setBidPlacing?.(false);
    }
  };

  const handleAcceptBid = async (e: React.MouseEvent, bidId: number) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await dispatch(acceptBidRequest(bike.id, bidId));
      if (result) {
        await refreshData();
      }
    } catch (error) {
      console.error('Accept bid failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRejectBid = async (e: React.MouseEvent, bidId: number) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await dispatch(rejectBidRequest(bike.id, bidId));
      if (result) {
        console.log('data refreshed')
        await refreshData();
      }
    } catch (error) {
      console.error('Reject bid failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate('/login');
      return;
    }
    setBidPlacing?.(true);
    if (isLiked) {
      const result = await dispatch(dislikeBikeRequest(bike.id));
      if (result) {
        await refreshData();
        setIsLiked(false);
        setBidPlacing?.(false);
      }
    } else {
      const result = await dispatch(likeBikeRequest(bike.id));
      if (result) {
        setIsLiked(true);
        await refreshData();
        setBidPlacing?.(false);
      }
    }
  };

  const handleMarkSold = async () => {
    setLoading(true);
    try {
      const result = await dispatch(markBikeSoldRequest(bike.id));
      if (result) {
        setIsConfirmSoldOpen(false);
        setIsOrderModalOpen(false);
        setLoading(false);
        await dispatch(getDashboardDataRequest());
        await refreshData();
      }
    } catch (error) {
      console.error("Failed to mark bike as sold:", error);
      setLoading(false);
    }
  };

  const handleAddParkingSlot = async (parkingSlot: string) => {
    if (!parkingSlot.trim()) {
      alert('Please enter a parking slot number.');
      return;
    }
    setLoading(true);
    try {
      const result = await dispatch(addBikeSlotRequest(bike.id, parkingSlot));
      if (result) {
        setIsParkingModalOpen(false);
        setLoading(false);
        await refreshData();
      }
    } catch (error) {
      console.error("Failed to assign parking slot:", error);
      setLoading(false);
    }
  };

  const getTimeDisplay = () => {
    const now = new Date();

    if (!bike.start_time && !bike.end_time) return 'Not set';

    switch (bike.bike_status) {
      case 'upcoming':
        if (bike.start_time) {
          return formatDistanceToNow(new Date(bike.start_time), { addSuffix: true });
        }
        return 'Not set';

      case 'active':
        if (bike.end_time) {
          return getTimeRemaining(bike.end_time);
        }
        return 'No end time set';

      case 'pending':
      case 'closing':
        if (bike.end_time) {
          return formatDistanceToNow(new Date(bike.end_time), { addSuffix: true });
        }
        return 'Ended';

      case 'sold':
        return 'Bike sold';

      default:
        return 'Status unknown';
    }
  };

  const getLabel = () => {
    switch (bike.bike_status) {
      case 'upcoming':
        return isSeller ? 'Starts' : 'Starts';
      case 'active':
        return isSeller ? 'Time Left' : 'Ends';
      case 'pending':
      case 'closing':
        return isSeller ? 'Ended' : 'Ended';
      case 'sold':
        return 'Sold';
      default:
        return 'Status';
    }
  };

  return (
    <div
      className={`bg-white ${isAdmin ? 'border' : ''} rounded-lg shadow overflow-hidden ${
        !isAdmin ? 'hover:shadow-lg transition-shadow' : ''
      }`}
    >
      <Link to={`/bike/${bike.id}`} className="block flex flex-col h-full">
        <div className="relative shadow">
          {bike.is_bundle && bike.bundle_bikes?.length ? (
            <div className="grid grid-cols-2 gap-2 h-[192px]">
              {bike.bundle_bikes.slice(0, 4).map((childBike, index) => (
                <div key={childBike.id || index} className="max-h-[calc(96px-0.5rem)] h-full">
                  <img
                    src={childBike.images[0] || '/fallback-image.jpg'}
                    alt={`${childBike.make} ${childBike.model}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          ) : (
            <img
              src={bike.images[0] || '/fallback-image.jpg'}
              alt={`${bike.make} ${bike.model}`}
              className="w-full h-48 object-cover"
            />
          )}
          {!isAdmin && (
            <div className="absolute top-4 left-4">
              <span
                className={`px-2 py-1 text-xs font-medium rounded-full ${
                  isAdmin ? adminStatusColor() : getStatusColor(bike.bike_status)
                }`}
              >
                {bike.bike_status.charAt(0).toUpperCase() + bike.bike_status.slice(1)}
              </span>
            </div>
          )}
          {!isAdmin && !isSeller && (
            <div className="absolute top-4 right-4">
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
            </div>
          )}
          {isActive && endTime && (
            <div className={`absolute left-${isAdmin ? '2' : '2'} bg-red-600 text-white px-2 mt-2 rounded text-sm font-medium bottom-2`}>
              <Clock className="h-3 w-3 inline mr-1" />
              {getTimeRemaining(endTime || '')}
            </div>
          )}
          {isPending && pendingExpireTime && (
            <div className={`absolute left-${isSeller ? '2' : '2'} bg-red-600 text-white px-2 mt-2 rounded text-sm font-medium bottom-2`}>
              <Clock className="h-3 w-3 inline mr-1" />
              {getTimeRemaining(pendingExpireTime || '')}
            </div>
          )}
        </div>
        <div className={`p-${isAdmin ? '2 flex flex-col h-full' : '2 flex flex-col h-full'}`}>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {bike.is_bundle ? bike.bundle_name : `${bike.make} ${bike.model}`}
            {bike.warehouse_inspection && (
              <span className="relative group mx-2">
                <Warehouse className="h-4 w-4 inline" />
                <span className="absolute bottom-full left-1/3 -translate-x-1/2 ml-4 mb-1
                                 hidden group-hover:block rounded-md bg-gray-800 text-white
                                 text-xs px-2 py-1 whitespace-nowrap shadow-lg">
                  Warehouse
                </span>
              </span>
            )}
          </h3>
          {bike.is_bundle ? (
            <div className="flex items-center text-sm text-gray-600">
              <span><BikeIcon className="h-4 w-4 mr-1" /></span>
              <span className="whitespace-nowrap overflow-hidden text-ellipsis">Total {bike.bundle_bikes?.length} Bikes</span>
            </div>
          ) : (
            <div className="flex items-center text-sm text-gray-600 mb-2">
              <span>{!isAdmin && <MapPin className="h-4 w-4 mr-1" />}</span>
              <span className="whitespace-nowrap overflow-hidden text-ellipsis">{location}</span>
            </div>
          )}
          {bike.is_bundle && (
            <div className="flex items-center text-sm text-gray-600 mt-2 mb-2">
              <span><Package className="h-5 w-5 mr-1" /></span>
              <span className="whitespace-nowrap overflow-hidden text-ellipsis">Bundle Listing</span>
            </div>
          )}
          {!isAdmin && !bike.is_bundle && (
            <div className="flex items-center text-sm text-gray-600 mb-2">
              <span>{bike.odometer} {bike.odometer_unit}</span>
              {fuelType && (
                <>
                  <span className="mx-2">•</span>
                  <span className="capitalize">{fuelType}</span>
                </>
              )}
              <span className="mx-2">•</span>
              <span className="capitalize">{bike.transmission}</span>
            </div>
          )}
          <div className="flex items-center space-x-2 mb-2">
            {bike.approved && (
              <span className="relative group">
                <Shield className="w-5 h-5 text-success-600" />
                <span className="absolute bottom-full left-1/2 -translate-x-1/2 ml-6 mb-1
                                 hidden group-hover:block rounded-md bg-gray-800 text-white
                                 text-xs px-2 py-1 whitespace-nowrap shadow-lg">
                  Inspected
                </span>
              </span>
            )}

            {bike.accidented && (
              <span className="relative group">
                💥
                <span className="absolute bottom-full left-1/2 -translate-x-1/2 ml-6 mb-1
                                 hidden group-hover:block rounded-md bg-gray-800 text-white
                                 text-xs px-2 py-1 whitespace-nowrap shadow-lg">
                  Accidented
                </span>
              </span>
            )}

            {bike.is_parked && bike.parked_slot && (
              <span className="relative group">
                🅿️
                <span className="absolute bottom-full left-1/2 -translate-x-1/2 ml-6 mb-1
                                 hidden group-hover:block rounded-md bg-gray-800 text-white
                                 text-xs px-2 py-1 whitespace-nowrap shadow-lg">
                  {bike.parked_slot}
                </span>
              </span>
            )}
          </div>
          <div className="flex items-center justify-between mb-2 mt-auto">
            <div>
              <p className="text-sm text-gray-600">Current Bid</p>
              <p className="text-xl font-bold text-gray-900">{currentBid} MAD</p>
            </div>
            {!isAdmin ? (
              <div className="text-right">
                <p className="text-sm text-gray-600">
                  {getLabel()}
                </p>
                <p className="text-sm font-medium text-blue-600">
                  {getTimeDisplay()}
                </p>
              </div>
            ) : (
              <span className={`px-2 py-1 text-xs font-medium rounded-full ${adminStatusColor()}`}>
                {bike.bike_status || 'Unknown'}
              </span>
            )}
          </div>
          <div className="flex items-center justify-between">
            {!isAdmin && <span className="text-sm text-gray-600">{bidCount} bids</span>}
            <div className="flex space-x-2">
              {isSeller && bike.seller_id === user.id ? (
                <>
                  {bike.approved && isUpcoming &&(
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        setIsAuctionModalOpen(true);
                      }}
                      className="flex items-center space-x-1 px-3 py-1 text-sm text-gray-600 border border-gray-300 rounded hover:bg-gray-50 transition-colors"
                    >
                      <Gavel className="h-4 w-4" />
                      <span>{bike.start_time ? 'Edit Auction' : 'Start Auction'}</span>
                    </button>
                  )}
                  {lastBid && lastBid.bid_status === 'pending' && (isActive || isPending) ? (
                    <div className="flex space-x-2">
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          handleAcceptBid(e, lastBid.id);
                        }}
                        className="flex items-center space-x-1 px-3 py-1 text-sm text-white bg-blue-600 rounded hover:bg-blue-700 transition-colors"
                      >
                        <Check className="h-4 w-4" />
                        <span>Accept</span>
                      </button>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          handleRejectBid(e, lastBid.id);
                        }}
                        className="flex items-center space-x-1 px-3 py-1 text-sm text-white bg-red-600 rounded hover:bg-red-700 transition-colors"
                      >
                        <X className="h-4 w-4" />
                        <span>Reject</span>
                      </button>
                    </div>
                  ) : isUpcoming ? (
                    bike.is_bundle ? (
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          navigate(`/seller/edit-bundle/${bike.id}`, { state: { bike } });
                        }}
                        className="flex items-center space-x-1 px-3 py-1 text-sm text-gray-600 border border-gray-300 rounded hover:bg-gray-50 transition-colors"
                      >
                        <Edit className="h-4 w-4" />
                        <span>Edit</span>
                      </button>
                    ) : (
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          navigate(`/seller/edit-bike/${bike.id}`, { state: { bike } });
                        }}
                        className="flex items-center space-x-1 px-3 py-1 text-sm text-gray-600 border border-gray-300 rounded hover:bg-gray-50 transition-colors"
                      >
                        <Edit className="h-4 w-4" />
                        <span>Edit</span>
                      </button>
                    )
                  ) : null}
                </>
              ) : isBuyer && isActive ? (
                (() => {
                  const hasEnded = bike.end_time && new Date(bike.end_time) < new Date();
                  if (hasEnded) {
                    return (
                      <span className="inline-flex items-center space-x-1 px-3 py-1 text-sm font-medium text-white bg-gray-400 rounded-md select-none">
                        <Gavel className="h-4 w-4" />
                        <span>Auction Ended</span>
                      </span>
                    );
                  }
                  return (
                    <div className="flex space-x-2">
                      {latestBid && latestBid.bid_status === 'pending' && canCancelBid(bike) && (
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            setBidToCancel(latestBid.id);
                            setIsConfirmOpen(true);
                          }}
                          className="flex items-center space-x-1 px-3 py-1 text-sm text-white bg-red-600 rounded hover:bg-red-700 transition-colors"
                        >
                          <AlertTriangle className="h-4 w-4" />
                          <span>Cancel</span>
                        </button>
                      )}
                      <button
                        onClick={handlePlaceBid}
                        className="flex items-center space-x-1 px-3 py-1 text-sm text-white bg-blue-600 rounded hover:bg-blue-700 transition-colors"
                      >
                        <Gavel className="h-4 w-4" />
                        <span>Bid</span>
                      </button>
                    </div>
                  );
                })()
              ) : isAdmin ? (
                <div className="flex justify-between space-x-2">
                  {bike.order && (
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        setIsOrderModalOpen(true);
                      }}
                      className="flex items-center space-x-1 px-3 py-1 text-sm text-gray-600 border border-gray-300 rounded hover:bg-gray-50 transition-colors"
                      disabled={isLoadingOrder}
                    >
                      <FileText className="h-4 w-4" />
                      <span>{isLoadingOrder ? 'Loading...' : 'View Order'}</span>
                    </button>
                  )}
                  {bike.is_parked && (
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        setIsParkingModalOpen(true);
                      }}
                      className="flex items-center space-x-1 px-3 py-1 text-sm text-gray-600 border border-gray-300 rounded hover:bg-gray-50 transition-colors"
                    >
                      <Plus className="h-4 w-4" />
                      <span>🅿️ Slot</span>
                    </button>
                  )}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </Link>
      {isBuyer && isActive && (
        <BidModal
          bike={bike}
          isOpen={isBidModalOpen}
          setBidPlacing={setBidPlacing}
          onClose={() => setIsBidModalOpen(false)}
        />
      )}
      <AuctionSettingsModal
        bike={bike}
        isOpen={isAuctionModalOpen}
        onClose={() => setIsAuctionModalOpen(false)}
      />
      <ConfirmDelete
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        loading={loading}
        onConfirm={() =>
          bidToCancel &&
          handleCancelBid(bike.id, bidToCancel, bike.end_time!, () => setIsConfirmOpen(false))
        }
        title="Cancel Bid"
        message="Are you sure you want to cancel your bid?"
        confirmButtonText="Yes, Cancel"
        confirmingButtonText="Cancelling..."
        cancelButtonText="No, Keep"
        warningMessage={
          bidToCancel && !canCancelBid(bike)
            ? "You cannot cancel your bid within the last 10 minutes of the auction."
            : undefined
        }
      />
      <BikeOrderDetails
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
        order={bike.order}
        bike={bike}
        onMarkSold={() => setIsConfirmSoldOpen(true)}
      />
      <ConfirmDelete
        isOpen={isConfirmSoldOpen}
        onClose={() => setIsConfirmSoldOpen(false)}
        onConfirm={handleMarkSold}
        loading={loading}
        title="Mark Bike as Sold"
        message="Are you sure you want to mark this bike as sold? This action cannot be undone."
        confirmButtonText="Yes, Mark as Sold"
        confirmingButtonText="Marking Sold..."
        cancelButtonText="Cancel"
      />
      <ParkingSlotModal
        isOpen={isParkingModalOpen}
        onClose={() => setIsParkingModalOpen(false)}
        bike={bike}
        onConfirm={handleAddParkingSlot}
        loading={loading}
        title="Add Bike Parking Slot"
        message="Are you sure you want to add this bike parking slot? This action cannot be undone."
        confirmButtonText="Yes, Add Parking Slot"
        confirmingButtonText="Adding Slot..."
        cancelButtonText="Cancel"
      />
      <WalletInstructions isOpen={walletInstructionModal} onClose={() => setWalletInstructionModal(false)} />
    </div>
  );
};

export default BikeCard;