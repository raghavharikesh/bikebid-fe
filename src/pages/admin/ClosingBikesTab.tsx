import React, { useEffect, useMemo, useState } from 'react';
import BikeCard from '@/components/ui/BikeCard';
import { Bike, User } from '@/type';

interface ClosingBikesTabProps {
  bikes: Bike[];
  user: User | null;
  bikesLoading: boolean;
}

const ClosingBikesTab: React.FC<ClosingBikesTabProps> = ({ bikes, user, bikesLoading }) => {

  const filteredBikes = useMemo(() => {
    return bikes.filter((bike) => bike.bike_status.toLowerCase() === 'closing');
  }, [bikes]);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Bike Listings</h3>
      </div>
      {bikesLoading ? (
        <div className="text-center text-gray-600">Loading bikes...</div>
      ) : filteredBikes.length === 0 ? (
        <div className="text-center text-gray-600">No bikes found</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBikes.map((bike) => (
            <BikeCard key={bike.id} bike={bike} user={user} />
          ))}
        </div>
      )}
    </div>
  );
};

export default ClosingBikesTab;