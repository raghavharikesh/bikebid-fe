import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useApp } from '@/contexts/AppContext';
import { useAppSelector, useAppDispatch } from '@/hooks/reduxHooks';
import { approveInspectionRequest } from '@/redux/slices/admin/inspectionSlice';
import { FileText } from 'lucide-react';

const InspectionView = ({ isOpen, onClose, inspection, updateCard, setApproveChange }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { refreshData } = useApp();
  const dispatch = useAppDispatch();
  const modalRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [updatedInspection, setUpdatedInspection] = useState(inspection);
  const [zoomedImage, setZoomedImage] = useState(null);

  const handleApprove = async () => {
    if (user?.role === 'admin') {
      setLoading(true);
      setApproveChange(true);
      try {
        const result = await dispatch(approveInspectionRequest(inspection.id));
        if (result) {
          setUpdatedInspection({ ...updatedInspection, is_checked: true });
          updateCard({ ...result, is_checked: true });
          await refreshData();
        } else {
          throw new Error(result.payload?.error || 'Failed to approve inspection');
        }
      } catch (error) {
        console.log(`Failed to approve inspection: ${error}`);
      } finally {
        setLoading(false);
        setApproveChange(false);
      }
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        onClose(inspection);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  const handleImageClick = (imageUrl) => {
    setZoomedImage(imageUrl);
  };

  const handleCloseZoom = () => {
    setZoomedImage(null);
  };

  const formatLabel = (text) => {
    if (!text) return "";
    return text
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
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

  if (!isOpen) return null;

  return (
    <>
      {/* Main Inspection Modal */}
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div ref={modalRef} className="bg-white p-6 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <h2 className="text-2xl font-semibold mb-4">Inspection #{updatedInspection?.inspection_number}</h2>
          {loading ? (
            <div>Loading...</div>
          ) : updatedInspection ? (
            <div className="space-y-2 text-gray-600">
              <div className="flex justify-between capitalize">
                <p><strong>Bike Make:</strong> {updatedInspection.bike_make}</p>
                <p><strong>Bike Model:</strong> {updatedInspection.bike_model}</p>
              </div>
              <div className="flex justify-between capitalize">
                <p><strong>Bike Year:</strong> {updatedInspection.bike_year}</p>
                <p><strong>VIN:</strong> {updatedInspection.vin}</p>
              </div>
              <div className="flex justify-between capitalize">
                <p><strong>Engine:</strong> {updatedInspection.engine}</p>
                <p><strong>Transmission:</strong> {updatedInspection.transmission}</p>
              </div>
              <div className="flex justify-between capitalize">
                <p><strong>Odometer:</strong> {updatedInspection.odometer}</p>
                <p><strong>Odometer Unit:</strong> {updatedInspection.odometer_unit}</p>
              </div>
              <div className="flex justify-between capitalize">
                <p><strong>Suspension:</strong> {formatLabel(updatedInspection.suspension)}</p>
                <p><strong>Brakes:</strong> {formatLabel(updatedInspection.brakes)}</p>
              </div>
              <div className="flex justify-between capitalize">
                <p><strong>AC:</strong> {formatLabel(updatedInspection.ac)}</p>
                <p><strong>Electronics:</strong> {formatLabel(updatedInspection.electronics)}</p>
              </div>
              <div className="flex justify-between capitalize">
                <p><strong>Tyres:</strong> {formatLabel(updatedInspection.tyres)}</p>
                <p><strong>Glass:</strong> {formatLabel(updatedInspection.glass)}</p>
              </div>
              <div className="flex justify-between capitalize">
                <p><strong>Paint Quality:</strong> {formatLabel(updatedInspection.paint_quality)}</p>
                <p><strong>Interior Cleanliness:</strong> {formatLabel(updatedInspection.interior_cleanliness)}</p>
              </div>
              <div className="flex justify-between capitalize">
                <p><strong>Accident History:</strong> {updatedInspection.accident_history}</p>
                <p><strong>Modifications:</strong> {updatedInspection.modifications}</p>
              </div>
              <p><strong>Technician Notes:</strong> {updatedInspection.technician_notes}</p>
              <p>
                <strong>Accident Diagram:</strong>{' '}
                {updatedInspection.accident_diagram ? (
                  <img
                    src={updatedInspection.accident_diagram}
                    alt="Accident Diagram"
                    className="max-w-full h-auto mt-2 rounded cursor-pointer"
                    style={{ maxHeight: '300px' }}
                    onClick={() => handleImageClick(updatedInspection.accident_diagram)}
                  />
                ) : (
                  'N/A'
                )}
              </p>
              <p>
                <strong>Legal Technician Report:</strong>{' '}
                {updatedInspection.legal_report ? (
                  updatedInspection.legal_report.endsWith('.pdf') ||
                  updatedInspection.legal_report.endsWith('.doc') ||
                  updatedInspection.legal_report.endsWith('.docx') ? (
                    <a
                      href={updatedInspection.legal_report}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline flex items-center space-x-1"
                    >
                      <FileText className="h-4 w-4" />
                      <span>View Legal Report</span>
                    </a>
                  ) : (
                    <img
                      src={updatedInspection.legal_report}
                      alt="Legal Technician Report"
                      className="max-w-full h-auto mt-2 rounded cursor-pointer"
                      style={{ maxHeight: '300px' }}
                      onClick={() => handleImageClick(updatedInspection.legal_report)}
                    />
                  )
                ) : (
                  'N/A'
                )}
              </p>
            </div>
          ) : (
            <div>Inspection not found.</div>
          )}
          <div className="mt-6 flex justify-end space-x-4">
            {user?.role === 'admin' && (
              updatedInspection.is_checked ? (
                <span className="bg-green-600 text-white px-4 py-2 rounded text-center">
                  Approved
                </span>
              ) : (
                <button
                  className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                  onClick={handleApprove}
                >
                  Approve
                </button>
              )
            )}
            <button
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              onClick={onClose}
            >
              Close
            </button>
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
    </>
  );
};

export default InspectionView;