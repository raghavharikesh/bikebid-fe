import React, { useState } from 'react';

interface ParkingSlotModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (slotNumber: string) => void;
  loading: boolean;
  title?: string;
  message?: string;
  confirmButtonText?: string;
  cancelButtonText?: string;
}

const ParkingSlotModal: React.FC<ParkingSlotModalProps> = ({
  isOpen,
  onClose,
  bike,
  onConfirm,
  loading,
  title = 'Assign Parking Slot',
  message = 'Enter the parking slot number for this bike.',
  confirmButtonText = 'Assign',
  cancelButtonText = 'Cancel',
}) => {
  const [parkingSlot, setParkingSlot] = useState(bike.parked_slot || '');

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (!parkingSlot.trim()) {
      alert('Please enter a parking slot number.');
      return;
    }
    onConfirm(parkingSlot);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md animate-fadeIn">
      <div className="bg-white p-6 rounded-2xl shadow-xl max-w-sm w-full transform animate-scaleIn border border-gray-100">
        <div className="flex items-center mb-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg p-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-200 text-blue-700 mr-3">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
        </div>
        <p className="text-gray-700 mb-4 text-sm bg-gray-50 p-3 rounded-lg">{message}</p>
        <div className="mb-4">
          <input
            type="text"
            value={parkingSlot}
            onChange={(e) => setParkingSlot(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
            placeholder="Enter parking slot number"
          />
        </div>
        <div className="flex justify-end gap-3">
          <button
            className="px-4 py-2 rounded-lg bg-gray-200 text-gray-800 hover:bg-gray-300 transition-colors font-medium"
            onClick={onClose}
          >
            {cancelButtonText}
          </button>
          <button
            disabled={loading || !parkingSlot.trim()}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-md font-medium disabled:bg-blue-400"
            onClick={handleConfirm}
          >
            {loading ? 'Assigning...' : confirmButtonText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ParkingSlotModal;