import React from 'react';

// TypeScript interface for activity
interface Activity {
  id: number;
  type: string;
  message: string;
  time: string;
}

// TypeScript interface for props
interface ActivityItemProps {
  activity: Activity;
  getActivityIcon: (type: string) => React.ReactNode;
}

const ActivityItem: React.FC<ActivityItemProps> = ({ activity, getActivityIcon }) => (
  <div className="flex items-start space-x-3 p-4 bg-gray-50 rounded-lg">
    <div className="flex-shrink-0 mt-1">{getActivityIcon(activity.type)}</div>
    <div className="flex-1">
      <p className="text-sm text-gray-900">{activity.message}</p>
      <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
    </div>
  </div>
);

export default ActivityItem;