import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Plus, 
  Eye, 
  Edit, 
  Trash2, 
  Clock, 
  DollarSign, 
  Users, 
  TrendingUp,
  Search,
  Filter,
  Calendar,
  MapPin,
  Bike,
  AlertCircle,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { useAuth } from '@/contexts/AuthContext';
import { useAppSelector, useAppDispatch } from '@/hooks/reduxHooks';
import { getTechnicianlistingRequest } from '@/redux/slices/technicianSlice';
import { getInspectionDetailsRequest } from '@/redux/slices/inspectionSlice';
import { formatDistanceToNow } from 'date-fns';
import InspectionView from '../inspection/InspectionView';

// Utility function to validate dates
const isValidDate = (date: any): boolean => {
  return date != null && !isNaN(new Date(date).getTime());
};

const TechnicianDashboard: React.FC = () => {
  const { bikes } = useApp();
  const { user } = useAuth();
  const dispatch = useAppDispatch();
  const [activeTab, setActiveTab] = useState('pending');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedCar, setSelectedCar] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { technicianBikeListing } = useAppSelector((state: RootState) => state.technician);
  const { inspectionDetail } = useAppSelector((state: RootState) => state.inspection);

  useEffect(() => {
    dispatch(getTechnicianlistingRequest());
  }, [dispatch]);

  // Filter bikes for current technician
  const myBikes = Array.isArray(technicianBikeListing) ? technicianBikeListing.filter(bike => bike.technician?.id === user?.id) : [];

  const filteredBikes = myBikes.filter(bike => {
    const matchesSearch = 
      bike.make.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bike.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bike.vin.toLowerCase().includes(searchTerm.toLowerCase());
    
    const hasInspection = bike.inspection;
    const matchesTab = activeTab === 'pending' ? !hasInspection : hasInspection;
    
    return matchesSearch && matchesTab;
  });

  const handleView = async (id) => {
    if (user?.role === 'technician') {
      await dispatch(getInspectionDetailsRequest(id));
      setIsModalOpen(true);
    }
  };

  const sortedBikes = [...filteredBikes].sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return isValidDate(b.created_at) && isValidDate(a.created_at)
          ? new Date(b.created_at!).getTime() - new Date(a.created_at!).getTime()
          : 0;
      case 'oldest':
        return isValidDate(a.created_at) && isValidDate(b.created_at)
          ? new Date(a.created_at!).getTime() - new Date(b.created_at!).getTime()
          : 0;
      // case 'price_high':
      //   return parseFloat(b.current_bid) - parseFloat(a.current_bid);
      // case 'price_low':
      //   return parseFloat(a.current_bid) - parseFloat(b.current_bid);
      // case 'most_bids':
      //   return b.bidCount - a.bidCount;
      default:
        return 0;
    }
  });

  const getTimeRemaining = (endTime: string | null) => {
    if (!endTime || !isValidDate(endTime)) {
      return 'Ended';
    }
    
    const now = new Date();
    const end = new Date(endTime);
    const remaining = end.getTime() - now.getTime();
    
    if (remaining <= 0) return 'Ended';
    
    const days = Math.floor(remaining / (1000 * 60 * 60 * 24));
    const hours = Math.floor((remaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
    
    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const stats = {
    done: myBikes.filter(bike => bike.inspection).length,
    pending: myBikes.filter(bike => !bike.inspection).length,
  };

  // Fallback image URL
  const fallbackImage = 'https://via.placeholder.com/400x300?text=No+Image+Available';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Technician Dashboard</h1>
              <p className="text-gray-600">Welcome back, {user?.first_name} {user?.last_name}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by make, model, or VIN..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-64"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              <div className="flex items-center space-x-2">
                <Filter className="h-4 w-4 text-gray-400" />
                <select
                  className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  {/*<option value="price_high">Highest Price</option>
                  <option value="price_low">Lowest Price</option>
                  <option value="most_bids">Most Bids</option>*/}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {[
                { key: 'pending', label: 'Pending Inspection', count: stats.pending },
                { key: 'done', label: 'Inspection Done', count: stats.done },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.key
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {sortedBikes.length === 0 ? (
              <div className="text-center py-12">
                <Bike className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No listings found</h3>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {sortedBikes.map((bike) => (
                  <div key={bike.id} className="bg-white border rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="relative">
                      <img
                        src={bike?.images[0] || fallbackImage}
                        alt={`${bike.make} ${bike.model}`}
                        className="w-full h-48 object-cover"
                      />
                    </div>
                    
                    <div className="p-6">
                      <div className="flex items-center text-sm text-gray-600 mb-2">
                        <Bike className="h-4 w-4 mr-2" />
                        <Link
                          to={`/bike/${bike.id}`}
                          className="text-blue-600 hover:underline"
                        >
                          {bike.make} {bike.model}
                        </Link>
                      </div>
                      <div className="flex items-center text-sm text-gray-600 mb-2">
                        <MapPin className="h-4 w-4 mr-1" />
                        {bike.location}
                      </div>
                      
                      <div className="flex items-center text-sm text-gray-600 mb-4">
                        <span>{bike.odometer} {bike.odometer_unit}</span>
                        <span className="mx-2">•</span>
                        <span className="capitalize">{bike.fuel_type}</span>
                        <span className="mx-2">•</span>
                        <span className="capitalize">{bike.transmission}</span>
                      </div>
                      
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <p className="text-sm text-gray-600">
                            {bike.bike_status === 'active' ? 'Current Bid' : 'Final Price'}
                          </p>
                          <p className="text-xl font-bold text-gray-900">
                            {parseFloat(bike.current_bid || '0').toLocaleString()} MAD
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-600">
                            {bike.bike_status === 'active' ? 'Time Left' : 'Listed'}
                          </p>
                          <p className="text-sm font-medium text-blue-600">
                            {bike.bike_status === 'active' 
                              ? getTimeRemaining(bike.end_time)
                              : isValidDate(bike.created_at)
                                ? formatDistanceToNow(new Date(bike.created_at!), { addSuffix: true })
                                : 'Unknown'
                            }
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between mb-4">
                        <span className="text-sm text-gray-600">
                          {bike.bidCount} bids
                        </span>
                        <span className="text-sm text-gray-600">
                          VIN: {bike.vin}
                        </span>
                      </div>

                      <div className="flex space-x-2">
                        {bike.inspection && (
                          <button
                            className="flex-1 flex items-center justify-center space-x-1 px-3 py-2 text-sm text-blue-600 border border-blue-600 rounded hover:bg-blue-50 transition-colors"
                            onClick={() => handleView(bike.inspection.id)}
                            disabled={user?.role !== 'technician'}
                          >
                            <Eye className="h-4 w-4" />
                            <span>View Report</span>
                          </button>
                        )}
                        {bike.inspection ? (
                          bike.inspection.is_checked ? (
                            <div
                              className="flex-1 flex items-center justify-center space-x-1 px-3 py-2 text-sm text-green-600 border border-green-600 rounded cursor-not-allowed opacity-50 relative group"
                              title="Inspection already completed"
                            >
                              <span>edit Inspection</span>
                              <div className="absolute hidden group-hover:block bg-gray-800 text-white text-xs rounded py-1 px-4 -top-8 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
                                Inspection already completed
                              </div>
                            </div>
                          ) : (
                            <Link
                              to={`/edit-inspection/${bike.inspection.id}`}
                              className="flex-1 flex items-center justify-center space-x-1 px-3 py-2 text-sm text-green-600 border border-green-600 rounded hover:bg-green-50 transition-colors"
                            >
                              <span>edit Inspection</span>
                            </Link>
                          )
                        ) : (
                          <Link
                            to={`/create-inspection/${bike.id}`}
                            className="flex-1 flex items-center justify-center space-x-1 px-3 py-2 text-sm text-green-600 border border-green-600 rounded hover:bg-green-50 transition-colors"
                          >
                            <Plus className="h-4 w-4" />
                            <span>Create Inspection</span>
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      {isModalOpen && (
        <InspectionView
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          inspection={inspectionDetail}
        />
      )}
    </div>
  );
};

export default TechnicianDashboard;