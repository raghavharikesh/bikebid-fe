import React, { useEffect, useState, useCallback } from "react";
import ActivityItem from "@/components/ui/ActivityItem";
import { Activity } from "@/type";
import { useAppDispatch } from "@/hooks/reduxHooks";
import { fetchActivitiesRequest } from "@/redux/slices/admin/activitySlice";
import { Users, Bike, ClipboardCheck, AlertCircle, DollarSign, Clock, CheckCircle } from 'lucide-react';

interface ActivityModalProps {
  isOpen: boolean;
  onClose: () => void;
  activities: Activity[];
}

const ActivityModal: React.FC<ActivityModalProps> = ({ isOpen, onClose, activities }) => {
  const dispatch = useAppDispatch();
  const [modalActivities, setModalActivities] = useState<Activity[]>([]);
  const [activityPage, setActivityPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const sortedActivities = [...activities].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    setModalActivities(sortedActivities);
    setActivityPage(1);
    setHasMore(sortedActivities.length >= 20);
  }, [isOpen]);

  const loadMoreActivities = useCallback(async () => {
    setIsLoadingMore(true);
    try {
      const nextPage = activityPage + 1;
      console.log('activityPage', nextPage);
      const response = await dispatch(fetchActivitiesRequest(nextPage));
      const newActivities: Activity[] = response || [];
      setModalActivities((prev) => {
        const existingIds = new Set(prev.map((act) => act.id));
        const filteredNewActivities = newActivities.filter((act) => !existingIds.has(act.id));
        return [...prev, ...filteredNewActivities];
      });
      setActivityPage(nextPage);
      setHasMore(newActivities.length >= 20);
    } catch (error) {
      console.error("Error fetching more activities:", error);
    } finally {
      setIsLoadingMore(false);
    }
  }, [dispatch, activityPage]);

  const getActivityIcon = useCallback(
    (type: string) => {
      switch (type) {
        case 'user_registration':
          return <Users className="h-4 w-4 text-blue-600" />;
        case 'bike_listing':
          return <Bike className="h-4 w-4 text-green-600" />;
        case 'bid_placed':
          return <DollarSign className="h-4 w-4 text-orange-600" />;
        case 'auction_ended':
          return <Clock className="h-4 w-4 text-purple-600" />;
        case 'dispute_opened':
          return <AlertCircle className="h-4 w-4 text-red-600" />;
        default:
          return <CheckCircle className="h-4 w-4 text-gray-600" />;
      }
    },
    []
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900">All Activities</h3>
          <button
            onClick={onClose}
            className="text-gray-600 hover:text-gray-800"
            aria-label="Close modal"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="space-y-4">
          {modalActivities.length === 0 ? (
            <div className="text-center text-gray-600">No activities found</div>
          ) : (
            modalActivities.map((activity, index) => (
              <ActivityItem
                key={activity.id || index}
                activity={activity}
                getActivityIcon={() => getActivityIcon(activity.activity_type)}
              />
            ))
          )}
          {hasMore && (
            <div className="text-center mt-4">
              <button
                onClick={loadMoreActivities}
                disabled={isLoadingMore}
                className={`text-blue-600 hover:text-blue-800 font-medium ${
                  isLoadingMore ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                {isLoadingMore ? "Loading..." : "View More"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ActivityModal;