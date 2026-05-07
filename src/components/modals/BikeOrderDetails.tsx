import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Bike, Order } from '@/types';

interface BikeOrderDetailsProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order | null;
  bike: Bike | null;
  onMarkSold: () => void;
}

const BikeOrderDetails: React.FC<BikeOrderDetailsProps> = ({
  isOpen,
  onClose,
  order,
  bike,
  onMarkSold,
}) => {
  const [activeTab, setActiveTab] = useState<'buyer' | 'seller'>('buyer');

  if (!isOpen || !order) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col">
        {/* Scrollable Content */}
        <div className="overflow-y-auto flex-1 p-8">
          {/* Bike Name Header */}
          <div className="border-b pb-4 mb-6">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-bold text-gray-800 flex items-center">
                🚗 {bike.bundle_name || `${bike.make} ${bike.model}`}
              </h3>
              <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                <X className="h-6 w-6 text-gray-500" />
              </button>
            </div>
          </div>
          {/* Order ID and Status */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <p className="text-sm text-gray-500">Order ID</p>
              <p className="text-lg font-semibold text-gray-800">{order.number}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Order Status</p>
              <p
                className={`text-lg font-semibold ${
                  order.order_status === 'pending' ? 'text-yellow-600' :
                  order.order_status === 'sold' ? 'text-green-600' : 'text-gray-600'
                }`}
              >
                {order.order_status.charAt(0).toUpperCase() + order.order_status.slice(1)}
              </p>
            </div>
          </div>
          {/* Order Details */}
          <div className="space-y-4 mb-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Buyer</p>
                <p className="text-gray-800 font-medium">{order.buyer.first_name} {order.buyer.last_name}</p>
                <p className="text-sm text-gray-600">{order.buyer.email}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Seller</p>
                <p className="text-gray-800 font-medium">{order.seller.first_name} {order.seller.last_name}</p>
                <p className="text-sm text-gray-600">{order.seller.email}</p>
              </div>
            </div>
            <p className="text-sm text-gray-500">Created At</p>
            <p className="text-gray-800">{new Date(order.created_at).toLocaleString()}</p>
          </div>
          {/* Order Calculation Section */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h4 className="text-lg font-semibold text-gray-800 mb-4">Order Calculation</h4>
            {/* Tabs */}
            <div className="flex border-b mb-4">
              <button
                className={`flex-1 py-2 px-4 text-center font-medium ${
                  activeTab === 'buyer'
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-600 hover:text-blue-600'
                }`}
                onClick={() => setActiveTab('buyer')}
              >
                Buyer
              </button>
              <button
                className={`flex-1 py-2 px-4 text-center font-medium ${
                  activeTab === 'seller'
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-600 hover:text-blue-600'
                }`}
                onClick={() => setActiveTab('seller')}
              >
                Seller
              </button>
            </div>
            {/* Tab Content */}
            <div className="space-y-3">
              {activeTab === 'buyer' ? (
                <div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Bid Amount</span>
                    <span className="font-medium text-gray-800">
                      {order.bid_amount.toLocaleString()} MAD
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Buyer Paid (Wallet Blocked)</span>
                    <span className="font-medium text-gray-800">
                      - {order.buyer_paid.toLocaleString()} MAD
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">App Fee {bike.seller.seller_type === 'individual' ? '(4%)' : bike.seller.seller_type === 'wholesaler' ? '(3.5%)' : '(3%)'}</span>
                    <span className="font-medium text-gray-800">
                      + {order.buyer_app_fee.toLocaleString()} MAD
                    </span>
                  </div>
                  <div className="flex justify-between font-semibold border-t pt-2 mt-2">
                    <span className="text-gray-800">Total (Offline Payment)</span>
                    <span className="text-gray-800">
                      {(parseFloat(order.bid_amount) + parseFloat(order.buyer_app_fee) - parseFloat(order.buyer_paid)).toLocaleString()} MAD
                    </span>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Bid Amount</span>
                    <span className="font-medium text-gray-800">
                      {order.bid_amount.toLocaleString()} MAD
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">App Fee {bike.seller.seller_type === 'individual' ? '(4%)' : bike.seller.seller_type === 'wholesaler' ? '(3.5%)' : '(3%)'}</span>
                    <span className="font-medium text-gray-800">
                      - {order.seller_app_fee.toLocaleString()} MAD
                    </span>
                  </div>
                  <div className="flex justify-between font-semibold border-t pt-2 mt-2">
                    <span className="text-gray-800">Total Seller Receive</span>
                    <span className="text-gray-800">
                      {order.seller_receive.toLocaleString()} MAD
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        {/* Action Buttons */}
        <div className="p-8 border-t">
          <div className="flex space-x-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
            >
              Close
            </button>
            {order.order_status == 'pending' && (
              <button
                type="button"
                onClick={onMarkSold}
                disabled={order.order_status !== 'pending'}
                className={`flex-1 px-4 py-2 rounded-lg transition-colors ${
                  order.order_status !== 'pending'
                    ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                Mark as Sold
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BikeOrderDetails;