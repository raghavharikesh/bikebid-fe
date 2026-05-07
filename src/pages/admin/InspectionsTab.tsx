import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useAppDispatch, useAppSelector } from '@/hooks/reduxHooks';
import { getInspectionListRequest } from '@/redux/slices/admin/inspectionSlice';
import InspectionTab from '../inspection/InspectionTab';
import { Inspection } from '@/type';

interface InspectionsTabProps {
  activeTab: string;
  showPendingInspections: (show: boolean) => void;
}

const InspectionsTab: React.FC<InspectionsTabProps> = ({ activeTab, showPendingInspections }) => {
  const dispatch = useAppDispatch();
  const { inspectionsList } = useAppSelector((state) => state.inspectionAdmin);
  const [isLoading, setIsLoading] = useState(false);
  const [approveChange, setApproveChange] = useState(false);
  const [inspectionStatus, setInspectionStatus] = useState<string>('all');
  const [error, setError] = useState<string | null>(null);
  const [reloadToggle, setReloadToggle] = useState(false);

  const fetchData = useCallback(async () => {
    if (inspectionsList) return;

    setIsLoading(true);
    setError(null);
    try {
      await dispatch(getInspectionListRequest());
    } catch (err) {
      setError('Failed to fetch inspections data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    fetchData();
  }, [fetchData, reloadToggle]);

  useEffect(() => {
    if (!approveChange) {
      setReloadToggle((prev) => !prev);
    }
  }, [approveChange]);

  useEffect(() => {
    setInspectionStatus(showPendingInspections ? 'pending' : 'all');
  }, [showPendingInspections]);

  const filteredUsers = useMemo(() => {
    if (inspectionsList ) {
      if (inspectionStatus === 'all') return inspectionsList;

      return inspectionsList.filter(
        (inspection) => !inspection.is_checked
      );
    }
    return [];
  }, [inspectionsList, inspectionStatus]);

  return (
    <div>
      {error && (
        <div className="mb-4 p-4 bg-red-100 text-red-700 rounded-lg" role="alert">
          {error}
        </div>
      )}
      {isLoading ? (
        <div className="text-center text-gray-600">Loading inspections...</div>
      ) : (
        <InspectionTab activeTab={activeTab} inspectionsList={inspectionsList} setApproveChange={setApproveChange} />
      )}
    </div>
  );
};

export default InspectionsTab;