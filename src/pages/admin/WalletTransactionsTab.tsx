import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useAppDispatch } from "@/hooks/reduxHooks";
import {
  getTransactionsListRequest,
  approveTransactionRequest,
  rejectTransactionRequest,
} from "@/redux/slices/admin/transactionSlice";
import { WalletTransaction } from "@/type";

interface WalletTransactionsTabProps {
  showPendingTransactions: (show: boolean) => void;
}

const WalletTransactionsTab: React.FC<WalletTransactionsTabProps> = ({ showPendingTransactions }) => {
  const dispatch = useAppDispatch();
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [transactionStatus, setTransactionStatus] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchTransactions = useCallback(async () => {
    if (!hasMore) return;

    setIsLoading(true);
    setError(null);
    try {
      const response = await dispatch(getTransactionsListRequest(page));
      const newTransactions = response || [];
      setTransactions((prev) => {
        const existingIds = new Set(prev.map((tx) => tx.id));
        const filteredNewTransactions = newTransactions.filter((tx: WalletTransaction) => !existingIds.has(tx.id));
        const updatedTransactions = [...prev, ...filteredNewTransactions];
        return updatedTransactions;
      });
      setHasMore(newTransactions.length >= 20);
    } catch (err) {
      setError("Failed to fetch transactions data. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [dispatch, page, hasMore]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  useEffect(() => {
    setPage(1);
    setTransactions([]);
    setHasMore(true);
  }, [transactionStatus]);

  const handleApproveReject = useCallback(
    async (transactionId: number, status: string) => {
      setIsLoading(true);
      setError(null);
      try {
        if (status === 'approve') {
          await dispatch(approveTransactionRequest(transactionId));
        } else {
          await dispatch(rejectTransactionRequest(transactionId));
        }
        setPage(1);
        setTransactions([]);
        setHasMore(true);
      } catch (err) {
        setError("Failed to update transaction status. Please try again.");
      } finally {
        setIsLoading(false);
      }
    },
    [dispatch]
  );

  useEffect(() => {
    setTransactionStatus(showPendingTransactions ? 'pending' : 'all');
  }, [showPendingTransactions]);

  const filteredTransactions = useMemo(() => {
    if (transactions) {
      let result;
      if (transactionStatus === 'all') {
        result = transactions;
      } else {
        result = transactions.filter(
          (transaction) => transaction.ts_status.toLowerCase() === transactionStatus.toLowerCase()
        );
      }
      return result;
    }
    return [];
  }, [transactions, transactionStatus]);

  const handleLoadMore = () => {
    setPage((prevPage) => prevPage + 1);
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 space-y-3 sm:space-y-0">
        <h3 className="text-lg sm:text-xl font-semibold text-gray-900">
          Wallet Transactions Management
        </h3>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 text-red-600 text-sm font-medium text-center sm:text-left">
          {error}
        </div>
      )}

      {/* Table Container */}
      <div className="bg-white rounded-lg overflow-hidden shadow-sm border border-gray-200">
        {transactions.length === 0 && isLoading ? (
          <div className="p-6 text-center text-gray-500">Loading Transactions...</div>
        ) : transactions.length === 0 ? (
          <div className="p-6 text-center text-gray-500">No transactions found.</div>
        ) : (
          <>
            {/* ✅ Scrollable table for smaller screens */}
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    {[
                      "Transaction ID",
                      "User",
                      "Admin",
                      "Amount",
                      "Type",
                      "Status",
                      "Actions",
                    ].map((heading) => (
                      <th
                        key={heading}
                        className="px-4 sm:px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider whitespace-nowrap"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredTransactions.map((transaction: WalletTransaction, index: number) => (
                    <tr
                      key={index}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                        {transaction.number}
                      </td>

                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-gray-600">
                        <div className="font-medium text-gray-900">
                          {transaction.user.first_name} {transaction.user.last_name}
                        </div>
                        <div className="text-xs sm:text-sm text-gray-500 truncate max-w-[150px] sm:max-w-none">
                          {transaction.user.email}
                        </div>
                      </td>

                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap capitalize text-gray-600">
                        {transaction.admin_name}
                      </td>

                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-gray-600">
                        {parseFloat(transaction.amount).toFixed(2)} MAD
                      </td>

                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap capitalize text-gray-600">
                        {transaction.transaction_type}
                      </td>

                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 text-xs font-medium rounded-full ${
                            transaction.ts_status === "pending"
                              ? "bg-yellow-100 text-yellow-800"
                              : transaction.ts_status === "approved"
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {transaction.ts_status}
                        </span>
                      </td>

                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                        {transaction.ts_status === "pending" && (
                          <div className="flex space-x-3">
                            <button
                              className="text-green-600 hover:text-green-800 font-medium"
                              aria-label="Approve transaction"
                              onClick={() => handleApproveReject(transaction.id, "approve")}
                              disabled={isLoading}
                            >
                              Approve
                            </button>
                            <button
                              className="text-red-600 hover:text-red-800 font-medium"
                              aria-label="Reject transaction"
                              onClick={() => handleApproveReject(transaction.id, "reject")}
                              disabled={isLoading}
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination / Load More */}
            {hasMore && (
              <div className="mt-4 text-center">
                <button
                  onClick={handleLoadMore}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm sm:text-base"
                  disabled={isLoading}
                >
                  {isLoading ? "Loading..." : "Load More"}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default WalletTransactionsTab;