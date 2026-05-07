import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useApp } from '@/contexts/AppContext';
import { useAppDispatch, useAppSelector } from '@/hooks/reduxHooks';
import { X } from 'lucide-react';
import { placeBidRequest } from '@/redux/slices/bidSlice';
import { Bike } from '@/types';
import ConfirmBid from '@/components/modals/ConfirmBid';

interface BidModalProps {
  bike: Bike;
  isOpen: boolean;
  onClose: () => void;
  setBidPlacing?: () => void;
}

const BidModal: React.FC<BidModalProps> = ({ bike, isOpen, onClose, setBidPlacing }) => {
  const { user } = useAuth();
  const dispatch = useAppDispatch();
  const { refreshData } = useApp();
  const modalRef = useRef(null);
  const { error } = useAppSelector((state: RootState) => state.bid);
  const [bidAmount, setBidAmount] = useState('');
  const [bidError, setBidError] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const currentBid = bike.current_bid || 0;
  const minimumPrice = bike.starting_price;
  const minimumBid = currentBid > 0 ? Number(currentBid) + 500 : minimumPrice

  useEffect(() => {
    if (isOpen) {
      const defaultBid = currentBid > 0 
        ? Number(currentBid) + 500
        : minimumPrice;
      setBidAmount(defaultBid.toString());
    }
  }, [isOpen, currentBid, minimumPrice]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const amount = parseFloat(bidAmount);
    
    if (isNaN(amount) || amount <= currentBid) {
      return;
    }
    
    setShowConfirm(true);
  };

  const handleConfirmBid = async () => {
    setLoading(true);
    setBidPlacing?.(true);
    try {
      const amount = parseFloat(bidAmount);
      const result = await dispatch(placeBidRequest(bike.id, amount));
      if (result) {
        await refreshData();
        setShowConfirm(false);
        setLoading(false);
        setBidPlacing?.(false);
        onClose();
      }
    } catch (error) {
      console.error('Bid submission failed:', error);
      setShowConfirm(false);
      setLoading(false);
      setBidPlacing?.(false);
    }
  };

  const handleBidChange = (e) => {
    const value = e.target.value;
    setBidAmount(value);

    if (value && Number(value) < minimumBid) {
      setBidError(`Bid must be at least ${minimumBid}`);
    } else if (value && Number(value) < currentBid) {
      setBidError(`Bid must be greater than last bid ${currentBid}`);
    } else {
      setBidError('');
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-md">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Place Your Bid</h3>
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bid Amount (MAD)
              </label>
              <input
                type="number"
                value={bidAmount}
                onChange={handleBidChange}
                step="1000"
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  bidError ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder={`Minimum: ${minimumBid}`}
                required
              />
              {bidError && (
                <p className="mt-1 text-sm text-red-500">{bidError}</p>
              )}
            </div>
            <div className="mb-4">
              <p className="text-sm text-gray-600">
                Current bid: {currentBid} MAD
              </p>
              <p className="text-sm text-gray-600">
                10% ({bidAmount ? (parseFloat(bidAmount) * 0.1).toFixed(2) : '0.00'} MAD) will be blocked from your wallet
              </p>
              {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
            </div>
            <div className="flex space-x-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || bidError !== ''}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-blue-400"
              >
                {loading ? 'Placing Bid...' : 'Place Bid'}
              </button>
            </div>
          </form>
        </div>
      </div>
      <ConfirmBid
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleConfirmBid}
        loading={loading}
        title="Confirm Bid"
        message={`Are you sure you want to place a bid of ${bidAmount} MAD for ${bike.make} ${bike.model}?`}
        confirmButtonText="Confirm Bid"
        cancelButtonText="Cancel"
      />
    </>
  );
};

export default BidModal;