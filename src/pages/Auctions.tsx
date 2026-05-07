import React, { useState, useEffect, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, Filter, Heart, Clock, Eye, MapPin, Verified, PlayCircle, StopCircle, Calendar, CheckCircle, DollarSign } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { useAuth } from '../contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import { useAppSelector, useAppDispatch } from '@/hooks/reduxHooks';
import BikeCard from '@/components/ui/BikeCard';

const Auctions: React.FC = () => {
  const { bikes } = useApp();
  const { user, isAuthenticated } = useAuth();
  const dispatch = useAppDispatch();
  const location = useLocation();

  const queryParams = new URLSearchParams(location.search);
  const initialSearchTerm = queryParams.get('search') || '';
  const initialMake = queryParams.get('make') || 'all';
  const initialMaxPrice = queryParams.get('maxPrice') || '';
  const initialYearMin = queryParams.get('yearMin') || '';

  const [searchTerm, setSearchTerm] = useState(initialSearchTerm);
  const [sortBy, setSortBy] = useState('Upcoming');
  const [filters, setFilters] = useState({
    status: 'all',
    make: initialMake,
    model: 'all',
    trim: 'all',
    minPrice: '',
    maxPrice: initialMaxPrice,
    location: 'all',
    condition: 'all',
    fuel_type: 'all',
    yearMin: '',
  });

  useEffect(() => {
    setFilters((prevFilters) => ({
      ...prevFilters,
      make: initialMake,
      maxPrice: initialMaxPrice,
      yearMin: initialYearMin,
      model: 'all',
      trim: 'all',
    }));
    setSearchTerm(initialSearchTerm);
    if (queryParams.toString()) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [location.search]);

  const statusCounts = useMemo(() => {
    const active = bikes.filter((bike) => bike.seller.user_status !== 'blocked').filter(bike => bike.bike_status === "active").length;
    const upcoming = bikes.filter((bike) => bike.seller.user_status !== 'blocked').filter(bike => bike.bike_status === "upcoming").length;

    return {
      all: active + upcoming,
      active,
      upcoming,
    };
  }, [bikes]);

  const uniqueMakes = [...new Set(bikes.map((bike) => bike.make))].filter(Boolean);
  const uniqueModels = useMemo(() => {
    if (filters.make === 'all') return [];
    return [...new Set(bikes.filter(bike => bike.make === filters.make).map(bike => bike.model))].filter(Boolean);
  }, [bikes, filters.make]);
  const uniqueTrims = useMemo(() => {
    if (filters.make === 'all' || filters.model === 'all') return [];
    return [...new Set(bikes.filter(bike => bike.make === filters.make && bike.model === filters.model).map(bike => bike.trim))].filter(Boolean);
  }, [bikes, filters.make, filters.model]);

  const filteredBikes = useMemo(() => {
    return [...bikes]
      .filter((bike) => {
        const matchesSearch = bike.is_bundle
          ? bike.bundle_name?.toLowerCase().includes(searchTerm.toLowerCase())
          : bike.make.toLowerCase().includes(searchTerm.toLowerCase()) ||
            bike.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
            bike.vin.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesSearch;
      })
      .filter((bike) => bike.seller.user_status !== 'blocked')
      .filter((bike) => bike.bike_status !== 'sold' && bike.bike_status !== 'closing' && bike.bike_status !== 'pending')
      .filter((bike) => filters.status === 'all' || bike.bike_status === filters.status)
      .filter((bike) => filters.make === 'all' || bike.make === filters.make)
      .filter((bike) => filters.model === 'all' || bike.model === filters.model)
      .filter((bike) => filters.trim === 'all' || bike.trim === filters.trim)
      .filter((bike) => filters.location === 'all' || bike.location === filters.location)
      .filter((bike) => bike.is_bundle || filters.condition === 'all' || bike.condition === filters.condition)
      .filter((bike) => bike.is_bundle || filters.fuel_type === 'all' || bike.fuel_type === filters.fuel_type)
      .filter((bike) => !filters.minPrice || (bike.is_bundle ? parseFloat(bike.bundle_price || '0') : bike.starting_price) >= parseFloat(filters.minPrice))
      .filter((bike) => !filters.maxPrice || (bike.is_bundle ? parseFloat(bike.bundle_price || '0') : bike.starting_price) <= parseFloat(filters.maxPrice))
      .filter((bike) => bike.is_bundle || !filters.yearMin || bike.year >= parseFloat(filters.yearMin))
      .sort((a, b) => {
        switch (sortBy) {
          case 'Price: Low to High':
            return (a.is_bundle ? parseFloat(a.bundle_price || '0') : a.starting_price) -
                   (b.is_bundle ? parseFloat(b.bundle_price || '0') : b.starting_price);
          case 'Price: High to Low':
            return (b.is_bundle ? parseFloat(b.bundle_price || '0') : b.starting_price) -
                   (a.is_bundle ? parseFloat(a.bundle_price || '0') : a.starting_price);
          case 'Most bids':
            return (b.bids_count || 0) - (a.bids_count || 0);
          case 'Newest first':
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
          case 'Time remaining':
            return (b.bike_status === 'active') - (a.bike_status === 'active') ||
                   new Date(a.end_time || '0').getTime() - new Date(b.end_time || '0').getTime();
          default:
            return 0;
        }
      });
  }, [bikes, searchTerm, filters, sortBy]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'upcoming':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-blue-100 text-blue-800';
    }
  };

  const getTimeunionTimeRemaining = (endTime: string | Date) => {
    const endDate = new Date(endTime);
    const now = new Date();
    const remaining = endDate.getTime() - now.getTime();
    if (remaining <= 0) return 'Ended';
    const days = Math.floor(remaining / (1000 * 60 * 60 * 24));
    const hours = Math.floor((remaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
    const pad = (n: number) => String(n).padStart(2, '0');
    if (days > 0) return `${days}d ${pad(hours)}h`;
    if (hours > 0) return `${pad(hours)}h ${pad(minutes)}m`;
    return `${pad(minutes)}m`;
  };

  const uniqueLocations = [...new Set(bikes.map((bike) => bike.location))].filter(Boolean);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2 md:gap-0">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Bike & Bundle Auctions</h1>
              <p className="text-gray-600">Find your perfect bike or bundle in our live auctions</p>
            </div>
            <div className="text-left md:text-right">
              <p className="text-sm text-gray-500">Total Listings</p>
              <p className="text-2xl font-bold text-blue-600">{filteredBikes?.length}</p>
            </div>
          </div>
          {!isAuthenticated && (
            <div className="mt-4 text-center">
              <p className="text-gray-600">
                Want to bid on a bike or bundle?{' '}
                <Link to="/login" className="text-blue-600 hover:underline">
                  Log in
                </Link>{' '}
                or{' '}
                <Link to="/register" className="text-blue-600 hover:underline">
                  Sign up
                </Link>{' '}
                to start bidding!
              </p>
            </div>
          )}
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6 sticky top-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Filters</h2>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Make, model, VIN, or bundle name..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Make</label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={filters.make}
                  onChange={(e) => setFilters({ ...filters, make: e.target.value, model: 'all', trim: 'all' })}
                >
                  <option value="all">All Makes</option>
                  {uniqueMakes.map((make, id) => (
                    <option key={`${make}-${id}`} value={make}>
                      {make}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Model</label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={filters.model}
                  onChange={(e) => setFilters({ ...filters, model: e.target.value, trim: 'all' })}
                  disabled={filters.make === 'all' || uniqueModels.length === 0}
                >
                  <option value="all">All Models</option>
                  {uniqueModels.map((model, id) => (
                    <option key={`${model}-${id}`} value={model}>
                      {model}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Trim</label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={filters.trim}
                  onChange={(e) => setFilters({ ...filters, trim: e.target.value })}
                  disabled={filters.make === 'all' || filters.model === 'all' || uniqueTrims.length === 0}
                >
                  <option value="all">All Trims</option>
                  {uniqueTrims.map((trim, id) => (
                    <option key={`${trim}-${id}`} value={trim}>
                      {trim}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Price Range (MAD)</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={filters.minPrice}
                    onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={filters.maxPrice}
                    onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                  />
                </div>
              </div>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={filters.location}
                  onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                >
                  <option value="all">All Locations</option>
                  {uniqueLocations.map((location, id) => (
                    <option key={`${location}-${id}`} value={location}>
                      {location}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Condition</label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={filters.condition}
                  onChange={(e) => setFilters({ ...filters, condition: e.target.value })}
                >
                  <option value="all">All Conditions</option>
                  <option value="excellent">Excellent</option>
                  <option value="good">Good</option>
                  <option value="fair">Fair</option>
                  <option value="poor">Poor</option>
                </select>
              </div>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Fuel Type</label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={filters.fuel_type}
                  onChange={(e) => setFilters({ ...filters, fuel_type: e.target.value })}
                >
                  <option value="all">All Fuel Types</option>
                  <option value="gasoline">Gasoline</option>
                  <option value="petrol">Petrol</option>
                  <option value="diesel">Diesel</option>
                  <option value="hybrid">Hybrid</option>
                  <option value="electric">Electric</option>
                </select>
              </div>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Year From</label>
                <input
                  type="number"
                  placeholder="e.g. 2018"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={filters.yearMin}
                  onChange={(e) => setFilters({ ...filters, yearMin: e.target.value })}
                />
              </div>
              <button
                onClick={() =>
                  setFilters({
                    status: 'all',
                    make: 'all',
                    model: 'all',
                    trim: 'all',
                    minPrice: '',
                    maxPrice: '',
                    location: 'all',
                    condition: 'all',
                    fuel_type: 'all',
                    yearMin: '',
                  })
                }
                className="w-full py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Clear Filters
              </button>
            </div>
          </div>
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow mb-8">
              <div className="border-b border-gray-200">
                <nav className="flex space-x-8 px-6">
                  <button
                    onClick={() => setFilters({ ...filters, status: 'all' })}
                    className={`py-4 px-1 border-b-2 font-medium text-sm ${
                      filters.status === 'all'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    All ({statusCounts.all})
                  </button>
                  <button
                    onClick={() => setFilters({ ...filters, status: 'upcoming' })}
                    className={`py-4 px-1 border-b-2 font-medium text-sm ${
                      filters.status === 'upcoming'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Upcoming ({statusCounts.upcoming})
                  </button>
                  <button
                    onClick={() => setFilters({ ...filters, status: 'active' })}
                    className={`py-4 px-1 border-b-2 font-medium text-sm ${
                      filters.status === 'active'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Active ({statusCounts.active})
                  </button>
                </nav>
              </div>
              <div className="p-6">
                <div className="flex items-center justify-end mb-6">
                  <span className="text-sm text-gray-600">Sort by:</span>
                  <select
                    className="border border-gray-300 rounded px-3 py-1 text-sm"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <option>Upcoming</option>
                    <option>Time remaining</option>
                    <option>Price: Low to High</option>
                    <option>Price: High to Low</option>
                    <option>Most bids</option>
                    <option>Newest first</option>
                  </select>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredBikes?.map((bike) => (
                    <BikeCard
                      key={bike.id}
                      bike={bike}
                      user={user}
                    />
                  ))}
                </div>
                {filteredBikes?.length === 0 && (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Filter className="h-8 w-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No listings found</h3>
                    <p className="text-gray-600">Try adjusting your filters or search terms to find bikes or bundles</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auctions;