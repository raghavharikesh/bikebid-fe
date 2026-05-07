import React, { useEffect, useState, useMemo } from 'react';
import { 
  Wallet as WalletIcon, 
  Plus, 
  Minus, 
  Clock, 
  CheckCircle, 
  XCircle,
  Upload,
  Download,
  Eye,
  Lock,
  AlertCircle,
  CreditCard,
  History
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { useAuth } from '../contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import { useAppSelector, useAppDispatch } from '@/hooks/reduxHooks';
import { getWalletRequest } from '@/redux/slices/userSlice';
import WalletInstructions from '@/components/modals/WalletInstructions';
import Spinner from '@/components/common/Spinner';

const transactionTypeLabels: Record<string, string> = {
  locked: "Blocked",
  unlocked: "Unblocked",
  credit: "credit",
  debit: "debit",
  penalty: "penalty",
  offline: "offline",
};

const Wallet: React.FC = () => {
  const { user } = useAuth();
  const dispatch = useAppDispatch();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const { wallet } = useAppSelector((state: RootState) => state.user);
  const [filterType, setFilterType] = useState<"all" | "credit" | "debit">("all");
  const total = (parseFloat(wallet?.balance) || 0) + (parseFloat(wallet?.locked_amount) || 0);
  const formattedTotal = total.toFixed(2);

  const displayedTransactions = useMemo(() => {
    const txs = [...(wallet?.transactions ?? [])];

    const filtered = txs.filter(
      (t) => t.ts_status != "pending" && t.ts_status != "rejected"
    );

    const sorted = filtered.sort(
      (a, b) =>
        new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    );
    if (activeTab === "transactions") {
      return sorted.filter(
        (t) => filterType === "all" || t.transaction_type === filterType
      );
    }
    return sorted.slice(0, 5);
  }, [wallet?.transactions, activeTab, filterType]);


  useEffect(() => {
    dispatch(getWalletRequest()).finally(()=>setLoading(false));
  }, [dispatch]);

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'deposit': return <Plus className="h-4 w-4 text-green-600" />;
      case 'withdraw': return <Minus className="h-4 w-4 text-red-600" />;
      case 'bid_lock': return <Lock className="h-4 w-4 text-orange-600" />;
      case 'bid_unlock': return <CheckCircle className="h-4 w-4 text-blue-600" />;
      case 'payment': return <CreditCard className="h-4 w-4 text-purple-600" />;
      case 'refund': return <Download className="h-4 w-4 text-green-600" />;
      default: return <History className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatBalance = (value: number | string | null | undefined): string => {
    if (value == null || value === "") return "0";

    const num = Number(value);

    return num.toLocaleString("en-US", {
      minimumFractionDigits: num % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    });
  };

  if (loading) {
    return <Spinner />;
  }

  if (!wallet) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <WalletIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Wallet not found</h2>
          <p className="text-gray-600">Please contact support.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Wallet</h1>
              <p className="text-gray-600">Manage your funds and transactions</p>
            </div>
            <div className="text-right">
              <button
                onClick={() => setOpen(true)}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                Add Funds
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Balance Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <WalletIcon className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Available Balance</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatBalance(wallet?.balance)} MAD
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <Lock className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Blocked deposit</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatBalance(wallet?.locked_amount)} MAD
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Important Notice */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-8">
          <div className="flex items-start space-x-3">
            <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-yellow-800">Important Notice</h3>
              <p className="text-sm text-yellow-700 mt-1">
                All deposits require admin approval. Minimum deposit is 10,000 MAD. 
                When you place a bid, 10% of the bid amount will be blocked until the auction ends.
              </p>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              <button
                onClick={() => setActiveTab('overview')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'overview'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('transactions')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'transactions'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Transactions
              </button>
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Transactions</h3>
                  <div className="space-y-4">
                    {displayedTransactions.map((transaction) => (
                      <div key={transaction.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          {getTransactionIcon(transaction.transaction_type)}
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {transaction.reason}
                            </p>
                            <p className="text-xs text-gray-600">
                              {formatDistanceToNow(transaction.updated_at, { addSuffix: true })}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={`text-sm font-semibold ${
                            transaction.transaction_type === 'credit' || transaction.transaction_type === 'unlocked' 
                              ? 'text-green-600' 
                              : 'text-red-600'
                          }`}>
                            {transaction.transaction_type === 'credit' || transaction.transaction_type === 'unlocked' ? '+' : '-'}
                            {formatBalance(transaction.amount)} MAD
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                  <div className="space-y-4">
                    <div className="p-4 bg-yellow-50 rounded-lg">
                      <h4 className="font-medium text-yellow-900 mb-2">Bid Safety</h4>
                      <p className="text-sm text-yellow-800">
                        Remember: will be blocked unless outbid or when auction ends
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'transactions' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">All Transactions</h3>
                  <select
                    className="border border-gray-300 rounded px-3 py-2 text-sm"
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                  >
                    <option value="all">All Types</option>
                    <option value="credit">Credit</option>
                    <option value="debit">Debit</option>
                    <option value="locked">Blocked</option>
                    <option value="unlocked">Unblocked</option>
                    <option value="penalty">Penalty</option>
                  </select>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Type
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Description
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Amount
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Date
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {displayedTransactions.map((transaction) => (
                          <tr key={transaction.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                {getTransactionIcon(transaction.transaction_type)}
                                <span className="ml-2 text-sm font-medium text-gray-900 capitalize">
                                  {transactionTypeLabels[transaction.transaction_type] || transaction.transaction_type}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {transaction.reason}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <span className={
                                transaction.transaction_type === 'credit' || transaction.transaction_type === 'unlocked' 
                                  ? 'text-green-600' 
                                  : 'text-red-600'
                              }>
                                {transaction.transaction_type === 'credit' || transaction.transaction_type === 'unlocked' ? '+' : '-'}
                                {formatBalance(transaction.amount)} MAD
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {formatDistanceToNow(transaction.updated_at, { addSuffix: true })}
                            </td>
                          </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <WalletInstructions isOpen={open} onClose={() => setOpen(false)} />
    </div>
  );
};

export default Wallet;