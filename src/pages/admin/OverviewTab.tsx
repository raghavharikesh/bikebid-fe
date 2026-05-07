import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useAppDispatch, useAppSelector } from '@/hooks/reduxHooks';
import { fetchActivitiesRequest } from '@/redux/slices/admin/activitySlice';
import { Users, Bike, ClipboardCheck, AlertCircle, DollarSign, Clock, CheckCircle } from 'lucide-react';
import ActivityItem from '@/components/ui/ActivityItem';
import ActivityModal from './ActivityModal';
import { Activity, DashboardData } from '@/type';

interface DashboardData {
  users_count: number;
  bikes_count: number;
  pending_bikes_approvals: number;
  pending_inspections: number;
  total_revenue: number;
  pending_users_approvals: number;
}

interface OverviewTabProps {
	dashboardData: DashboardData,
  setActiveTab: (tab: string) => void;
}

const OverviewTab: React.FC<OverviewTabProps> = ({
	dashboardData,
  setActiveTab,
}) => {
  const dispatch = useAppDispatch();
  const { activities } = useAppSelector((state) => state.activity);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  useEffect(() => {
    dispatch(fetchActivitiesRequest());
  }, [dispatch, dashboardData, isModalOpen]);

  const handleTabChange = useCallback(
    (tab: string) => () => setActiveTab(tab),
    [setActiveTab]
  );

  return (
    <div>
      {error && (
        <div className="mb-4 p-4 bg-red-100 text-red-700 rounded-lg" role="alert">
          {error}
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {isLoading ? (
          <div className="text-center text-gray-600">Loading recent activities...</div>
        ) : !activities || activities.length === 0 ? (
          <div className="text-center text-gray-600">No recent activities found</div>
        ) : (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
            <div className="space-y-4">
              {[...activities]
							  .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
							  .slice(0, 5)
							  .map((activity, index) => (
							    <ActivityItem
							      key={index}
							      activity={activity}
							      getActivityIcon={() => getActivityIcon(activity.activity_type)}
							    />
							  ))}
              {activities.length > 5 && (
                <div className="text-center mt-4">
                  <button
                    onClick={() => setIsModalOpen(true)}
                    className="text-blue-600 hover:text-blue-800 font-medium"
                    aria-label="View more activities"
                  >
                    View More
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 gap-4">
            <button
              onClick={handleTabChange('users')}
              className="p-4 text-left bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
              aria-label="Approve users"
            >
              <div className="flex items-center space-x-3">
                <Users className="h-6 w-6 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Approve Users</p>
                  <p className="text-xs text-gray-600">
                    {dashboardData?.pending_users_approvals || 0} users pending approval
                  </p>
                </div>
              </div>
            </button>
            <button
              onClick={handleTabChange('bikes')}
              className="p-4 text-left bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
              aria-label="Review bikes"
            >
              <div className="flex items-center space-x-3">
                <Bike className="h-6 w-6 text-green-600" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Review Bikes</p>
                  <p className="text-xs text-gray-600">
                    {dashboardData?.pending_bikes_approvals || 0} bikes pending review
                  </p>
                </div>
              </div>
            </button>
            <button
              onClick={handleTabChange('inspections')}
              className="p-4 text-left bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors"
              aria-label="Approve inspections"
            >
              <div className="flex items-center space-x-3">
                <ClipboardCheck className="h-6 w-6 text-orange-600" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Inspections Approvals</p>
                  <p className="text-xs text-gray-600">
                    {dashboardData?.pending_inspections || 0} pending to approve
                  </p>
                </div>
              </div>
            </button>
            <button
              onClick={handleTabChange('disputes')}
              className="p-4 text-left bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
              aria-label="Resolve disputes"
            >
              <div className="flex items-center space-x-3">
                <AlertCircle className="h-6 w-6 text-red-600" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Resolve Disputes</p>
                  <p className="text-xs text-gray-600">
                    {dashboardData?.active_disputes || 0} active disputes
                  </p>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>
      <ActivityModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        activities={activities}
      />
    </div>
  );
};

export default OverviewTab;