import React, { useEffect, useMemo, useState } from 'react';
import BikeCard from '@/components/ui/BikeCard';
import { Bike, User } from '@/type';

interface BikesTabProps {
  bikes: Bike[];
  user: User | null;
  bikesLoading: boolean;
  showSoldBikes: boolean;
}

const BikesTab: React.FC<BikesTabProps> = ({ bikes, user, bikesLoading, showSoldBikes }) => {
  const [bikeStatus, setBikeStatus] = useState<string>('all');

  useEffect(() => {
    setBikeStatus(showSoldBikes ? 'sold' : 'all');
  }, [showSoldBikes]);

  const filteredBikes = useMemo(() => {
    if (bikeStatus === 'all') return bikes;
    return bikes.filter((bike) => bike.bike_status.toLowerCase() === bikeStatus.toLowerCase());
  }, [bikes, bikeStatus]);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Bike Listings</h3>
        <div className="flex space-x-2">
          <select
            className="border border-gray-300 rounded px-3 py-2 text-sm"
            aria-label="Filter bike listings by status"
            value={bikeStatus}
            onChange={(e) => setBikeStatus(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="upcoming">Upcoming</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="closing">Closing</option>
            <option value="sold">Sold</option>
          </select>
        </div>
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

export default BikesTab;