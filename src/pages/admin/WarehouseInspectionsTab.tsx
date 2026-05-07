import React, { useMemo } from 'react';
import BikeCard from '@/components/ui/BikeCard';
import { Bike, User } from '@/type';

interface WarehouseInspectionsTabProps {
  bikes: Bike[];
  user: User | null;
}

const WarehouseInspectionsTab: React.FC<WarehouseInspectionsTabProps> = ({ bikes, user }) => {
  const warehouseInspections = useMemo(
    () => bikes.filter((bike) => bike.warehouse_inspection),
    [bikes]
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Bike Listings</h3>
      </div>
      {warehouseInspections.length === 0 ? (
        <div className="text-center text-gray-600">No bikes found</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {warehouseInspections.map((bike) => (
            <BikeCard key={bike.id} bike={bike} user={user} />
          ))}
        </div>
      )}
    </div>
  );
};

export default WarehouseInspectionsTab;