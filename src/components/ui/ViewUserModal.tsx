import React, { useState, useEffect, useRef } from 'react';
import { FileText } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const ViewUserModal = ({ isOpen, onClose, user }) => {
  const modalRef = useRef(null);
  const notTechnician = user?.role !== 'technician';
  const [zoomedImage, setZoomedImage] = useState(null);

  const handleImageClick = (imageUrl) => {
    setZoomedImage(imageUrl);
  };

  const handleCloseZoom = () => {
    setZoomedImage(null);
  };

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape' && zoomedImage) {
        handleCloseZoom();
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [zoomedImage]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const garageSubscription =
    user.role === "seller" && user.seller_type === "garage"
      ? user.is_trial_active || user.subscription_status === "trial"
        ? "trial"
        : "inactive"
      : "inactive";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div ref={modalRef} className="bg-white p-6 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-semibold capitalize mb-4">{user?.role} Details</h2>
        {user ? (
          <>
            <div className="flex flex-col sm:flex-row justify-between gap-4 mb-4">
              <div className="flex-shrink-0">
                {user.profile_photo_url ? (
                  <img
                    src={user.profile_photo_url}
                    alt="Profile Photo"
                    className="max-w-full h-auto rounded"
                    style={{ maxHeight: '200px', maxWidth: '200px' }}
                    onClick={() => handleImageClick(user.profile_photo_url)}
                  />
                ) : (
                  <div className="w-48 h-48 flex items-center justify-center bg-gray-100 rounded text-gray-600">
                    N/A
                  </div>
                )}
              </div>
              {user?.role === 'seller' && user?.seller_type === 'garage' && (
                <div className="bg-white rounded-lg shadow p-4 w-full sm:w-64">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Subscription</h3>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-700">Status</span>
                      <span
                        className={`text-sm font-medium ${
                          garageSubscription === 'active'
                            ? 'text-green-600'
                            : garageSubscription === 'trial'
                            ? 'text-blue-600'
                            : 'text-red-600'
                        }`}
                      >
                        {garageSubscription === 'active'
                          ? 'Active'
                          : garageSubscription === 'trial'
                          ? 'Trial'
                          : 'Inactive'}
                      </span>
                    </div>
                    {user?.subscription && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-700">
                          {garageSubscription === 'trial' ? 'Trial Ends' : 'Renews'}
                        </span>
                        <span className="text-sm text-gray-900">
                          {formatDistanceToNow(new Date(user.subscription.end_date), {
                            addSuffix: true,
                          })}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
            {/* Other User Details */}
            <div className="space-y-2 text-gray-600">
              <p>
                <strong>First Name:</strong> {user.first_name}
              </p>
              <p>
                <strong>Last Name:</strong> {user.last_name}
              </p>
              <p>
                <strong>Email:</strong> {user.email}
              </p>
              <p className="capitalize">
                <strong>User Role:</strong> {user.role}
              </p>
              {user.role === 'admin' && (
                <p>
                  <strong>Wallet Access:</strong> {user.wallet_access ? 'Yes' : 'No'}
                </p>
              )}
              {notTechnician && (
                <p>
                  <strong>National Identity Document:</strong>{' '}
                  {user.national_identity_url ? (
                    user.national_identity_url.endsWith('.pdf') ||
                    user.national_identity_url.endsWith('.doc') ||
                    user.national_identity_url.endsWith('.docx') ? (
                      <a
                        href={user.national_identity_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline flex items-center space-x-1"
                      >
                        <FileText className="h-4 w-4" />
                        <span>View Identity Document</span>
                      </a>
                    ) : (
                      <img
                        src={user.national_identity_url}
                        alt="National Identity Document"
                        className="max-w-full h-auto mt-2 rounded"
                        style={{ maxHeight: '300px' }}
                        onClick={() => handleImageClick(user.national_identity_url)}
                      />
                    )
                  ) : (
                    'N/A'
                  )}
                </p>
              )}
            </div>
          </>
        ) : (
          <div>User not found.</div>
        )}
        <div className="mt-6 flex justify-end space-x-4">
          <button
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            onClick={onClose}
          >
            Close
          </button>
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
    </div>
  );
};

export default ViewUserModal;