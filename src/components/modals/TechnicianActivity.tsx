import React, { useEffect, useState, useMemo } from 'react';
import { X, Calendar, ClipboardCheck } from 'lucide-react';
import ActivityItem from '@/components/ui/ActivityItem';
import { useAppDispatch, useAppSelector } from '@/hooks/reduxHooks';
import { fetchTechActivitiesRequest } from '@/redux/slices/admin/activitySlice';
import type { Activity } from '@/type';

interface TechnicianActivityProps {
  technicianId: string;
  isOpen: boolean;
  onClose: () => void;
}

const TechnicianActivity: React.FC<TechnicianActivityProps> = ({
  technicianId,
  isOpen,
  onClose,
}) => {
  const dispatch = useAppDispatch();
  const { techActivities = [], isLoading: reduxLoading, error } = useAppSelector((state) => state.activity);

  const [selectedMonth, setSelectedMonth] = useState<string>(
    new Date().toISOString().slice(0, 7)
  );

  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen && technicianId && selectedMonth) {
      console.log('Dispatching fetchTechActivitiesRequest');
      setIsLoading(true);
      dispatch(fetchTechActivitiesRequest(technicianId, selectedMonth))
        .finally(() => {
          setIsLoading(false);
        });
    }
  }, [dispatch, isOpen, technicianId, selectedMonth]);

  const handleMonthChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedMonth(event.target.value);
  };

  const getActivityIcon = (): React.ReactNode => {
    return <ClipboardCheck className="h-4 w-4 text-blue-600" />;
  };

  const memoizedActivities = useMemo(() => {
    return (techActivities || []).map((activity: Activity) => ({
      ...activity,
      icon: getActivityIcon(),
    }));
  }, [techActivities]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="mx-4 w-full max-w-2xl overflow-y-auto rounded-lg bg-white shadow-xl max-h-[80vh]">
        <div className="flex items-center justify-between border-b border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900">
            Technician Monthly Activities
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
            aria-label="Close technician activity modal"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
        <div className="p-6">
          <div className="mb-6 flex items-center space-x-4">
            <label
              htmlFor="month-selector"
              className="text-sm font-medium text-gray-700 whitespace-nowrap"
            >
              Select Month:
            </label>
            <div className="flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-gray-500" />
              <input
                type="month"
                id="month-selector"
                value={selectedMonth}
                onChange={handleMonthChange}
                className="rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-label="Select activity month"
              />
            </div>
          </div>
          {reduxLoading || isLoading ? (
            <div className="text-center text-gray-600">Loading activities...</div>
          ) : error ? (
            <div className="text-center text-red-600">Error: {error}</div>
          ) : memoizedActivities.length === 0 ? (
            <div className="text-center text-gray-600">
              No activities found for this month
            </div>
          ) : (
            <div className="space-y-4">
              {memoizedActivities.map((activity) => (
                <ActivityItem
                  key={activity.id}
                  activity={activity}
                  getActivityIcon={() => activity.icon}
                />
              ))}
            </div>
          )}
        </div>
        <div className="flex justify-end border-t border-gray-200 p-6">
          <button
            onClick={onClose}
            className="rounded-lg bg-blue-600 px-4 py-2 text-white transition-colors hover:bg-blue-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default TechnicianActivity;