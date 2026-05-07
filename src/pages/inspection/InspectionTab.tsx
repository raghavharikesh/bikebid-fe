import React from 'react';
import InspectionCard from './InspectionCard';
import { Bike, Technician, Inspection } from '@/type';

interface InspectionTabProps {
  activeTab: string;
  inspectionsList: Inspection[];
  setApproveChange: () => void;
}

const InspectionTab: React.FC<InspectionTabProps> = ({ activeTab, inspectionsList, setApproveChange }) => {
  if (activeTab !== 'inspections') {
    return null;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Inspection Management</h3>
      </div>
      {!inspectionsList || inspectionsList.length === 0 ? (
        <div className="text-center text-gray-600">
          <p className="text-sm">No inspections found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {inspectionsList.map((inspection) => (
            <InspectionCard key={inspection.id} inspection={inspection} setApproveChange={setApproveChange} />
          ))}
        </div>
      )}
    </div>
  );
};

export default InspectionTab;