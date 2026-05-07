import React, { useState, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Bike, Download, CheckCircle, Eye } from 'lucide-react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { useAuth } from '@/contexts/AuthContext';
import { useApp } from '@/contexts/AppContext';
import { useAppDispatch } from '@/hooks/reduxHooks';
import { approveInspectionRequest } from '@/redux/slices/admin/inspectionSlice';
import InspectionView from './InspectionView';
import { Inspection } from '@/type';

// Define interfaces for type safety
interface InspectionCardProps {
  inspection: Inspection;
  setApproveChange: () => void;
}

// Utility function to format technician name
const formatTechnicianName = (technician?: Inspection['technician']): string => {
  if (!technician) return 'Unknown Technician';
  const { first_name = '', last_name = '' } = technician;
  return `${first_name} ${last_name}`.trim() || 'Unknown Technician';
};

// Utility function to format date
const formatDate = (date?: string): string =>
  date ? new Date(date).toLocaleDateString() : 'N/A';

const InspectionCard: React.FC<InspectionCardProps> = ({ inspection, setApproveChange }) => {
  const { user } = useAuth();
  const { refreshData } = useApp();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [updatedInspection, setUpdatedInspection] = useState<Inspection>(inspection);

  // Redirect non-admin users
  if (user?.role !== 'admin') {
    navigate('/');
    return null;
  }

  // Memoized handler for viewing inspection
  const handleView = useCallback(() => {
    setIsModalOpen(true);
  }, []);

  // Memoized handler for approving inspection
  const handleApprove = useCallback(async () => {
    setLoading(true);
    setFormError(null);
    setApproveChange(true);

    try {
      const result = await dispatch(approveInspectionRequest(inspection.id));
      await refreshData();
      setUpdatedInspection(result);
      setIsModalOpen(false);
    } catch (error) {
      setFormError((error as Error).message || 'Failed to approve inspection.');
    } finally {
      setLoading(false);
      setApproveChange(false);
    }
  }, [dispatch, inspection.id, refreshData]);

  // Memoized handler for updating card data
  const updateCard = useCallback((updatedInspection: Inspection) => {
    setUpdatedInspection(updatedInspection);
  }, []);

  // Memoized handler for downloading inspection as ZIP
  const handleDownloadZip = useCallback(async () => {
    setLoading(true);
    setFormError(null);

    try {
      const zip = new JSZip();

      // Generate inspection details text
      const inspectionDetails = `
        Inspection Report #${updatedInspection.inspection_number}
        Status: ${updatedInspection.status}
        Bike: ${updatedInspection.bike_make} ${updatedInspection.bike_model} (${updatedInspection.bike_year})
        VIN: ${updatedInspection.vin}
        Odometer: ${updatedInspection.odometer} ${updatedInspection.odometer_unit}
        Mileage: ${updatedInspection.mileage} km
        Technician: ${formatTechnicianName(updatedInspection.technician)}
        Date: ${formatDate(updatedInspection.created_at)}
        Location: ${updatedInspection.bike.location || 'N/A'}
        Engine: ${updatedInspection.engine}
        Transmission: ${updatedInspection.transmission}
        Suspension: ${updatedInspection.suspension}
        Brakes: ${updatedInspection.brakes}
        AC: ${updatedInspection.ac}
        Electronics: ${updatedInspection.electronics}
        Tyres: ${updatedInspection.tyres}
        Glass: ${updatedInspection.glass}
        Paint Quality: ${updatedInspection.paint_quality}
        Interior Cleanliness: ${updatedInspection.interior_cleanliness}
        Accident History: ${updatedInspection.accident_history || 'None'}
        Modifications: ${updatedInspection.modifications || 'None'}
        Technician Notes: ${updatedInspection.technician_notes || 'None'}
      `.trim();

      zip.file(`inspection_${updatedInspection.inspection_number}.txt`, inspectionDetails);

      // Add accident diagram if available
      if (updatedInspection.accident_diagram) {
        try {
          const response = await fetch(updatedInspection.accident_diagram);
          if (!response.ok) throw new Error('Failed to fetch accident diagram');
          const blob = await response.blob();
          const fileName = `accident_diagram_${updatedInspection.inspection_number}.${blob.type.split('/')[1]}`;
          zip.file(fileName, blob);
        } catch (error) {
          console.error('Failed to fetch accident diagram:', error);
        }
      }

      // Add legal report if available
      if (updatedInspection.legal_report) {
        try {
          const response = await fetch(updatedInspection.legal_report);
          if (!response.ok) throw new Error('Failed to fetch legal report');
          const blob = await response.blob();
          const fileExtension = updatedInspection.legal_report.split('.').pop()?.toLowerCase();
          const fileName = `legal_report_${updatedInspection.inspection_number}.${fileExtension}`;
          zip.file(fileName, blob);
        } catch (error) {
          console.error('Failed to fetch legal report:', error);
        }
      }

      // Generate and download ZIP
      const content = await zip.generateAsync({ type: 'blob' });
      saveAs(content, `inspection_report_${updatedInspection.inspection_number}.zip`);
    } catch (error) {
      setFormError((error as Error).message || 'Failed to generate ZIP file.');
    } finally {
      setLoading(false);
    }
  }, [updatedInspection]);

  // Status badge styling
  const getStatusStyles = (status: string) => {
    switch (status) {
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'Approved':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white border rounded-lg shadow overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative">
        <img
          src={updatedInspection.bike.images[0] || '/fallback-image.jpg'}
          alt={`${updatedInspection.bike.make} ${updatedInspection.bike.model}`}
          className="w-full h-48 object-cover"
        />
        <div className="absolute top-4 left-4">
          <span
            className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusStyles(updatedInspection.status)}`}
          >
            {updatedInspection.inspection_status}
          </span>
        </div>
      </div>
      <div className="p-2">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Inspection #{updatedInspection.inspection_number}
        </h3>
        <div className="flex items-center text-sm text-gray-600 mb-2">
          <Bike className="h-4 w-4 mr-1" />
          <Link
            to={`/bike/${updatedInspection.bike.id}`}
            className="text-blue-600 hover:underline"
          >
            {updatedInspection.bike.make} {updatedInspection.bike.model}
          </Link>
        </div>
        <div className="flex items-center text-sm text-gray-600 mb-2">
          <span>Technician: {formatTechnicianName(updatedInspection.technician)}</span>
        </div>
        <div className="flex items-center text-sm text-gray-600 mb-2">
          <span>Date: {formatDate(updatedInspection.created_at)}</span>
        </div>
        <div className="flex items-center text-sm text-gray-600 mb-2">
          <span>Location: {updatedInspection.bike.location || 'N/A'}</span>
        </div>
        {formError && <p className="mt-2 text-sm text-red-500">{formError}</p>}
        <div className="flex items-center justify-between mt-2">
          <div className="flex space-x-2">
            <button
              onClick={handleView}
              className="flex items-center space-x-1 px-3 py-1 text-sm text-white bg-blue-600 rounded hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              disabled={loading}
            >
              <Eye className="h-4 w-4" />
              <span>View</span>
            </button>
            {updatedInspection.is_checked ? (
              <span className="flex items-center space-x-1 px-3 py-1 text-sm text-white bg-green-600 rounded select-none">
                <CheckCircle className="h-4 w-4" />
                <span>Approved</span>
              </span>
            ) : (
              <button
                onClick={handleApprove}
                className="flex items-center space-x-1 px-3 py-1 text-sm text-white bg-green-600 rounded hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                disabled={loading}
              >
                <CheckCircle className="h-4 w-4" />
                <span>{loading ? 'Approving' : 'Approve'}</span>
              </button>
            )}
            <button
              onClick={handleDownloadZip}
              className="flex items-center space-x-1 px-3 py-1 text-sm text-white bg-purple-600 rounded hover:bg-purple-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              disabled={loading}
            >
              <Download className="h-4 w-4" />
              <span>{loading ? 'Downloading' : 'Download'}</span>
            </button>
          </div>
        </div>
      </div>
      {isModalOpen && (
        <InspectionView
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          updateCard={updateCard}
          inspection={updatedInspection}
          setApproveChange={setApproveChange}
        />
      )}
    </div>
  );
};

export default InspectionCard;