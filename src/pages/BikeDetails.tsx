import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  AlertTriangle,
  Plus,
  Share2,
  Clock,
  MapPin,
  Fuel,
  Flag,
  Gauge,
  Settings,
  Calendar,
  User,
  MessageSquare,
  AlertCircle,
  Gavel,
  Star,
  FileText,
} from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { useAuth } from '@/contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import { useAppSelector, useAppDispatch } from '@/hooks/reduxHooks';
import { getBikeDetailsRequest } from '@/redux/slices/bikeSlice';
import { carQaDisableRequest } from '@/redux/slices/admin/bikeSlice';
import { submitReviewRequest } from '@/redux/slices/reviewSlice';
import { createDisputeRequest } from '@/redux/slices/disputeSlice';
import { cancelBidRequest, acceptBidRequest, rejectBidRequest } from '@/redux/slices/bidSlice';
import { likeBikeRequest, dislikeBikeRequest } from '@/redux/slices/likeSlice';
import BidModal from '@/components/ui/BidModal';
import QuestionModal from '@/components/modals/QuestionModal';
import ConfirmDelete from '@/components/modals/ConfirmDelete';
import Spinner from '@/components/common/Spinner';
import WalletInstructions from '@/components/modals/WalletInstructions';
import ReviewForm from '@/components/ui/ReviewForm';
import DisputeForm from '@/components/form/DisputeForm';
import { Bike, Bid, Question, Technician, Inspection } from '@/type';

const BikeDetails: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { bikes, refreshData } = useApp();
  const { user } = useAuth();
  const [selectedImage, setSelectedImage] = useState(0);
  const [bidAmount, setBidAmount] = useState('');
  const [question, setQuestion] = useState('');
  const [showBidModal, setShowBidModal] = useState(false);
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [modalMode, setModalMode] = useState<'ask' | 'answer'>('ask');
  const [selectedQuestionId, setSelectedQuestionId] = useState<number | undefined>(undefined);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [walletInstructionModal, setWalletInstructionModal] = useState(false);
  const [bidToCancel, setBidToCancel] = useState<number | null>(null);
  const [qaDisable, setQaDisable] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showDisputeModal, setShowDisputeModal] = useState(false);
  const { carDetail: bike } = useAppSelector((state: any) => state.bike);
  const [isLiked, setIsLiked] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);
  const currentBid = bike?.current_bid || 0;
  const minimumPrice = bike && Number(currentBid) > 0 ? Number(currentBid) + 500 : (bike?.is_bundle ? parseFloat(bike?.bundle_price || '0') : bike?.starting_price || 0);

  useEffect(() => {
    if (id) {
      dispatch(getBikeDetailsRequest(id)).finally(() => setLoading(false));
    }
  }, [dispatch, id, showQuestionModal]);

  useEffect(() => {
    if (bike) {
      setQaDisable(bike.qa_disable ?? false);
      setLoading(false);
      setIsLiked(bike.is_liked);
      setBidAmount(Number(minimumPrice).toString());
      setHasEnded(bike.end_time && new Date(bike.end_time) < new Date());
    }
  }, [bike, minimumPrice]);

  const handleBidClose = async () => {
    setShowBidModal(false);
    await dispatch(getBikeDetailsRequest(id));
  };

  const handleOpenAnswerModal = (questionId: number) => {
    if (!user) {
      navigate('/login');
      return;
    }
    setModalMode('answer');
    setSelectedQuestionId(questionId);
    setShowQuestionModal(true);
  };

  const handleAskQuestion = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setModalMode('ask');
    setSelectedQuestionId(undefined);
    setShowQuestionModal(true);
  };

  const handlePlaceBid = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (user && user.wallet?.balance < parseFloat(bidAmount) * 0.1) {
      setWalletInstructionModal(true);
    } else {
      setShowBidModal(true);
    }
  };

  const handleCancelBidClick = (e: React.MouseEvent, bidId: number) => {
    if (!user) {
      navigate('/login');
      return;
    }
    e.preventDefault();
    setBidToCancel(bidId);
    setIsConfirmOpen(true);
  };

  const handleImageClick = (imageUrl: string) => {
    setZoomedImage(imageUrl);
  };

  const handleCloseZoom = () => {
    setZoomedImage(null);
  };

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && zoomedImage) {
        handleCloseZoom();
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [zoomedImage]);

  const handleReviewSubmitted = async (rating: number, comment: string) => {
    if (user) {
      setLoading(true);
      try {
        const result = await dispatch(submitReviewRequest(id, { rating, comment }));
        if (result) {
          await refreshData();
          await dispatch(getBikeDetailsRequest(id));
        } else {
          throw new Error(result.payload?.error || 'Failed to review');
        }
      } catch (error) {
        console.log(`Failed to review: ${error}`);
      } finally {
        setShowReviewModal(false);
        setLoading(false);
      }
    }
  };

  const handleDisputeSubmit = async (description: string, images: File[]) => {
    if (user) {
      setLoading(true);
      try {
        const formData = new FormData();
        formData.append('dispute[description]', description);
        
        images.forEach((img) => {
          if (img instanceof File) {
            formData.append('dispute[images][]', img);
          }
        });
        const result = await dispatch(createDisputeRequest(id, formData));
        if (result) {
          await refreshData();
          await dispatch(getBikeDetailsRequest(id));
        } else {
          throw new Error(result.payload?.error || 'Failed to raise dispute');
        }
      } catch (error) {
        console.log(`Failed to raise dispute: ${error}`);
      } finally {
        setShowDisputeModal(false);
        setLoading(false);
      }
    }
  };

  if (loading) {
    return <Spinner />;
  }

  if (!bike) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Listing not found</h1>
          <Link to="/" className="text-blue-600 hover:text-blue-700">
            ← Back
          </Link>
        </div>
      </div>
    );
  }

  if (bike && user && user.role != 'admin' && bike.seller.user_status === 'blocked') {
    navigate('/');
    return;
  }

  const getTimeRemaining = (endTime: string) => {
    const endDate = new Date(endTime);
    const now = new Date();
    const remaining = endDate.getTime() - now.getTime();
    if (remaining <= 0) return 'Ended';
    const days = Math.floor(remaining / (1000 * 60 * 60 * 24));
    const hours = Math.floor((remaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
    if (days > 0) return `${days}d ${hours}h ${minutes}m`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'upcoming':
        return 'bg-blue-100 text-blue-800';
      case 'closing':
        return 'bg-gray-100 text-gray-800';
      case 'sold':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getDisputeStatusColor = (status: string) => {
    switch (status) {
      case 'resolved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-blue-100 text-red-800';
      case 'pending':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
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
        if (onClose) onClose();
        await dispatch(getBikeDetailsRequest(id));
        await refreshData();
      }
    } catch (error) {
      console.error('Cancel bid failed:', error);
      setLoading(false);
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

  const formatLabel = (text) => {
    if (!text) return "";
    return text
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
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

  const handleQaDisableToggle = async (bikeId: number, value: string) => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }
    try {
      const newQaDisable = value === 'true';
      setQaDisable(newQaDisable);
      await dispatch(carQaDisableRequest(bikeId, { qa_disable: newQaDisable }));
      await dispatch(getBikeDetailsRequest(String(bikeId)));
    } catch (error) {
      console.error(error);
      setQaDisable(!qaDisable);
    }
  };

  const canSubmitReview = () =>
    bike.bike_status === 'sold' &&
    bike.order &&
    user?.id === bike.order.buyer_id &&
    !bike.reviewed &&
    new Date(bike.order.created_at) >= new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);

  const canRaiseDispute = () =>
    bike.bike_status === 'closing' &&
    bike.order &&
    user?.id === bike.order.buyer_id &&
    !bike.dispute &&
    new Date(bike.order.created_at) >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const canViewDispute = () =>
    bike.bike_status === 'closing' &&
    bike.dispute &&
    (user?.id === bike.seller_id || user?.id === bike.order.buyer_id)

  const isActive = bike.bike_status === 'active';
  const canBid = user?.role === 'buyer' && isActive;
  const buyerBids = bike.bids.filter(
    (bid: Bid) => bid.bike_id === bike.id && bid.user_id === user?.id && bid.bid_status !== 'cancelled'
  );
  const latestBid = buyerBids?.sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )[0];

  const carBids = bike.bids.filter(
    (bid: Bid) => bid.bike_id === bike.id && bid.bid_status !== "cancelled"
  );

  const lastBid = [...carBids]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )[0];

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
              <Link to="/" className="text-blue-600 hover:text-blue-700">
                <ArrowLeft className="h-5 w-5 text-gray-600" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {bike.is_bundle ? bike.bundle_name : `${bike.make} ${bike.model}`}
                </h1>
                {!bike.is_bundle && (
                  <p className="text-gray-600 flex items-center">
                    <MapPin className="h-4 w-4 mr-1" />
                    {bike.location}
                  </p>
                )}
              </div>
            </div>
            {user?.role == 'buyer' && (
              <div className="flex items-center space-x-2">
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
                <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <Share2 className="h-5 w-5 text-gray-600" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Images and Details */}
          <div className="lg:col-span-2 space-y-8">
            {/* Image Gallery */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="aspect-w-16 aspect-h-9">
                <img
                  src={images[selectedImage] || 'https://via.placeholder.com/400x300?text=No+Image'}
                  alt={bike.is_bundle ? bike.bundle_name : `${bike.make} ${bike.model}`}
                  className="w-full h-96 object-cover"
                />
              </div>
              <div className="p-4">
                <div className="flex space-x-2 overflow-x-auto">
                  {images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 ${
                        selectedImage === index ? 'border-blue-500' : 'border-gray-200'
                      }`}
                    >
                      <img
                        src={image}
                        alt={`View ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
            {/* Listing Details */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">
                {bike.is_bundle ? 'Bundle Details' : 'Vehicle Details'}
              </h2>
              {bike.is_bundle ? (
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Bundle Name</p>
                    <p className="font-semibold">{bike.bundle_name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Price</p>
                    <p className="font-semibold">{bike.starting_price} MAD</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Included Bikes</p>
                    <div className="space-y-4">
                      {bike.bundle_bikes?.map((childBike) => (
                        <div
                          key={childBike.id}
                          className="bg-white border border-gray-200 rounded-lg shadow flex overflow-hidden"
                        >
                          <div className="w-1/3">
                            <img
                              src={childBike.images?.[0] || 'https://via.placeholder.com/150x150?text=No+Image'}
                              alt={`${childBike.make} ${childBike.model}`}
                              className="w-full h-full object-cover cursor-pointer"
                              onClick={() => handleImageClick(childBike.images?.[0] || 'https://via.placeholder.com/150x150?text=No+Image')}
                            />
                          </div>
                          <div className="w-2/3 p-4">
                            <Link 
                              to={`/bike/${childBike.id}`} 
                              className="font-semibold text-blue-600 hover:underline hover:text-blue-800"
                            >
                              {childBike.make} {childBike.model} ({childBike.year})
                            </Link>
                            <p className="text-sm text-gray-600 mt-1">VIN: {childBike.vin}</p>
                            <p className="text-sm text-gray-600 mt-1 capitalize">Condition: {childBike.condition?.join(', ') || 'N/A'}</p>
                            <p className="text-sm text-gray-600 mt-1">Mileage: {childBike.mileage} km</p>
                          </div>
                        </div>
                      )) || <p className="text-sm text-gray-600">No bikes in bundle</p>}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <div className="text-center">
                      <Calendar className="h-6 w-6 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">Year</p>
                      <p className="font-semibold">{bike.year}</p>
                    </div>
                    <div className="text-center">
                      <Gauge className="h-6 w-6 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">Odometer</p>
                      <p className="font-semibold">{bike?.odometer} {bike?.odometer_unit}</p>
                    </div>
                    <div className="text-center">
                      <Fuel className="h-6 w-6 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">Fuel Type</p>
                      <p className="font-semibold capitalize">{bike.fuel_type}</p>
                    </div>
                    <div className="text-center">
                      <Settings className="h-6 w-6 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">Transmission</p>
                      <p className="font-semibold capitalize">{bike.transmission}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Trim</p>
                      <p className="font-semibold">{bike.model} {bike.make} {bike.trim}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">VIN</p>
                      <p className="font-semibold">{bike.vin}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Condition</p>
                      <div className="flex flex-wrap gap-1">
                        {bike.condition?.map((cond, index) => {
                          const isDamaged = cond.toLowerCase() === 'damaged';
                          return (
                            <span
                              key={index}
                              className={`inline-block px-2 py-1 text-xs font-medium rounded-full capitalize
                                ${isDamaged ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}
                            >
                              {cond.toLowerCase() === 'certified' ? 'Certified by Bikebid' : cond}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Color</p>
                      <p className="font-semibold">{bike.color}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Mileage</p>
                      <p className="font-semibold">{bike?.mileage} km</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Powertrain</p>
                      <p className="font-semibold">{bike.powertrain}</p>
                    </div>
                    {bike?.show_reserve_price && bike?.reserve_price && (
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Reserve Price</p>
                        <p className="font-semibold">{bike?.reserve_price} MAD</p>
                      </div>
                    )}
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Starting Price</p>
                      <p className="font-semibold">{bike?.starting_price} MAD</p>
                    </div>
                    {bike.is_parked && bike.parked_slot && (
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Parking Slot No.</p>
                        <p className="font-semibold capitalize">{bike.parked_slot}</p>
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Vehicle Features</p>
                    <p className="text-gray-800">{bike.vehicle_features}</p>
                  </div>
                </div>
              )}
            </div>
            {/* Technician Information (only for non-bundles) */}
            {!bike.is_bundle && bike.technician && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Technician Information</h2>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    {bike.technician ? (
                      <>
                        <div className="w-12 h-12 bg-gray-300 rounded-full overflow-hidden">
                          <img
                            src={bike.technician.profile_photo_url}
                            alt="technician"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">
                            {bike.technician.first_name} {bike.technician.last_name}
                          </p>
                          <p className="text-sm text-gray-600 capitalize">{bike.technician.email}</p>
                        </div>
                      </>
                    ) : (
                      <div>
                        <p className="font-semibold text-gray-900">Warehouse Inspection Selected</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
            {/* Inspection Information (only for non-bundles) */}
            {!bike.is_bundle && bike.inspected && bike?.inspection?.is_checked && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  Inspection Report #{bike.inspection.inspection_number}
                </h2>
                <div className="space-y-2 text-gray-600">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Bike Make</p>
                      <p className="font-semibold">{bike.inspection.bike_make}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Bike Model</p>
                      <p className="font-semibold">{bike.inspection.bike_model}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Bike Year</p>
                      <p className="font-semibold">{bike.inspection.bike_year}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">VIN</p>
                      <p className="font-semibold">{bike.inspection.vin}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Mileage</p>
                      <p className="font-semibold">{formatLabel(bike.inspection.mileage)} km</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Odometer</p>
                      <p className="font-semibold">{bike.inspection.odometer} {bike.inspection.odometer_unit}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Engine</p>
                      <p className="font-semibold">{formatLabel(bike.inspection.engine)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Transmission</p>
                      <p className="font-semibold">{formatLabel(bike.inspection.transmission)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Suspension</p>
                      <p className="font-semibold">{formatLabel(bike.inspection.suspension)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Brakes</p>
                      <p className="font-semibold">{formatLabel(bike.inspection.brakes)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">AC</p>
                      <p className="font-semibold">{formatLabel(bike.inspection.ac)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Electronics</p>
                      <p className="font-semibold">{formatLabel(bike.inspection.electronics)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Tyres</p>
                      <p className="font-semibold">{formatLabel(bike.inspection.tyres)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Glass</p>
                      <p className="font-semibold">{formatLabel(bike.inspection.glass)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Paint Quality</p>
                      <p className="font-semibold">{formatLabel(bike.inspection.paint_quality)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Interior Cleanliness</p>
                      <p className="font-semibold">{formatLabel(bike.inspection.interior_cleanliness)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Accident History</p>
                      <p className="font-semibold">{formatLabel(bike.inspection.accident_history)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Modifications</p>
                      <p className="font-semibold">{formatLabel(bike.inspection.modifications)}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Technician Notes</p>
                    <p className="font-semibold">{formatLabel(bike.inspection.technician_notes)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Accident Diagram</p>
                    {bike.inspection.accident_diagram ? (
                      <img
                        src={bike.inspection.accident_diagram}
                        alt="Accident Diagram"
                        className="max-w-full h-auto mt-2 rounded"
                        style={{ maxHeight: '300px' }}
                        onClick={() => handleImageClick(bike.inspection.accident_diagram)}
                      />
                    ) : (
                      <p className="font-semibold">N/A</p>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Legal Technician Report</p>
                    {bike.inspection.legal_report ? (
                      bike.inspection.legal_report.endsWith('.pdf') ||
                      bike.inspection.legal_report.endsWith('.doc') ||
                      bike.inspection.legal_report.endsWith('.docx') ? (
                        <a
                          href={bike.inspection.legal_report}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline flex items-center space-x-1"
                        >
                          <FileText className="h-4 w-4" />
                          <span>View Legal Report</span>
                        </a>
                      ) : (
                        <img
                          src={bike.inspection.legal_report}
                          alt="Legal Technician Report"
                          className="max-w-full h-auto mt-2 rounded"
                          style={{ maxHeight: '300px' }}
                          onClick={() => handleImageClick(bike.inspection.legal_report)}
                        />
                      )
                    ) : (
                      <p className="font-semibold">N/A</p>
                    )}
                  </div>
                </div>
              </div>
            )}
            {/* Questions */}
            {(!bike?.qa_disable || user?.role === 'admin') && (
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-gray-900">Questions & Answers</h2>
                  {user?.role === 'admin' && (
                    <select
                      value={qaDisable ? 'true' : 'false'}
                      onChange={(e) => handleQaDisableToggle(bike.id, e.target.value)}
                      className="inline-flex items-center px-3 py-1 rounded-lg text-sm font-medium border shadow-sm focus:outline-none disabled:bg-gray-200 disabled:text-gray-500 disabled:cursor-not-allowed hover:bg-opacity-80 transition-colors"
                    >
                      <option value="false" className="bg-green-50 text-green-800">
                        Enabled
                      </option>
                      <option value="true" className="bg-red-50 text-red-800">
                        Disabled
                      </option>
                    </select>
                  )}
                  {user?.role === 'buyer' && bike.bike_status === 'active' && (
                    <button
                      onClick={handleAskQuestion}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                    >
                      <MessageSquare className="h-4 w-4" />
                      <span>{user ? 'Ask Question' : 'Login to Ask Question'}</span>
                    </button>
                  )}
                </div>
                <div className="space-y-4">
                  {bike.bike_questions.length > 0 ? (
                    bike.bike_questions.map((q) => (
                      <div key={q.id} className="border-b border-gray-200 pb-4">
                        <div className="flex items-start space-x-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <User className="h-4 w-4 text-blue-600" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              {user?.role === 'seller' && !q.answer && (
                                <button
                                  onClick={() => handleOpenAnswerModal(q.id)}
                                  className="text-sm text-blue-600 hover:text-blue-700"
                                >
                                  Answer
                                </button>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 mt-1">{q.content}</p>
                            <p className="text-xs text-gray-500 mt-1">
                              {formatDistanceToNow(new Date(q.created_at), { addSuffix: true })}
                            </p>
                          </div>
                        </div>
                        {q.answer && (
                          <div className="ml-11 mt-2 bg-gray-50 p-3 rounded-lg">
                            <p className="text-sm text-gray-800">{q.answer}</p>
                            <p className="text-xs text-gray-500 mt-1">
                              Answered by Seller •{' '}
                              {q.answered_at
                                ? formatDistanceToNow(new Date(q.answered_at), { addSuffix: true })
                                : 'Recently'}
                            </p>
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="text-center text-gray-500 text-sm">No questions yet.</div>
                  )}
                </div>
              </div>
            )}
          </div>
          <div className="space-y-6">
            {canSubmitReview() && !bike.review && (
              <div className="bg-white rounded-lg shadow p-6">
                <button
                  onClick={() => setShowReviewModal(true)}
                  className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
                >
                  <MessageSquare className="h-5 w-5" />
                  <span>Submit Review</span>
                </button>
              </div>
            )}
            {bike.review && (
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-gray-800 font-medium mb-3">Buyer Review</p>
                <div className="flex items-center space-x-1 mb-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-6 w-6 ${
                        star <= (bike.review.rating || 0)
                          ? 'text-yellow-400 fill-current'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-sm text-gray-600">{bike.review.comment}</p>
              </div>
            )}
            {canRaiseDispute() && (
              <div className="bg-white rounded-lg shadow p-6">
                <button
                  onClick={() => setShowDisputeModal(true)}
                  className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
                >
                  <Flag className="h-5 w-5" />
                  <span>Raise Dispute</span>
                </button>
              </div>
            )}
            {canViewDispute() && (
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-gray-900">Dispute Status</h2>
                  <span
                    className={`px-2 py-1 text-sm font-medium rounded-full ${getDisputeStatusColor(
                      bike.dispute?.r_status
                    )}`}
                  >
                    {bike.dispute?.r_status?.charAt(0).toUpperCase() + bike.dispute?.r_status?.slice(1) || ''}
                  </span>
                </div>
                <p className="text-sm text-gray-600">{bike.dispute?.description}</p>
                {bike.dispute?.images && bike.dispute.images.length > 0 && (
                  <div className="mt-4">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">
                      Dispute Images ({bike.dispute.images.length})
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {bike.dispute.images.map((image, index) => (
                        <div key={index} className="relative">
                          <img
                            src={image}
                            alt={`Dispute image ${index + 1}`}
                            className="w-full h-32 object-cover rounded-lg"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                { bike.dispute?.resolution && (
                  <>
                    <h2 className="text-xl font-bold mt-4 mb-2 text-gray-900">Resolution Notes</h2>
                    <p className="text-sm text-gray-600">{bike.dispute?.resolution_notes}</p>
                  </>
                )}
              </div>
            )}
            {/* Auction Status */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">Auction Status</h2>
                <span
                  className={`px-2 py-1 text-sm font-medium rounded-full ${getStatusColor(
                    bike.bike_status
                  )}`}
                >
                  {bike?.bike_status?.charAt(0).toUpperCase() + bike?.bike_status?.slice(1) || ''}
                </span>
              </div>
              {isActive && (
                <div className="mb-6">
                  <p className="text-sm text-gray-600 mb-1">Time Remaining</p>
                  <div className="flex items-center space-x-2">
                    <Clock className="h-5 w-5 text-red-500" />
                    <span className="text-2xl font-bold text-red-500">
                      {bike.end_time && (getTimeRemaining(bike.end_time) || '')}
                    </span>
                  </div>
                </div>
              )}
              <div className="mb-6">
                <p className="text-sm text-gray-600 mb-1">Current Bid</p>

                <div className="flex items-start justify-between">
                  <p className="text-3xl font-bold text-gray-900">
                    {bike.current_bid} MAD
                  </p>

                  {lastBid && lastBid.bid_status === 'pending' && user?.role === 'seller' && bike.seller_id == user.id && (isActive || bike.bike_status == 'pending') && (
                    <div className="flex flex-col items-end">
                      <button
                        onClick={() => handleAcceptBid(lastBid.id)}
                        className="bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors w-28 text-center"
                      >
                        Accept Bid
                      </button>

                      <button
                        onClick={() => handleRejectBid(lastBid.id)}
                        className="bg-red-600 text-white text-sm font-medium mt-2 px-4 py-2 rounded-lg hover:bg-red-700 transition-colors w-28 text-center"
                      >
                        Reject Bid
                      </button>
                    </div>
                  )}
                </div>

                <p className="text-sm text-gray-600 mt-1">
                  {bike.bids_count} bids placed
                </p>
              </div>
              {bike?.show_reserve_price && bike?.reserve_price && (
                <div className="mb-6">
                  <p className="text-sm text-gray-600 mb-1">Reserve Price</p>
                  <p className="text-lg font-semibold text-gray-900">{bike?.reserve_price} MAD</p>
                  {parseFloat(currentBid) >= parseFloat(bike.reserve_price) && (
                    <p className="text-sm text-green-600 mt-1">Reserve met!</p>
                  )}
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
                      {user?.role === 'buyer' && (
                        <>
                          <button
                            onClick={handlePlaceBid}
                            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
                          >
                            <Gavel className="h-5 w-5" />
                            <span>
                              {user ? (latestBid && latestBid.bid_status === 'pending' ? 'Place New Bid' : 'Place Bid') : 'Login to Place Bid'}
                            </span>
                          </button>
                          {latestBid && latestBid.bid_status === 'pending' && canCancelBid(bike) && (
                            <button
                              onClick={(e) => handleCancelBidClick(e, latestBid.id)}
                              className="w-full bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center space-x-2"
                            >
                              <AlertTriangle className="h-5 w-5" />
                              <span>Cancel Latest Bid</span>
                            </button>
                          )}
                          <div className="text-center text-sm text-gray-600">
                            <p>10% of your {latestBid ? 'latest bid' : 'bid'} will be blocked from your wallet</p>
                            <p>
                              You can {latestBid ? 'cancel your latest bid' : 'remove your bid'}{' '}
                              {canCancelBid(bike)
                                ? 'anytime before the last 10 minutes of the auction'
                                : '(cancellation not allowed in the last 10 minutes)'}
                            </p>
                            {latestBid && (
                              <p>
                                Your latest bid: {latestBid.amount} MAD (Locked: {latestBid.locked_amount} MAD)
                              </p>
                            )}
                          </div>
                        </>
                      )}
                    </>
                  )}
                </div>
              )}
              {bike.bike_status === 'upcoming' && bike.start_time && (
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-2">Auction starts in</p>
                  <p className="text-lg font-semibold text-blue-600">
                    {formatDistanceToNow(bike.start_time, { addSuffix: true })}
                  </p>
                </div>
              )}
            </div>
            {/* Inspection Required (only for non-bundles) */}
            {!bike.is_bundle && bike.inspectionRequired && (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Inspection Required</h3>
                <div className="flex items-start space-x-3">
                  <AlertCircle className="h-5 w-5 text-orange-500 mt-1" />
                  <div>
                    <p className="text-sm text-gray-800">
                      This vehicle requires professional inspection before bidding.
                    </p>
                    <p className="text-sm text-gray-600 mt-2">
                      Inspection report will be available before auction starts.
                    </p>
                  </div>
                </div>
              </div>
            )}
            {/* Bid History */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Bid History</h3>
                {isActive && (
                  <Link
                    to={`/bike/${id}/bids`}
                    className="bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Live Bids
                  </Link>
                )}
              </div>
              <div className="space-y-3">
                {bike.bids && bike.bids.length > 0 ? (
                  [...bike.bids]
                    .filter((bid) => bid.bid_status !== "cancelled")
                    .slice(0, 10)
                    .sort(
                      (a, b) =>
                        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
                    )
                    .map((bid, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-4 border border-gray-200 rounded-lg shadow-sm bg-gray-50 hover:bg-gray-100 transition-colors"
                      >
                        {user?.role === "admin" ? (
                          <>
                            <div className="flex flex-col">
                              <p className="text-sm font-medium text-gray-900">
                                {bid.user_name}
                              </p>
                              <p className="text-xs text-gray-600">
                                {bid.user_email}
                              </p>
                            </div>

                            <div className="flex flex-col items-end">
                              <span className="text-sm font-semibold text-green-600 flex items-center gap-1">
                                <Plus className="h-4 w-4 text-green-600" />
                                {parseFloat(bid.amount)} MAD
                              </span>
                              <p className="text-xs text-gray-600">
                                {formatDistanceToNow(bid.created_at, { addSuffix: true })}
                              </p>
                            </div>
                          </>
                        ) : (
                          <>
                            <span className="text-sm font-semibold text-green-600 flex items-center gap-1">
                              <Plus className="h-4 w-4 text-green-600" />
                              {parseFloat(bid.amount)} MAD
                            </span>

                            <div className="flex flex-col items-end">
                              {bid.user_id === user?.id && (
                                <p className="text-sm font-medium text-gray-900">You</p>
                              )}
                              <p className="text-xs text-gray-600">
                                {formatDistanceToNow(bid.created_at, { addSuffix: true })}
                              </p>
                            </div>
                          </>
                        )}
                      </div>
                    ))
                ) : (
                  <p className="text-sm text-gray-600">No bids yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      {zoomedImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[100]"
          onClick={handleCloseZoom}
        >
          <div className="relative max-w-4xl w-full">
            <img
              src={zoomedImage}
              alt="Zoomed Image"
              className="w-full h-auto max-h-[90vh] object-contain"
            />
            <button
              className="absolute top-4 right-4 bg-white text-black rounded-full p-2 hover:bg-gray-200"
              onClick={handleCloseZoom}
            >
              ✕
            </button>
          </div>
        </div>
      )}
      {showBidModal && user && (
        <BidModal bike={bike} isOpen={showBidModal} onClose={handleBidClose} />
      )}
      {showQuestionModal && user && (
        <QuestionModal
          isOpen={showQuestionModal}
          onClose={() => {
            setShowQuestionModal(false);
            setSelectedQuestionId(undefined);
          }}
          bikeId={id!}
          mode={modalMode}
          questionId={selectedQuestionId}
        />
      )}
      {showReviewModal && user && (
        <ReviewForm
          isOpen={showReviewModal}
          onClose={() => setShowReviewModal(false)}
          onReviewSubmitted={handleReviewSubmitted}
        />
      )}
      {showDisputeModal && user && (
        <DisputeForm
          isOpen={showDisputeModal}
          onClose={() => setShowDisputeModal(false)}
          onDisputeSubmit={handleDisputeSubmit}
        />
      )}
      <ConfirmDelete
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={() =>
          bidToCancel &&
          handleCancelBid(bike.id, bidToCancel, bike.end_time!, () => setIsConfirmOpen(false))
        }
        loading={loading}
        title="Cancel Bid"
        message={`Are you sure you want to cancel your bid for this ${bike.is_bundle ? 'bundle' : 'bike'}?`}
        confirmButtonText="Yes, Cancel"
        confirmingButtonText="Cancelling..."
        cancelButtonText="No, Keep"
        warningMessage={
          bidToCancel && !canCancelBid(bike)
            ? 'You cannot cancel your bid within the last 10 minutes of the auction.'
            : undefined
        }
      />
      <WalletInstructions isOpen={walletInstructionModal} onClose={() => setWalletInstructionModal(false)} />
    </div>
  );
};

export default BikeDetails;