import React, { useState, useEffect, useRef, useCallback } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { useApp } from '../contexts/AppContext';
import { Bell } from 'lucide-react';
import { Link } from 'react-router-dom';

const Notifications: React.FC = () => {
  const { notifications, markNotificationAsRead } = useApp();
  const [visibleCount, setVisibleCount] = useState(10);
  const containerRef = useRef<HTMLDivElement>(null);
  const notificationRefs = useRef<(HTMLDivElement | null)[]>([]);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const sortedNotifications = [...notifications].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  const visibleNotifications = sortedNotifications.slice(0, visibleCount);

  const loadMore = () => setVisibleCount((prev) => prev + 20);

  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = notificationRefs.current.findIndex(
              (ref) => ref === entry.target
            );

            if (index !== -1) {
              const notification = visibleNotifications[index];
              if (notification && !notification.is_read) {
                markNotificationAsRead(notification.id);
              }
            }
          }
        });
      },
      { threshold: 0.5 }
    );

    return () => {
      observerRef.current?.disconnect();
    };
  }, [markNotificationAsRead, sortedNotifications]);

  useEffect(() => {
    const observer = observerRef.current;
    observer?.disconnect();

    notificationRefs.current.forEach((ref, index) => {
      if (ref && index < visibleCount) {
        observer?.observe(ref);
      }
    });

    return () => observer?.disconnect();
  }, [visibleCount, visibleNotifications]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-lg border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900">All Notifications</h2>
          </div>
          <div className="p-6" ref={containerRef}>
            {notifications.length === 0 ? (
              <div className="text-center py-12">
                <Bell className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No notifications</h3>
                <p className="text-gray-600">You have no notifications at this time.</p>
              </div>
            ) : (
              <>
                <div
                  className="space-y-4"
                  style={{ overflowY: 'auto', maxHeight: 'calc(100vh - 200px)' }}
                >
                  {visibleNotifications.map((notification, index) => (
                    <div
                      key={notification.id}
                      ref={(el) => (notificationRefs.current[index] = el)}
                      className={`p-4 rounded-md hover:bg-gray-50 cursor-pointer ${
                        !notification.is_read ? 'bg-blue-50' : 'bg-white'
                      } border border-gray-200 transition-colors`}
                    >
                      <div className="flex items-start space-x-3">
                        <div className="flex-1">
                          <p className="text-base font-medium text-gray-900">
                            {notification.title}
                          </p>
                          <p className="text-sm text-gray-600 mt-1">
                            {notification.message}
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            {formatDistanceToNow(new Date(notification.created_at), {
                              addSuffix: true,
                            })}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                {visibleCount < sortedNotifications.length && (
                  <div className="text-center mt-6">
                    <button
                      onClick={loadMore}
                      className="px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors"
                    >
                      See more
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Notifications;
