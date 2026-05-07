import React, { useState, useEffect } from 'react';
import { Search, TrendingUp, Shield, Clock, Users, CheckCircle, Gavel, FileText, ArrowRight, Play, Star, Award, Eye } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '@/contexts/AppContext';
import BikeCard from '@/components/ui/BikeCard';
import { Button } from '@/components/ui/Button';
import { Vehicle, SearchFilters } from '../types';
import { useAuth } from '@/contexts/AuthContext';

const carMakes = [
  'Acura', 'Alfa Romeo', 'Aston Martin', 'Audi', 'Bentley', 'BMW', 'Bugatti', 'Buick',
  'Cadillac', 'Chevrolet', 'Chrysler', 'Citroën', 'Dodge', 'Ferrari', 'Fiat', 'Ford',
  'Genesis', 'GMC', 'Honda', 'Hyundai', 'Infiniti', 'Jaguar', 'Jeep', 'Kia',
  'Lamborghini', 'Land Rover', 'Lexus', 'Lincoln', 'Lotus', 'Mahindra', 'Maserati',
  'Mazda', 'McLaren', 'Mercedes', 'Mini', 'Mitsubishi', 'Nissan', 'Peugeot', 'Porsche',
  'Ram', 'Renault', 'Rolls-Royce', 'Saab', 'Subaru', 'Suzuki', 'Tesla', 'Toyota',
  'Volkswagen', 'Volvo',
].sort();

const LandingPage: React.FC = () => {
  const { bikes } = useApp();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFilters, setSearchFilters] = useState<SearchFilters>({});
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleSearch = () => {
    const queryParams = new URLSearchParams();
    if (searchQuery) queryParams.set('search', searchQuery);
    if (searchFilters.make) queryParams.set('make', searchFilters.make);
    if (searchFilters.priceMax) queryParams.set('maxPrice', searchFilters.priceMax.toString());
    if (searchFilters.yearMin) queryParams.set('yearMin', searchFilters.yearMin.toString());
    navigate(`/auctions?${queryParams.toString()}`);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black opacity-50"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-primary-900/20 to-accent-900/20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-24 lg:py-32">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <h1 className="text-4xl md:text-6xl font-bold leading-tight">
                  Morocco's Premier
                  <span className="block text-accent-400">Bike Auction Platform</span>
                </h1>
                <p className="text-xl text-gray-300 leading-relaxed">
                  Buy and sell vehicles with confidence through our secure, transparent auction system. Every bike is professionally inspected and verified.
                </p>
              </div>
             
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/auctions">
                  <Button size="lg" className="w-full sm:w-auto">
                    Start Bidding Today
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
                <Link to="/how-it-works">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto border-white text-white hover:bg-white hover:text-gray-900">
                    How It Works
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
              </div>
              {/* Stats */}
              <div className="grid grid-cols-3 gap-8 pt-8 border-t border-gray-700">
                <div className="text-center">
                  <div className="text-3xl font-bold text-accent-400">1,500+</div>
                  <div className="text-sm text-gray-300">Bikes Sold</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-accent-400">5,000+</div>
                  <div className="text-sm text-gray-300">Active Users</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-accent-400">24/7</div>
                  <div className="text-sm text-gray-300">Live Auctions</div>
                </div>
              </div>
            </div>
            <div className="relative">
              <img
                src="https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg?auto=compress&cs=tinysrgb&w=800"
                alt="Featured Vehicle"
                className="rounded-lg shadow-2xl"
              />
              <div className="absolute -bottom-6 -left-6 bg-white text-gray-900 p-4 rounded-lg shadow-lg">
                <div className="flex items-center space-x-2">
                  <Shield className="w-5 h-5 text-success-600" />
                  <span className="font-semibold">BikeBid Certified</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Checked By BikeBid Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Checked By <span className="text-primary-600">BikeBid</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Every vehicle on our platform undergoes rigorous inspection and verification to ensure quality and transparency
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-8">
            <div className="bg-white p-4 lg:p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mb-6">
                <Shield className="w-8 h-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Professional Inspection</h3>
              <p className="text-gray-600 mb-6">
                Our certified mechanics perform comprehensive 150-point inspections on every vehicle, checking engine, transmission, brakes, and more.
              </p>
              <ul className="space-y-2">
                <li className="flex items-center text-sm text-gray-600">
                  <CheckCircle className="w-4 h-4 text-success-500 mr-2" />
                  Engine & Transmission Check
                </li>
                <li className="flex items-center text-sm text-gray-600">
                  <CheckCircle className="w-4 h-4 text-success-500 mr-2" />
                  Brake & Safety Systems
                </li>
                <li className="flex items-center text-sm text-gray-600">
                  <CheckCircle className="w-4 h-4 text-success-500 mr-2" />
                  Interior & Exterior Condition
                </li>
              </ul>
            </div>
            <div className="bg-white p-4 lg:p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 bg-success-100 rounded-full flex items-center justify-center mb-6">
                <FileText className="w-8 h-8 text-success-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Detailed Reports</h3>
              <p className="text-gray-600 mb-6">
                Receive comprehensive inspection reports with photos, condition ratings, and maintenance history for complete transparency.
              </p>
              <ul className="space-y-2">
                <li className="flex items-center text-sm text-gray-600">
                  <CheckCircle className="w-4 h-4 text-success-500 mr-2" />
                  High-Resolution Photos
                </li>
                <li className="flex items-center text-sm text-gray-600">
                  <CheckCircle className="w-4 h-4 text-success-500 mr-2" />
                  Condition Ratings
                </li>
                <li className="flex items-center text-sm text-gray-600">
                  <CheckCircle className="w-4 h-4 text-success-500 mr-2" />
                  Service History
                </li>
              </ul>
            </div>
            <div className="bg-white p-4 lg:p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 bg-accent-100 rounded-full flex items-center justify-center mb-6">
                <Award className="w-8 h-8 text-accent-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Quality Guarantee</h3>
              <p className="text-gray-600 mb-6">
                We stand behind our inspections with a quality guarantee. If there's a discrepancy, we'll make it right.
              </p>
              <ul className="space-y-2">
                <li className="flex items-center text-sm text-gray-600">
                  <CheckCircle className="w-4 h-4 text-success-500 mr-2" />
                  7-Day Return Policy
                </li>
                <li className="flex items-center text-sm text-gray-600">
                  <CheckCircle className="w-4 h-4 text-success-500 mr-2" />
                  Verified Seller Network
                </li>
                <li className="flex items-center text-sm text-gray-600">
                  <CheckCircle className="w-4 h-4 text-success-500 mr-2" />
                  Secure Transactions
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
      {/* How Auctions Work Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              How Our <span className="text-accent-600">Auctions</span> Work
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Simple, transparent, and secure. Join thousands of buyers and sellers in Morocco's most trusted bike auction platform.
            </p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold text-lg">
                  1
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Browse & Research</h3>
                  <p className="text-gray-600">
                    Explore our extensive inventory of inspected vehicles. View detailed photos, inspection reports, and vehicle history.
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold text-lg">
                  2
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Register & Verify</h3>
                  <p className="text-gray-600">
                    Create your account and complete our quick verification process. Set up your payment method for seamless bidding.
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold text-lg">
                  3
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Place Your Bids</h3>
                  <p className="text-gray-600">
                    Bid with confidence on your chosen vehicles. Our real-time system keeps you updated on auction status and competing bids.
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-success-600 text-white rounded-full flex items-center justify-center font-bold text-lg">
                  4
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Win & Complete</h3>
                  <p className="text-gray-600">
                    Win your auction and complete the secure payment process. Arrange pickup or delivery of your new vehicle.
                  </p>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="bg-gradient-to-br from-primary-50 to-accent-50 p-8 rounded-2xl">
                <img
                  src="https://images.pexels.com/photos/1149137/pexels-photo-1149137.jpeg?auto=compress&cs=tinysrgb&w=600"
                  alt="Auction Process"
                  className="rounded-lg shadow-lg"
                />
                <div className="absolute -top-4 -right-4 bg-accent-500 text-white p-4 rounded-full">
                  <Gavel className="w-8 h-8" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Featured Auctions */}
      <section className="py-8 md:py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-start md:items-center flex-col md:flex-row gap-4 md:gap-0 md:mb-12">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Featured Auctions</h2>
              <p className="text-gray-600">Ending soon - don't miss out on these premium vehicles</p>
            </div>
            <Link to="/auctions">
              <Button variant="outline">
                View All Auctions
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bikes.slice(0, 3).map(bike => (
              <BikeCard
                key={bike.id}
                bike={bike}
              />
            ))}
          </div>
        </div>
      </section>
      {/* Search Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Find Your Perfect Bike</h2>
            <p className="text-xl text-gray-600">
              Search through thousands of inspected vehicles ready for auction
            </p>
          </div>
          <div className="bg-gray-50 p-4 md:px-8 md:py-8 rounded-2xl shadow-lg">
            {/* Search Bar */}
            <div className="mb-6">
              <div className="flex">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search by make, model, or keyword..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 text-gray-900 rounded-l-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
                <Button
                  className="rounded-l-none py-3 px-6"
                  onClick={handleSearch}
                >
                  Search
                </Button>
              </div>
            </div>
            {/* Quick Filters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Make</label>
                <select
                  value={searchFilters.make || ''}
                  onChange={(e) => setSearchFilters({...searchFilters, make: e.target.value || undefined})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">All Makes</option>
                  {carMakes.map(make => (
                    <option key={make} value={make}>{make}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Max Price (MAD)</label>
                <input
                  type="number"
                  placeholder="e.g. 200,000"
                  value={searchFilters.priceMax || ''}
                  onChange={(e) => setSearchFilters({...searchFilters, priceMax: e.target.value ? Number(e.target.value) : undefined})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Year From</label>
                <input
                  type="number"
                  placeholder="e.g. 2018"
                  value={searchFilters.yearMin || ''}
                  onChange={(e) => setSearchFilters({...searchFilters, yearMin: e.target.value ? Number(e.target.value) : undefined})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>
            {/* Sign up prompt for non-users */}
            {!user && (
              <div className="bg-primary-50 border border-primary-200 rounded-lg p-4 md:p-6 text-center">
                <div className="flex items-center justify-center mb-4">
                  <Users className="w-8 h-8 text-primary-600" />
                </div>
                <h3 className="text-lg font-semibold text-primary-900 mb-2">
                  Ready to Start Bidding?
                </h3>
                <p className="text-primary-700 mb-4">
                  Sign up now to access live auctions and place bids on your favorite vehicles
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Link to="/register">
                    <Button size="lg" className="w-full sm:w-auto">
                      Create Account
                    </Button>
                  </Link>
                  <Link to="/login">
                    <Button variant="outline" size="lg" className="w-full sm:w-auto">
                      Sign In
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
      {/* Trust & Security Section */}
      <section className="py-20 bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Why Choose BikeBid Morocco?</h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              Join thousands of satisfied customers who trust us with their automotive needs
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Secure Transactions</h3>
              <p className="text-gray-300 text-sm">
                Bank-level security with encrypted payments and fraud protection
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-success-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Verified Sellers</h3>
              <p className="text-gray-300 text-sm">
                All sellers are verified and vehicles are professionally inspected
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-accent-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-semibold mb-2">24/7 Support</h3>
              <p className="text-gray-300 text-sm">
                Round-the-clock customer support for all your auction needs
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-warning-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Best Prices</h3>
              <p className="text-gray-300 text-sm">
                Competitive auction format ensures fair market value for all
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;