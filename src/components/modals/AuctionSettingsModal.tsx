import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useApp } from "@/contexts/AppContext";
import { useAppDispatch, useAppSelector } from "@/hooks/reduxHooks";
import { RootState } from "@/redux/store";
import { X } from "lucide-react";
import { editBikeRequest } from "@/redux/slices/bikeSlice";
import { Bike } from "@/types";

interface AuctionSettingsModalProps {
  bike: Bike;
  isOpen: boolean;
  onClose: () => void;
}

const AuctionSettingsModal: React.FC<AuctionSettingsModalProps> = ({
  bike,
  isOpen,
  onClose,
}) => {
  const { user } = useAuth();
  const dispatch = useAppDispatch();
  const { refreshData } = useApp();
  const modalRef = useRef(null);
  const { loading, error } = useAppSelector(
    (state: RootState) => state.bike
  );
  const [startDateTime, setStartDateTime] = useState("");
  const [duration, setDuration] = useState("24h");

  useEffect(() => {
    if (bike && bike.start_time) {
      const utcDate = new Date(bike.start_time);
      const localDateTime = utcDate.toLocaleString("sv-SE", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).replace(" ", "T");
      setStartDateTime(localDateTime);
      setDuration(bike.auction_duration || "24h");
    } else {
      setStartDateTime("");
    }
  }, [bike, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const localDate = new Date(startDateTime);
    const utcDateTime = localDate.toISOString();
    const payload = {
      start_time: startDateTime ? utcDateTime : null,
      auction_duration: duration,
    };
    dispatch(editBikeRequest(bike.id, payload)).then(() => {
      onClose();
      refreshData();
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900">
            Auction Settings
          </h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={20} />
          </button>
        </div>
        {/* Form */}
        <form onSubmit={handleSubmit}>
          {/* Start Date and Time */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Bid Start Date & Time (Local Time) *
            </label>
            <input
              type="datetime-local"
              value={startDateTime}
              onChange={(e) => setStartDateTime(e.target.value)}
              min={new Date().toLocaleString("sv-SE", {
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
                hour12: false,
              }).replace(" ", "T")} // Restrict to current or future local time
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          {/* Duration */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Auction Duration *
            </label>
            <select
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="1h">1 Hour</option>
              <option value="24h">24 Hours</option>
              <option value="3d">3 Days</option>
              <option value="7d">7 Days</option>
            </select>
          </div>
          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
          {/* Buttons */}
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
              disabled={loading}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-blue-400"
            >
              {loading ? "Saving..." : "Save Auction"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AuctionSettingsModal;