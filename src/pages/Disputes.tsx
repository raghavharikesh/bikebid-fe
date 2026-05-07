import React, { useState } from 'react';
import { 
  AlertCircle, 
  FileText, 
  Upload, 
  MessageSquare, 
  Clock, 
  CheckCircle,
  XCircle,
  Eye,
  Calendar,
  User
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns';

interface Dispute {
  id: string;
  bikeId: string;
  bike: {
    make: string;
    model: string;
    year: number;
    images: string[];
  };
  buyerId: string;
  sellerId: string;
  seller: {
    firstName: string;
    lastName: string;
  };
  buyer: {
    firstName: string;
    lastName: string;
  };
  reason: string;
  description: string;
  evidence: string[];
  status: 'open' | 'investigating' | 'resolved' | 'closed';
  resolution?: string;
  createdAt: Date;
  resolvedAt?: Date;
  adminId?: string;
  messages: {
    id: string;
    sender: 'buyer' | 'seller' | 'admin';
    message: string;
    timestamp: Date;
  }[];
}

const Disputes: React.FC = () => {
  const { user } = useAuth();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedDispute, setSelectedDispute] = useState<Dispute | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [newMessage, setNewMessage] = useState('');

  // Mock disputes data
  const [disputes] = useState<Dispute[]>([
    {
      id: 'D001',
      bikeId: '1',
      bike: {
        make: 'Toyota',
        model: 'Camry',
        year: 2020,
        images: ['https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg?auto=compress&cs=tinysrgb&w=800'],
      },
      buyerId: user?.role === 'buyer' ? user.id : '2',
      sellerId: user?.role === 'seller' ? user.id : '1',
      seller: {
        firstName: 'Ahmed',
        lastName: 'Hassan',
      },
      buyer: {
        firstName: 'Fatima',
        lastName: 'Alaoui',
      },
      reason: 'vehicle_condition',
      description: 'The bike has significant damage that was not disclosed in the listing. The engine makes strange noises and there are rust spots on the body that were not visible in the photos.',
      evidence: ['receipt.pdf', 'inspection_report.pdf'],
      status: 'investigating',
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      messages: [
        {
          id: '1',
          sender: 'buyer',
          message: 'I received the bike and it has significant issues not mentioned in the listing.',
          timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        },
        {
          id: '2',
          sender: 'seller',
          message: 'The bike was in good condition when sold. These issues may have occurred during transport.',
          timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        },
        {
          id: '3',
          sender: 'admin',
          message: 'We are reviewing the evidence provided by both parties. Please provide any additional documentation.',
          timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        },
      ],
    },
    {
      id: 'D002',
      bikeId: '2',
      bike: {
        make: 'BMW',
        model: 'X3',
        year: 2019,
        images: ['https://images.pexels.com/photos/244206/pexels-photo-244206.jpeg?auto=compress&cs=tinysrgb&w=800'],
      },
      buyerId: user?.role === 'buyer' ? user.id : '3',
      sellerId: user?.role === 'seller' ? user.id : '2',
      seller: {
        firstName: 'Omar',
        lastName: 'Benali',
      },
      buyer: {
        firstName: 'Youssef',
        lastName: 'Idrissi',
      },
      reason: 'payment_issue',
      description: 'Payment was processed but the seller claims they did not receive it.',
      evidence: ['payment_receipt.pdf'],
      status: 'resolved',
      resolution: 'Payment was successfully transferred to seller. Issue was due to bank processing delay.',
      createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      resolvedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      adminId: 'admin1',
      messages: [
        {
          id: '1',
          sender: 'buyer',
          message: 'I made the payment but the seller says they didn\'t receive it.',
          timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        },
        {
          id: '2',
          sender: 'admin',
          message: 'We have verified the payment. The delay was due to bank processing. The seller should receive the payment within 24 hours.',
          timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        },
      ],
    },
  ]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-blue-100 text-blue-800';
      case 'investigating': return 'bg-yellow-100 text-yellow-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'open': return <AlertCircle className="h-5 w-5" />;
      case 'investigating': return <Clock className="h-5 w-5" />;
      case 'resolved': return <CheckCircle className="h-5 w-5" />;
      case 'closed': return <XCircle className="h-5 w-5" />;
      default: return <AlertCircle className="h-5 w-5" />;
    }
  };

  const handleCreateDispute = (e: React.FormEvent) => {
    e.preventDefault();
    setShowCreateModal(false);
    alert('Dispute created successfully! Admin will review your case.');
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedDispute) return;

    setNewMessage('');
    alert('Message sent successfully!');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Disputes</h1>
              <p className="text-gray-600">Manage and resolve transaction disputes</p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-2"
            >
              <AlertCircle className="h-4 w-4" />
              <span>Create Dispute</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <AlertCircle className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Total Disputes</p>
                <p className="text-2xl font-bold text-gray-900">{disputes.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-yellow-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Investigating</p>
                <p className="text-2xl font-bold text-gray-900">
                  {disputes.filter(d => d.status === 'investigating').length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Resolved</p>
                <p className="text-2xl font-bold text-gray-900">
                  {disputes.filter(d => d.status === 'resolved').length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <XCircle className="h-8 w-8 text-gray-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Closed</p>
                <p className="text-2xl font-bold text-gray-900">
                  {disputes.filter(d => d.status === 'closed').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Disputes List */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">My Disputes</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {disputes.map((dispute) => (
              <div key={dispute.id} className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <img
                      src={dispute.bike.images[0]}
                      alt={`${dispute.bike.make} ${dispute.bike.model}`}
                      className="w-16 h-16 object-cover rounded-lg"
                    />
                    <div>
                      <div className="flex items-center space-x-2 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">
                          Dispute #{dispute.id}
                        </h3>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(dispute.status)}`}>
                          {dispute.status.charAt(0).toUpperCase() + dispute.status.slice(1)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-1">
                        {dispute.bike.year} {dispute.bike.make} {dispute.bike.model}
                      </p>
                      <p className="text-sm text-gray-600 mb-2">
                        {user?.role === 'buyer' 
                          ? `Seller: ${dispute.seller.firstName} ${dispute.seller.lastName}`
                          : `Buyer: ${dispute.buyer.firstName} ${dispute.buyer.lastName}`
                        }
                      </p>
                      <p className="text-sm text-gray-800 mb-2">
                        Reason: {dispute.reason.replace('_', ' ').charAt(0).toUpperCase() + dispute.reason.replace('_', ' ').slice(1)}
                      </p>
                      <p className="text-sm text-gray-700 line-clamp-2">
                        {dispute.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="text-right text-sm text-gray-500 mr-4">
                      <p className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        {formatDistanceToNow(dispute.createdAt, { addSuffix: true })}
                      </p>
                      {dispute.resolvedAt && (
                        <p className="mt-1">
                          Resolved {formatDistanceToNow(dispute.resolvedAt, { addSuffix: true })}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => {
                        setSelectedDispute(dispute);
                        setShowDetailsModal(true);
                      }}
                      className="flex items-center space-x-1 px-3 py-1 text-sm text-blue-600 border border-blue-600 rounded hover:bg-blue-50 transition-colors"
                    >
                      <Eye className="h-4 w-4" />
                      <span>View Details</span>
                    </button>
                  </div>
                </div>
                
                {dispute.resolution && (
                  <div className="mt-4 p-3 bg-green-50 rounded-lg">
                    <h4 className="text-sm font-medium text-green-800 mb-1">Resolution</h4>
                    <p className="text-sm text-green-700">{dispute.resolution}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {disputes.length === 0 && (
          <div className="text-center py-12">
            <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No disputes</h3>
            <p className="text-gray-600">You haven't created any disputes yet.</p>
          </div>
        )}
      </div>

      {/* Create Dispute Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Create New Dispute</h3>
            <form onSubmit={handleCreateDispute}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Bike/Transaction
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select a bike/transaction</option>
                    <option value="1">2020 Toyota Camry - Transaction #12345</option>
                    <option value="2">2019 BMW X3 - Transaction #12346</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Dispute Reason
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select a reason</option>
                    <option value="vehicle_condition">Vehicle condition not as described</option>
                    <option value="payment_issue">Payment issue</option>
                    <option value="seller_nonresponsive">Seller non-responsive</option>
                    <option value="delivery_issue">Delivery/pickup issue</option>
                    <option value="documentation">Documentation problem</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Provide a detailed description of the issue..."
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Evidence (Optional)
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                    <div className="text-center">
                      <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">
                        Upload photos, documents, or other evidence
                      </p>
                      <input
                        type="file"
                        multiple
                        accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
                        className="mt-2"
                      />
                    </div>
                  </div>
                </div>
                
                <div className="bg-yellow-50 p-4 rounded-lg">
                  <div className="flex items-start space-x-3">
                    <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-medium text-yellow-800">Important Notice</h4>
                      <p className="text-sm text-yellow-700 mt-1">
                        Disputes must be opened within 7 days of transaction completion. 
                        Please provide as much detail and evidence as possible for faster resolution.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex space-x-4 mt-6">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Create Dispute
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dispute Details Modal */}
      {showDetailsModal && selectedDispute && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">
                  Dispute #{selectedDispute.id}
                </h3>
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="h-6 w-6" />
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Dispute Information */}
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Dispute Information</h4>
                  <div className="space-y-4">
                    <div className="flex items-start space-x-3">
                      <img
                        src={selectedDispute.bike.images[0]}
                        alt={`${selectedDispute.bike.make} ${selectedDispute.bike.model}`}
                        className="w-20 h-20 object-cover rounded-lg"
                      />
                      <div>
                        <p className="font-medium text-gray-900">
                          {selectedDispute.bike.year} {selectedDispute.bike.make} {selectedDispute.bike.model}
                        </p>
                        <p className="text-sm text-gray-600">
                          Status: 
                          <span className={`ml-2 px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(selectedDispute.status)}`}>
                            {selectedDispute.status.charAt(0).toUpperCase() + selectedDispute.status.slice(1)}
                          </span>
                        </p>
                      </div>
                    </div>
                    
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-1">Reason</p>
                      <p className="text-sm text-gray-900">
                        {selectedDispute.reason.replace('_', ' ').charAt(0).toUpperCase() + selectedDispute.reason.replace('_', ' ').slice(1)}
                      </p>
                    </div>
                    
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-1">Description</p>
                      <p className="text-sm text-gray-900">{selectedDispute.description}</p>
                    </div>
                    
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-1">Created</p>
                      <p className="text-sm text-gray-900">
                        {formatDistanceToNow(selectedDispute.createdAt, { addSuffix: true })}
                      </p>
                    </div>
                    
                    {selectedDispute.evidence.length > 0 && (
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-2">Evidence</p>
                        <div className="space-y-2">
                          {selectedDispute.evidence.map((evidence, index) => (
                            <div key={index} className="flex items-center space-x-2">
                              <FileText className="h-4 w-4 text-gray-400" />
                              <span className="text-sm text-blue-600 hover:underline cursor-pointer">
                                {evidence}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {selectedDispute.resolution && (
                      <div className="p-3 bg-green-50 rounded-lg">
                        <p className="text-sm font-medium text-green-800 mb-1">Resolution</p>
                        <p className="text-sm text-green-700">{selectedDispute.resolution}</p>
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Messages */}
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Messages</h4>
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {selectedDispute.messages.map((message) => (
                      <div key={message.id} className="flex items-start space-x-3">
                        <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                          <User className="h-4 w-4 text-gray-600" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="text-sm font-medium text-gray-900 capitalize">
                              {message.sender}
                            </span>
                            <span className="text-xs text-gray-500">
                              {formatDistanceToNow(message.timestamp, { addSuffix: true })}
                            </span>
                          </div>
                          <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">
                            {message.message}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {selectedDispute.status !== 'closed' && selectedDispute.status !== 'resolved' && (
                    <form onSubmit={handleSendMessage} className="mt-4">
                      <div className="flex space-x-2">
                        <input
                          type="text"
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          placeholder="Type your message..."
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          <MessageSquare className="h-4 w-4" />
                        </button>
                      </div>
                    </form>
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

export default Disputes;