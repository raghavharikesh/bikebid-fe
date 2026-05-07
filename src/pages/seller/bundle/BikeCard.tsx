import React from 'react';
import { Shield, Bike as BikeIcon } from 'lucide-react';

interface Bike {
  id: string;
  make: string;
  model: string;
  price: number;
  images: string[];
  bike_status: string;
  odometer: number;
  odometer_unit: string;
  fuel_type?: string;
  transmission: string;
  approved?: boolean;
  accidented?: boolean;
  is_parked?: boolean;
  parked_slot?: string;
}

interface BikeCardProps {
  bike: Bike;
  checked: boolean;
  onToggle: (id: string) => void;
}

const BikeCard: React.FC<BikeCardProps> = ({ bike, checked, onToggle }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming':
        return 'bg-blue-100 text-blue-800';
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-gray-100 text-gray-800';
      case 'closing':
        return 'bg-purple-100 text-purple-800';
      case 'sold':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative">
        <img
          src={bike.images[0] || '/fallback-image.jpg'}
          alt={`${bike.make} ${bike.model}`}
          className="w-full h-48 object-cover"
        />
        <div className="absolute top-4 left-4">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={checked}
              onChange={() => onToggle(bike.id)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
          </label>
        </div>
        <div className="absolute top-4 right-4">
          <span
            className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(bike.bike_status)}`}
          >
            {bike.bike_status.charAt(0).toUpperCase() + bike.bike_status.slice(1)}
          </span>
        </div>
      </div>
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          <BikeIcon className="h-4 w-4 inline mr-2 text-gray-400" />
          {bike.make} {bike.model}
        </h3>
        <div className="flex items-center text-sm text-gray-600 mb-2">
          <span>{bike.odometer.toLocaleString()} {bike.odometer_unit}</span>
          <span className="mx-2">•</span>
          <span className="capitalize">{bike.transmission}</span>
        </div>
        <div className="flex items-center mb-2">
          {bike.approved && (
            <span className="relative group">
              <Shield className="w-5 h-5 text-success-600" />
              <span className="absolute bottom-full left-1/2 -translate-x-1/2 ml-6 mb-1
                               hidden group-hover:block rounded-md bg-gray-800 text-white
                               text-xs px-2 py-1 whitespace-nowrap shadow-lg">
                Inspected
              </span>
            </span>
          )}
          {bike.accidented && bike.parked_slot && (
            <span className="relative group mx-2">
              💥
              <span className="absolute bottom-full left-1/2 -translate-x-1/2 ml-4 mb-1 hidden group-hover:block rounded-md bg-gray-800 text-white text-xs px-2 py-1 whitespace-nowrap shadow-lg">
                Accidented
              </span>
            </span>
          )}
          {bike.is_parked && bike.parked_slot && (
            <span className="relative group mx-2">
              🅿️
              <span className="absolute bottom-full left-1/2 -translate-x-1/2 ml-4 mb-1 hidden group-hover:block rounded-md bg-gray-800 text-white text-xs px-2 py-1 whitespace-nowrap shadow-lg">
                Parked
              </span>
            </span>
          )}
        </div>
        <p className="text-sm text-gray-600">Starting Price: {bike.starting_price.toLocaleString()} MAD</p>
      </div>
    </div>
  );
};

export default BikeCard;