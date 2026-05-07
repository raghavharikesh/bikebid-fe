import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useAppSelector, useAppDispatch } from '@/hooks/reduxHooks';
import { getBikesRequest } from '@/redux/slices/bikeSlice';
import { markReadRequest } from '@/redux/slices/userSlice';
import { Bike, Bid, Wallet, Notification, AppSettings } from '@/types';
import { useAuth } from './AuthContext';
import consumer from '@/lib/actionCable';

interface AppContextType {
  bikes: Bike[];
  bids: Bid[];
  wallet: Wallet | null;
  notifications: Notification[];
  markNotificationAsRead: (notificationId: string) => void;
  refreshData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const { user, loadUser } = useAuth();
  const dispatch = useAppDispatch();
  const [bikesLoading, setBikesLoading] = useState(false);
  const { bikes, loading: carLoading, error: carError } = useAppSelector((state) => state.bike);
  const [bikeListing, setBikeListing] = useState<Bike[]>([]);
  const [bids, setBids] = useState<Bid[]>([]);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      loadUser();
    }
  }, []);

  useEffect(() => {
    if (user) {
      setNotifications(user.notifications);
    }
  }, [user]);

  // Fetch bikes from API on mount
  useEffect(() => {
    setBikesLoading(true);
    dispatch(getBikesRequest()).finally(() => setBikesLoading(false));
  }, [dispatch]);

  // Update local bikes state when API data changes
  useEffect(() => {
    if (!carLoading && !carError && Array.isArray(bikes) && bikes.length > 0) {
      setBikeListing(bikes);
    } else if (carError) {
      setBikeListing([]);
    }
  }, [bikes, carLoading, carError]);

  useEffect(() => {
    if (!consumer || !user || !user.notification_preference?.push) return;

    const subscription = consumer.subscriptions.create(
      { channel: 'NotificationsChannel', user_id: user.id },
      {
        connected: () => {
          console.log('WebSocket connected to NotificationsChannel');
        },
        disconnected: () => {
          console.log('WebSocket disconnected');
        },
        received: (data: Notification) => {
          const notificationType = data.notif_type;
          const hasBike = user.liked_bikes.some((bike) => bike.id == data.bike_id);
          if (user.notification_preference.push[user.role]?.[notificationType] || hasBike) {
            setNotifications((prev) => [data, ...prev]);
          }
          refreshData();
        },
      }
    );

    return () => {
      subscription.unsubscribe();
      consumer.disconnect();
    };
  }, [user]);

  const markNotificationAsRead = (notificationId: string) => {
    dispatch(markReadRequest(notificationId));
    
    setNotifications((prev) =>
      prev.map((notif) =>
        notif.id === notificationId ? { ...notif, is_read: true } : notif
      )
    );
  };

  const refreshData = async () => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    dispatch(getBikesRequest());
    await loadUser();
  };

  const value = {
    bikes: bikeListing,
    bikesLoading,
    bids,
    wallet,
    notifications,
    markNotificationAsRead,
    refreshData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};