import React, { useEffect, useRef } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { useApp } from '../../contexts/AppContext';
import { Bell, X } from 'lucide-react';
import { Link } from 'react-router-dom';

interface NotificationDropdownProps {
  onClose: () => void;
}

const NotificationDropdown: React.FC<NotificationDropdownProps> = ({ onClose }) => {
  const { notifications, markNotificationAsRead } = useApp();
  const notificationRefs = useRef<(HTMLDivElement | null)[]>([]);

  const sortedNotifications = [...notifications]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = notificationRefs.current.indexOf(entry.target as HTMLDivElement);
            if (index !== -1) {
              const notification = sortedNotifications[index];
              if (!notification.is_read) {
                markNotificationAsRead(notification.id);
              }
            }
          }
        });
      },
      { threshold: 0.5 }
    );

    notificationRefs.current.forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => {
      observer.disconnect();
    };
  }, [notifications, markNotificationAsRead]);

  return (
    <div
      className="
        absolute right-0 top-full mt-2
        w-72 sm:w-80 md:w-96
        bg-white rounded-xl shadow-xl
        py-1 z-50 max-h-[80vh] overflow-y-auto
        border border-gray-200
        transition-all duration-200
      "
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b bg-gray-50 sticky top-0 z-10">
        <h3 className="text-sm sm:text-base font-semibold text-gray-900">
          Notifications
        </h3>
        <button
          onClick={onClose}
          className="p-2 hover:bg-gray-200 rounded-full transition"
        >
          <X className="h-4 w-4 text-gray-500" />
        </button>
      </div>

      {/* Empty State */}
      {notifications.length === 0 ? (
        <div className="px-4 py-10 text-center text-gray-500">
          <Bell className="h-10 w-10 mx-auto mb-3 text-gray-300" />
          <p className="text-sm sm:text-base">No notifications</p>
        </div>
      ) : (
        <>
          {/* Notification List */}
          <div className="max-h-[70vh] overflow-y-auto scroll-smooth">
            {sortedNotifications.map((notification, index) => (
              <div
                key={notification.id}
                ref={(el) => (notificationRefs.current[index] = el)}
                className={`px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 transition ${
                  !notification.is_read ? 'bg-blue-50' : ''
                }`}
              >
                <div className="flex items-start space-x-3">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      {notification.title}
                    </p>
                    <p className="text-sm text-gray-600 mt-1 break-words">
                      {notification.message}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* See More Link */}
          {notifications.length > 5 && (
            <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
              <Link
                to="/notifications"
                className="w-full text-center block text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline transition-colors"
                onClick={onClose}
              >
                See More
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default NotificationDropdown;
