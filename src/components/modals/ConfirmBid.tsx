import React from 'react';

interface ConfirmBidProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  loading: boolean;
  title?: string;
  message?: string;
  confirmButtonText?: string;
  cancelButtonText?: string;
}

const ConfirmBid: React.FC<ConfirmBidProps> = ({
  isOpen,
  onClose,
  onConfirm,
  loading,
  title = 'Confirm Bid',
  message = 'Are you sure you want to place this bid?',
  confirmButtonText = 'Confirm',
  cancelButtonText = 'Cancel',
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md animate-fadeIn">
      <div className="bg-white p-6 rounded-2xl shadow-xl max-w-sm w-full transform animate-scaleIn border border-gray-100">
        <div className="flex items-center mb-4 bg-gradient-to-r from-green-50 to-green-100 rounded-lg p-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-200 text-green-700 mr-3">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
        </div>
        <p className="text-gray-700 mb-6 text-sm bg-gray-50 p-3 rounded-lg">{message}</p>
        <div className="flex justify-end gap-3">
          <button
            className="px-4 py-2 rounded-lg bg-gray-200 text-gray-800 hover:bg-gray-300 transition-colors font-medium"
            onClick={onClose}
          >
            {cancelButtonText}
          </button>
          <button
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 transition-colors shadow-md font-medium"
            onClick={onConfirm}
          >
            {loading ? 'Confirming...' : 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmBid;