import React, { useState } from 'react';
import { Calendar, MapPin, User, Star, CheckCircle, Clock, AlertCircle, FileText, Camera, PenTool as Tool, Bike, Eye, Edit } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns';

interface Inspection {
  id: string;
  bikeId: string;
  bike: {
    make: string;
    model: string;
    year: number;
    vin: string;
    images: string[];
  };
  technicianId: string;
  technician: {
    id: string;
    firstName: string;
    lastName: string;
    rating: number;
    completedInspections: number;
    specialties: string[];
  };
  scheduledDate: Date;
  completedDate?: Date;
  location: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  vinVerification: boolean;
  exteriorCondition: string;
  interiorCondition: string;
  engineCondition: string;
  modifications: string[];
  diagrams: string[];
  overallRating: number;
  notes: string;
  cost: number;
  isPaid: boolean;
}

const Inspections: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('scheduled');
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [selectedInspection, setSelectedInspection] = useState<Inspection | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  // Mock inspections data
  const [inspections] = useState<Inspection[]>([
    {
      id: 'INS001',
      bikeId: '1',
      bike: {
        make: 'Toyota',
        model: 'Camry',
        year: 2020,
        vin: '1HGBH41JXMN109186',
        images: ['https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg?auto=compress&cs=tinysrgb&w=800'],
      },
      technicianId: 'tech1',
      technician: {
        id: 'tech1',
        firstName: 'Hassan',
        lastName: 'Amrani',
        rating: 4.8,
        completedInspections: 156,
        specialties: ['Engine', 'Transmission', 'Electrical'],
      },
      scheduledDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      location: 'Casablanca Service Center',
      status: 'scheduled',
      vinVerification: false,
      exteriorCondition: '',
      interiorCondition: '',
      engineCondition: '',
      modifications: [],
      diagrams: [],
      overallRating: 0,
      notes: '',
      cost: 500,
      isPaid: false,
    },
    {
      id: 'INS002',
      bikeId: '2',
      bike: {
        make: 'BMW',
        model: 'X3',
        year: 2019,
        vin: '5UXWX9C53K0A12345',
        images: ['https://images.pexels.com/photos/244206/pexels-photo-244206.jpeg?auto=compress&cs=tinysrgb&w=800'],
      },
      technicianId: 'tech2',
      technician: {
        id: 'tech2',
        firstName: 'Youssef',
        lastName: 'Benali',
        rating: 4.9,
        completedInspections: 203,
        specialties: ['German Bikes', 'Diagnostics', 'Body Work'],
      },
      scheduledDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      completedDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      location: 'Rabat Auto Center',
      status: 'completed',
      vinVerification: true,
      exteriorCondition: 'Good condition with minor scratches on the rear bumper',
      interiorCondition: 'Excellent condition, all functions working properly',
      engineCondition: 'Engine runs smoothly, no unusual noises or leaks detected',
      modifications: ['Aftermarket exhaust system', 'Upgraded air filter'],
      diagrams: ['engine_diagram.pdf', 'electrical_diagram.pdf'],
      overallRating: 4,
      notes: 'Well-maintained vehicle with recent service history. Recommended for purchase.',
      cost: 750,
      isPaid: true,
    },
  ]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'in_progress': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'scheduled': return <Calendar className="h-5 w-5" />;
      case 'in_progress': return <Clock className="h-5 w-5" />;
      case 'completed': return <CheckCircle className="h-5 w-5" />;
      case 'cancelled': return <AlertCircle className="h-5 w-5" />;
      default: return <Clock className="h-5 w-5" />;
    }
  };

  const filteredInspections = inspections.filter(inspection => {
    switch (activeTab) {
      case 'scheduled':
        return inspection.status === 'scheduled' || inspection.status === 'in_progress';
      case 'completed':
        return inspection.status === 'completed';
      case 'cancelled':
        return inspection.status === 'cancelled';
      default:
        return true;
    }
  });

  const handleScheduleInspection = (e: React.FormEvent) => {
    e.preventDefault();
    setShowScheduleModal(false);
    alert('Inspection scheduled successfully!');
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map(star => (
          <Star
            key={star}
            className={`h-4 w-4 ${star <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
          />
        ))}
        <span className="ml-1 text-sm text-gray-600">{rating.toFixed(1)}</span>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Inspections</h1>
              <p className="text-gray-600">Manage vehicle inspections and reports</p>
            </div>
            {user?.role === 'seller' && (
              <button
                onClick={() => setShowScheduleModal(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
              >
                <Calendar className="h-4 w-4" />
                <span>Schedule Inspection</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <Calendar className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Scheduled</p>
                <p className="text-2xl font-bold text-gray-900">
                  {inspections.filter(i => i.status === 'scheduled').length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-yellow-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">In Progress</p>
                <p className="text-2xl font-bold text-gray-900">
                  {inspections.filter(i => i.status === 'in_progress').length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-gray-900">
                  {inspections.filter(i => i.status === 'completed').length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <Star className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Avg Rating</p>
                <p className="text-2xl font-bold text-gray-900">
                  {inspections.filter(i => i.overallRating > 0).length > 0 
                    ? (inspections.filter(i => i.overallRating > 0).reduce((sum, i) => sum + i.overallRating, 0) / inspections.filter(i => i.overallRating > 0).length).toFixed(1)
                    : 'N/A'
                  }
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              <button
                onClick={() => setActiveTab('scheduled')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'scheduled'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Scheduled & In Progress
              </button>
              <button
                onClick={() => setActiveTab('completed')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'completed'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Completed
              </button>
              <button
                onClick={() => setActiveTab('cancelled')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'cancelled'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Cancelled
              </button>
            </nav>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredInspections.map((inspection) => (
                <div key={inspection.id} className="bg-white border rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="relative">
                    <img
                      src={inspection.bike.images[0]}
                      alt={`${inspection.bike.make} ${inspection.bike.model}`}
                      className="w-full h-48 object-cover"
                    />
                    <div className="absolute top-4 left-4">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(inspection.status)}`}>
                        {inspection.status.charAt(0).toUpperCase() + inspection.status.slice(1)}
                      </span>
                    </div>
                  </div>
                  
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {inspection.bike.year} {inspection.bike.make} {inspection.bike.model}
                      </h3>
                      <span className="text-sm text-gray-500">#{inspection.id}</span>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-3">
                      VIN: {inspection.bike.vin}
                    </p>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-sm text-gray-600">
                        <User className="h-4 w-4 mr-2" />
                        <span>{inspection.technician.firstName} {inspection.technician.lastName}</span>
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <MapPin className="h-4 w-4 mr-2" />
                        <span>{inspection.location}</span>
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <Calendar className="h-4 w-4 mr-2" />
                        <span>
                          {inspection.status === 'completed' && inspection.completedDate
                            ? `Completed ${formatDistanceToNow(inspection.completedDate, { addSuffix: true })}`
                            : `Scheduled for ${formatDistanceToNow(inspection.scheduledDate, { addSuffix: true })}`
                          }
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-2">
                        {renderStars(inspection.technician.rating)}
                        <span className="text-sm text-gray-600">
                          ({inspection.technician.completedInspections} inspections)
                        </span>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-gray-900">{inspection.cost} MAD</p>
                        <p className={`text-sm ${inspection.isPaid ? 'text-green-600' : 'text-red-600'}`}>
                          {inspection.isPaid ? 'Paid' : 'Unpaid'}
                        </p>
                      </div>
                    </div>

                    {inspection.status === 'completed' && (
                      <div className="mb-4">
                        <div className="flex items-center space-x-2 mb-2">
                          <span className="text-sm text-gray-600">Overall Rating:</span>
                          {renderStars(inspection.overallRating)}
                        </div>
                        <p className="text-sm text-gray-700 line-clamp-2">
                          {inspection.notes}
                        </p>
                      </div>
                    )}
                    
                    <div className="flex space-x-2">
                      <button
                        onClick={() => {
                          setSelectedInspection(inspection);
                          setShowDetailsModal(true);
                        }}
                        className="flex-1 flex items-center justify-center space-x-1 px-3 py-2 text-sm text-blue-600 border border-blue-600 rounded hover:bg-blue-50 transition-colors"
                      >
                        <Eye className="h-4 w-4" />
                        <span>View Details</span>
                      </button>
                      {inspection.status === 'scheduled' && user?.role === 'seller' && (
                        <button className="flex items-center justify-center px-3 py-2 text-sm text-gray-600 border border-gray-300 rounded hover:bg-gray-50 transition-colors">
                          <Edit className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredInspections.length === 0 && (
              <div className="text-center py-12">
                <Tool className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No inspections found</h3>
                <p className="text-gray-600">
                  {activeTab === 'scheduled' 
                    ? "You don't have any scheduled inspections" 
                    : `No ${activeTab} inspections found`
                  }
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Schedule Inspection Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Schedule Inspection</h3>
            <form onSubmit={handleScheduleInspection}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Bike
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select a bike to inspect</option>
                    <option value="1">2020 Toyota Camry - VIN: 1HGBH41JXMN109186</option>
                    <option value="2">2019 BMW X3 - VIN: 5UXWX9C53K0A12345</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Preferred Date
                  </label>
                  <input
                    type="date"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min={new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Preferred Time
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select time</option>
                    <option value="09:00">9:00 AM</option>
                    <option value="10:00">10:00 AM</option>
                    <option value="11:00">11:00 AM</option>
                    <option value="14:00">2:00 PM</option>
                    <option value="15:00">3:00 PM</option>
                    <option value="16:00">4:00 PM</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Location
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select location</option>
                    <option value="casablanca">Casablanca Service Center</option>
                    <option value="rabat">Rabat Auto Center</option>
                    <option value="fes">Fes Inspection Hub</option>
                    <option value="marrakech">Marrakech Auto Services</option>
                    <option value="tangier">Tangier Vehicle Center</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Technician Preference (Optional)
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Auto-assign best available</option>
                    <option value="tech1">Hassan Amrani (4.8★, 156 inspections)</option>
                    <option value="tech2">Youssef Benali (4.9★, 203 inspections)</option>
                    <option value="tech3">Ahmed Fassi (4.7★, 98 inspections)</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Special Instructions (Optional)
                  </label>
                  <textarea
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Any specific areas to focus on or special requirements..."
                  />
                </div>
                
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="flex items-start space-x-3">
                    <Bike className="h-5 w-5 text-blue-600 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-medium text-blue-800">Inspection Information</h4>
                      <p className="text-sm text-blue-700 mt-1">
                        • Inspection cost: 500-750 MAD (depends on bike type)<br/>
                        • Duration: 1-2 hours<br/>
                        • Payment due directly to technician<br/>
                        • Report available within 24 hours
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex space-x-4 mt-6">
                <button
                  type="button"
                  onClick={() => setShowScheduleModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Schedule Inspection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Inspection Details Modal */}
      {showDetailsModal && selectedInspection && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">
                  Inspection Details - {selectedInspection.id}
                </h3>
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <AlertCircle className="h-6 w-6" />
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Bike Information */}
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Vehicle Information</h4>
                  <div className="space-y-4">
                    <div className="flex items-start space-x-3">
                      <img
                        src={selectedInspection.bike.images[0]}
                        alt={`${selectedInspection.bike.make} ${selectedInspection.bike.model}`}
                        className="w-20 h-20 object-cover rounded-lg"
                      />
                      <div>
                        <p className="font-medium text-gray-900">
                          {selectedInspection.bike.year} {selectedInspection.bike.make} {selectedInspection.bike.model}
                        </p>
                        <p className="text-sm text-gray-600">VIN: {selectedInspection.bike.vin}</p>
                        <p className="text-sm text-gray-600">
                          Status: 
                          <span className={`ml-2 px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(selectedInspection.status)}`}>
                            {selectedInspection.status.charAt(0).toUpperCase() + selectedInspection.status.slice(1)}
                          </span>
                        </p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-medium text-gray-700">Technician</p>
                        <p className="text-sm text-gray-900">
                          {selectedInspection.technician.firstName} {selectedInspection.technician.lastName}
                        </p>
                        {renderStars(selectedInspection.technician.rating)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">Location</p>
                        <p className="text-sm text-gray-900">{selectedInspection.location}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">Scheduled Date</p>
                        <p className="text-sm text-gray-900">
                          {selectedInspection.scheduledDate.toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">Cost</p>
                        <p className="text-sm text-gray-900">{selectedInspection.cost} MAD</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Inspection Report */}
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Inspection Report</h4>
                  {selectedInspection.status === 'completed' ? (
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-1">Overall Rating</p>
                        <div className="flex items-center space-x-2">
                          {renderStars(selectedInspection.overallRating)}
                          <span className="text-sm text-gray-600">
                            ({selectedInspection.overallRating}/5)
                          </span>
                        </div>
                      </div>
                      
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-1">VIN Verification</p>
                        <p className={`text-sm ${selectedInspection.vinVerification ? 'text-green-600' : 'text-red-600'}`}>
                          {selectedInspection.vinVerification ? '✓ Verified' : '✗ Not Verified'}
                        </p>
                      </div>
                      
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-1">Exterior Condition</p>
                        <p className="text-sm text-gray-900">{selectedInspection.exteriorCondition}</p>
                      </div>
                      
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-1">Interior Condition</p>
                        <p className="text-sm text-gray-900">{selectedInspection.interiorCondition}</p>
                      </div>
                      
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-1">Engine Condition</p>
                        <p className="text-sm text-gray-900">{selectedInspection.engineCondition}</p>
                      </div>
                      
                      {selectedInspection.modifications.length > 0 && (
                        <div>
                          <p className="text-sm font-medium text-gray-700 mb-1">Modifications</p>
                          <ul className="text-sm text-gray-900 list-disc list-inside">
                            {selectedInspection.modifications.map((mod, index) => (
                              <li key={index}>{mod}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-1">Technician Notes</p>
                        <p className="text-sm text-gray-900">{selectedInspection.notes}</p>
                      </div>
                      
                      {selectedInspection.diagrams.length > 0 && (
                        <div>
                          <p className="text-sm font-medium text-gray-700 mb-2">Diagnostic Reports</p>
                          <div className="space-y-2">
                            {selectedInspection.diagrams.map((diagram, index) => (
                              <div key={index} className="flex items-center space-x-2">
                                <FileText className="h-4 w-4 text-gray-400" />
                                <span className="text-sm text-blue-600 hover:underline cursor-pointer">
                                  {diagram}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600">
                        Inspection report will be available after completion
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inspections;