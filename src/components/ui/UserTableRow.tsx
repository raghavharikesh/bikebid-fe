import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Lock, Unlock, Eye, XCircle } from 'lucide-react';
import { User } from '@/types';
import ViewUserModal from './ViewUserModal';
import { useAppSelector, useAppDispatch } from '@/hooks/reduxHooks';
import { depositWalletRequest, getUsersListRequest } from '@/redux/slices/admin/userSlice';
import PropTypes from 'prop-types';
import WalletModal from '@/components/modals/WalletModal';

interface UserTableRowProps {
  user: User;
  isLoading: boolean;
  walletAccess: boolean;
  handleStatusChange: (id: string, status: string) => void;
  handleSubscription: (id: string, months: string) => void;
  handleCancelSubscription: (id: string) => void;
  handleWalletRequest: (walletId: string, formData: FormData, action: 'credit' | 'debit') => Promise<void>;
}

const UserTableRow: React.FC<UserTableRowProps> = ({
  user,
  isLoading,
  walletAccess,
  handleStatusChange,
  handleSubscription,
  handleCancelSubscription,
  handleWalletRequest,
}) => {
  const dispatch = useAppDispatch();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedAction, setSelectedAction] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [months, setMonths] = useState(6);
  const [message, setMessage] = useState('');
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [amount, setAmount] = useState('');
  const [walletAction, setWalletAction] = useState<'credit' | 'debit'>('credit');

  const formatDate = (date: string | null | undefined): string =>
    date ? new Date(date).toLocaleDateString() : 'N/A';

  const onActionChange = async (value: string) => {
    setSelectedAction(value);
    if (value === 'trial') {
      setShowModal(true);
    }
    if (value === 'cancel') {
      try {
        await handleCancelSubscription(user.id);
      } catch (err: any) {
        console.error('Failed to cancel subscription:', err);
      }
    }
  };

  const submitTrial = async () => {
    setLoading(true);
    setMessage('');
    try {
      const data = await handleSubscription(user.id, months.toString());
      if (data) {
        setMessage(data.message);
      }
      setShowModal(false);
    } catch (err: any) {
      setMessage(err.message);
    } finally {
      setLoading(false);
      setSelectedAction('');
    }
  };

  const handleWalletSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(amount);
    if (!amt || amt <= 0) return console.error('Invalid amount');
    if (walletAction === 'credit' && amt < 10000) return console.error('Min credit is 10000');
    const formData = new FormData();
    formData.append('user_id', user.id);
    formData.append('amount', amount);
    setLoading(true);
    try {
      await handleWalletRequest(user.wallet.id, formData, walletAction);
      setShowWalletModal(false);
      setLoading(false);
      setAmount('');
    } catch (error) {
      console.error(`Failed to ${walletAction} wallet:`, error);
      setLoading(false);
    }
  };

  const getStatusStyles = (status: string) => {
    switch (status) {
      case 'verified':
        return 'bg-green-50 border-green-300 text-green-800 focus:ring-green-500 focus:border-green-500';
      case 'blocked':
        return 'bg-red-50 border-red-300 text-red-800 focus:ring-red-500 focus:border-red-500';
      case 'pending':
      default:
        return 'bg-yellow-50 border-yellow-300 text-yellow-800 focus:ring-yellow-500 focus:border-yellow-500';
    }
  };

  return (
    <>
      <tr className="hover:bg-gray-50 transition-colors">
        <td className="px-6 py-4 whitespace-nowrap">
          <div className="flex items-center">
            <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center overflow-hidden">
              {user.profile_photo_url ? (
                <img
                  src={user.profile_photo_url}
                  alt={`${user.first_name || 'User'}'s profile`}
                  className="h-10 w-10 rounded-full object-cover"
                  onError={(e) => (e.currentTarget.src = '/default-profile.png')}
                />
              ) : (
                <span className="text-sm font-medium text-gray-700">
                  {user.first_name?.[0]?.toUpperCase() || 'U'}
                </span>
              )}
            </div>
            <div className="ml-4">
              <div className="text-sm font-medium text-gray-900">
                {user.first_name} {user.last_name}
              </div>
              <div className="text-sm text-gray-500">{user.email}</div>
            </div>
          </div>
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <div className="flex items-center gap-2">
            {user.role === 'admin' ? (
              <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full capitalize">
                {user.super_admin ? 'super admin' : 'admin'}
              </span>
            ) : (
              <>
                {user.seller_type && (
                  <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full capitalize">
                    seller
                  </span>
                )}
                {(user.initial_role == 'buyer' || user.buyer_type) && (
                  <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full capitalize">
                    buyer
                  </span>
                )}
              </>
            )}
          </div>
        </td>
        {user.role != 'admin' && (
          <td className="px-6 py-4 whitespace-nowrap">
            <div className="flex items-center gap-2">
              {user.initial_role == 'seller' && (
                <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full capitalize">
                  {user.seller_type == 'individual' ? 'private' : user.seller_type}
                </span>
              )}
              {user.initial_role == 'buyer' && user.buyer_type && (
                <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full capitalize">
                  {user.buyer_type == 'individual' ? 'private' : user.buyer_type}
                </span>
              )}
            </div>
          </td>
        )}
        <td className="px-6 py-4 whitespace-nowrap">
          <span
            className={`px-2 py-1 text-xs font-medium rounded-full capitalize ${
              user.user_status === 'verified' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}
          >
            {user.user_status}
          </span>
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
          {formatDate(user.created_at)}
        </td>
        <td className="px-2 py-4 whitespace-nowrap text-sm font-medium flex gap-4">
          <select
            value={user.user_status}
            onChange={(e) => handleStatusChange(user.id, e.target.value)}
            disabled={isLoading}
            className={`inline-flex items-center px-3 py-1 rounded-lg text-sm font-medium border shadow-sm focus:outline-none ${getStatusStyles(
              user.user_status
            )} disabled:bg-gray-200 disabled:text-gray-500 disabled:cursor-not-allowed hover:bg-opacity-80 transition-colors`}
          >
            <option value="pending" className="bg-yellow-50 text-yellow-800">
              Pending
            </option>
            <option value="verified" className="bg-green-50 text-green-800">
              Verified
            </option>
            <option value="blocked" className="bg-red-50 text-red-800">
              Blocked
            </option>
          </select>
          {user.role === 'buyer' && walletAccess && (
            <select
              value=""
              onChange={(e) => {
                const value = e.target.value as 'credit' | 'debit';
                setWalletAction(value);
                setShowWalletModal(true);
              }}
              className="inline-flex items-center px-3 py-1 rounded-lg text-sm font-medium border shadow-sm
                         focus:outline-none hover:bg-opacity-80 transition-colors bg-white text-gray-700"
            >
              <option value="" disabled>
                Wallet
              </option>
              <option value="credit" className="bg-green-50 text-green-800">
                + Credit
              </option>
              <option value="debit" className="bg-red-50 text-red-800">
                - Debit
              </option>
            </select>
          )}
          {user.initial_role === 'seller' && user.seller_type === 'garage' && (
            <>
              <select
                value={
                  user.is_trial_active
                    ? 'trial'
                    : selectedAction
                }
                onChange={(e) => onActionChange(e.target.value)}
                className="inline-flex items-center px-3 py-1 rounded-lg text-sm font-medium border shadow-sm
                           focus:outline-none hover:bg-opacity-80 transition-colors bg-white text-gray-700"
              >
                <option value="" disabled>
                  Subscription
                </option>
                <option value="trial" className="bg-blue-50 text-blue-800">
                  Free Trial
                </option>
                <option value="cancel" className="bg-red-50 text-red-800">
                  Cancel
                </option>
              </select>
              {message && <p className="mt-2 text-sm">{message}</p>}
            </>
          )}
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
          <button
            onClick={() => setIsModalOpen(true)}
            className="text-blue-600 hover:text-blue-900 mr-4"
            aria-label={`View details for ${user.email}`}
          >
            <Eye className="h-4 w-4" />
          </button>
        </td>
      </tr>
      {showModal &&
        createPortal(
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
            <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm">
              <h3 className="text-lg font-semibold mb-4">Set Trial Duration</h3>
              <label className="block mb-3">
                Duration (6–12 months):
                <input
                  type="number"
                  min={6}
                  max={12}
                  value={months}
                  onChange={(e) => setMonths(Number(e.target.value))}
                  className="border p-2 ml-2 rounded w-20"
                />
              </label>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={submitTrial}
                  disabled={loading}
                  className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:bg-gray-400"
                >
                  {loading ? 'Saving...' : 'Confirm'}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
      {showWalletModal && (
        <WalletModal
          isOpen={showWalletModal}
          onClose={() => setShowWalletModal(false)}
          onSubmit={handleWalletSubmit}
          walletAction={walletAction}
          amount={amount}
          setAmount={setAmount}
          balance={user?.wallet?.balance}
        />
      )}
      {isModalOpen &&
        createPortal(
          <ViewUserModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            user={user}
          />,
          document.body
        )}
    </>
  );
};

export default UserTableRow;