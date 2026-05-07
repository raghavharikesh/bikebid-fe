import React from 'react';

interface ConfirmDeleteProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  loading: boolean;
  title?: string;
  message?: string;
  confirmButtonText?: string;
  confirmingButtonText?: string;
  cancelButtonText?: string;
  warningMessage?: string;
}

const ConfirmDelete: React.FC<ConfirmDeleteProps> = ({
  isOpen,
  onClose,
  onConfirm,
  loading,
  title = 'Delete Confirmation',
  message = 'Are you sure you want to delete this item?',
  confirmButtonText = 'Delete',
  confirmingButtonText = 'Deleting...',
  cancelButtonText = 'Cancel',
  warningMessage,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md animate-fadeIn">
      <div className="bg-white p-6 rounded-2xl shadow-xl max-w-sm w-full transform animate-scaleIn border border-gray-100">
        <div className="flex items-center mb-4 bg-gradient-to-r from-red-50 to-red-100 rounded-lg p-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-200 text-red-700 mr-3">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
        </div>

        <p className="text-gray-700 mb-6 text-sm bg-gray-50 p-3 rounded-lg">{warningMessage || message}</p>

        <div className="flex justify-end gap-3">
          <button
            className="px-4 py-2 rounded-lg bg-gray-200 text-gray-800 hover:bg-gray-300 transition-colors font-medium"
            onClick={onClose}
          >
            {cancelButtonText}
          </button>
          {!warningMessage && (
            <button
              disabled={loading}
              className="px-4 py-2 rounded-lg bg-red-700 text-white hover:bg-red-800 transition-colors shadow-md font-medium"
              onClick={onConfirm}
            >
              {loading ? confirmingButtonText : confirmButtonText}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ConfirmDelete;