import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "@/hooks/reduxHooks";
import {
  getDisputesRequest,
  updateDisputeRequest,
} from "@/redux/slices/admin/disputeSlice";
import ReviewDispute from '@/components/modals/ReviewDispute';
import ResolveDisputeForm from '@/components/form/ResolveDisputeForm';
import { Dispute } from "@/type";

interface InspectionsTabProps {
  showActiveDisputes: (show: boolean) => void;
}

const DisputesTab: React.FC = ({ showActiveDisputes }) => {
  const dispatch = useAppDispatch();
  const { disputes } = useAppSelector((state) => state.disputeAdmin);
  const [disputeStatus, setDisputeStatus] = useState<string>('all');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [resolveOpen, setResolveOpen] = useState(false);
  const [reloadToggle, setReloadToggle] = useState(false);
  const [selectedDispute, setSelectedDispute] = useState<Dispute | null>(null);

  const fetchDisputes = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      await dispatch(getDisputesRequest());
    } catch {
      setError("Failed to fetch disputes data. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [dispatch]);

  const onResolveSubmitted = useCallback(
    async (disputeId: number, data: formData) => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await dispatch(updateDisputeRequest(disputeId, data));
        setReloadToggle((prev) => !prev);
      } catch (err) {
        console.error('Failed to update dispute', err);
        setError("Failed to update dispute status. Please try again.");
      } finally {
        setIsLoading(false);
      }
    },
    [dispatch]
  );

  const handleReview = (dispute) => {
    setSelectedDispute(dispute);
    setReviewOpen(true);
  }

  const handleResolve = (dispute) => {
    setSelectedDispute(dispute);
    setResolveOpen(true);
  }

  useEffect(() => {
    fetchDisputes();
  }, [fetchDisputes, reloadToggle]);

  useEffect(() => {
    setDisputeStatus(showActiveDisputes ? 'pending' : 'all');
  }, [showActiveDisputes]);

  const filteredUsers = useMemo(() => {
    if (disputes ) {
      if (disputeStatus === 'all') return disputes;

      return disputes.filter(
        (dispute) => dispute.r_status.toLowerCase() == disputeStatus.toLowerCase()
      );
    }
    return [];
  }, [disputes, disputeStatus]);

  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 space-y-3 sm:space-y-0">
        <h3 className="text-lg sm:text-xl font-semibold text-gray-900">
          Dispute Management
        </h3>
      </div>

      {/* Error message */}
      {error && (
        <div className="mb-4 text-red-600 text-sm font-medium text-center sm:text-left">
          {error}
        </div>
      )}

      {/* Table container */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200">
        {isLoading ? (
          <div className="p-6 text-center text-gray-500">Loading Disputes...</div>
        ) : disputes && disputes.length > 0 ? (
          <>
            {/* ✅ Scrollable table for mobile */}
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    {["Dispute ID", "Bike", "Buyer", "Seller", "Status", "Actions"].map(
                      (heading) => (
                        <th
                          key={heading}
                          className="px-4 sm:px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider whitespace-nowrap"
                        >
                          {heading}
                        </th>
                      )
                    )}
                  </tr>
                </thead>

                <tbody className="bg-white divide-y divide-gray-200">
                  {disputes.map((dispute: Dispute, index: number) => (
                    <tr key={index} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                        {dispute.number}
                      </td>
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-gray-600 truncate max-w-[150px] sm:max-w-none">
                        {dispute.bike.bundle_name ||
                          `${dispute.bike.make} ${dispute.bike.model}`}
                      </td>
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-gray-600">
                        {dispute.user.first_name} {dispute.user.last_name}
                      </td>
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-gray-600">
                        {dispute.seller_name}
                      </td>
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap capitalize">
                        <span
                          className={`px-2 py-1 text-xs font-medium rounded-full ${
                            dispute.r_status === "pending"
                              ? "bg-yellow-100 text-yellow-800"
                              : dispute.r_status === "resolved"
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {dispute.r_status}
                        </span>
                      </td>
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-3">
                          <button
                            className="text-blue-600 hover:text-blue-900 font-medium"
                            aria-label="Review dispute"
                            onClick={() => handleReview(dispute)}
                          >
                            Review
                          </button>

                          {dispute.r_status !== "resolved" &&
                            dispute.r_status !== "rejected" && (
                              <button
                                className="text-green-600 hover:text-green-900 font-medium"
                                aria-label="Resolve dispute"
                                onClick={() => handleResolve(dispute)}
                              >
                                Resolve
                              </button>
                            )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="p-6 text-center text-gray-500">No disputes found.</div>
        )}
      </div>

      {/* Modals */}
      {reviewOpen && (
        <ReviewDispute
          isOpen={reviewOpen}
          onClose={() => setReviewOpen(false)}
          dispute={selectedDispute}
        />
      )}

      {resolveOpen && (
        <ResolveDisputeForm
          isOpen={resolveOpen}
          onClose={() => setResolveOpen(false)}
          dispute={selectedDispute}
          onResolveSubmitted={onResolveSubmitted}
        />
      )}
    </div>
  );
};

export default DisputesTab;