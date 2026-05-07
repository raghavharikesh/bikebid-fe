import React, { useEffect, useRef, useState } from "react";
import { X } from 'lucide-react';
import { Dispute } from "@/type";

interface ReviewDisputeProps {
  isOpen: boolean;
  onClose: () => void;
  dispute?: Dispute | null;
}

interface Dispute {
  number: string;
  r_status: string;
  description: string;
  resolution?: string;
  resolution_notes?: string;
  images?: string[];
}

const ReviewDispute: React.FC<ReviewDisputeProps> = ({ isOpen, onClose, dispute }) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);

  // useEffect(() => {
  //   const handleClickOutside = (event: MouseEvent) => {
  //     if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
  //       onClose();
  //     }
  //   };
  //   if (isOpen) {
  //     document.addEventListener("mousedown", handleClickOutside);
  //   }
  //   return () => {
  //     document.removeEventListener("mousedown", handleClickOutside);
  //   };
  // }, [isOpen, onClose]);

  const getDisputeStatusColor = (status?: string) => {
    switch (status) {
      case "resolved":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      case "pending":
      default:
        return "bg-yellow-100 text-yellow-800";
    }
  };

  const getResolutionColor = (resolution?: string) => {
    switch (resolution) {
      case "refunded":
        return "bg-green-100 text-green-800";
      case "no_refunded":
        return "bg-red-100 text-red-800";
      case "replacement":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleImageClick = (image: string) => {
    setZoomedImage(image);
  };

  const handleCloseZoom = () => {
    setZoomedImage(null);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div
        ref={modalRef}
        className="bg-white p-6 rounded-lg shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">Dispute #{dispute?.number} Details</h2>
        {dispute ? (
          <>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-medium text-gray-800">Description</h3>
              <span
                className={`px-3 py-1 text-sm font-medium rounded-full ${getDisputeStatusColor(
                  dispute.r_status
                )}`}
              >
                {dispute.r_status
                  ? dispute.r_status.charAt(0).toUpperCase() + dispute.r_status.slice(1)
                  : "Unknown"}
              </span>
            </div>
            <p className="text-sm text-gray-600">{dispute.description}</p>
            {dispute.images && dispute.images.length > 0 && (
              <div className="mt-4">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Dispute Images ({dispute.images.length})
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {dispute.images.map((image, index) => (
                    <div
                      key={index}
                      className="relative cursor-pointer"
                      onClick={() => handleImageClick(image)}
                      role="button"
                      aria-label={`View dispute image ${index + 1}`}
                    >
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
            {dispute.resolution && (
              <>
                <div className="flex items-center justify-between mt-4 mb-6">
                  <h3 className="text-lg font-medium text-gray-800">Resolution Notes</h3>
                  <span
                    className={`px-3 py-1 text-sm font-medium rounded-full ${getResolutionColor(
                      dispute.resolution
                    )}`}
                  >
                    {dispute.resolution
                      ? dispute.resolution.charAt(0).toUpperCase() + dispute.resolution.slice(1)
                      : "Unknown"}
                  </span>
                </div>
                <p className="text-sm text-gray-600">{dispute.resolution_notes}</p>
              </>
            )}
          </>
        ) : (
          <p className="text-gray-600">Dispute not found.</p>
        )}
        <div className="mt-6 flex justify-end">
          <button
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
      {zoomedImage && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center bg-black bg-opacity-75"
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed image modal"
        >
          <div className="relative max-w-4xl w-full max-h-[90vh] p-4">
            <button
              onClick={handleCloseZoom}
              className="absolute top-4 right-4 text-white hover:text-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Close zoomed image"
            >
              <X size={32} />
            </button>
            <img
              src={zoomedImage}
              alt="Zoomed dispute image"
              className="w-full h-auto max-h-[80vh] object-contain rounded-lg"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ReviewDispute;