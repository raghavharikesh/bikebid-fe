import React, { useState, useEffect } from 'react';
import { updateSettingRequest, getSettingsRequest, changePasswordRequest } from '../redux/slices/userSlice';
import { useAppSelector, useAppDispatch } from '../hooks/reduxHooks';
import { Bell, Shield, CreditCard, Smartphone, Eye, EyeOff, Save, Key } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

// Define TypeScript interfaces for type safety
interface NotificationRoleSettings {
  outBid?: boolean;
  auctionEndingSoon?: boolean;
  statusChanges?: boolean;
  newBid?: boolean;
  auctionEnd?: boolean;
}

interface NotificationPreference {
  push: {
    buyer: NotificationRoleSettings;
    seller: NotificationRoleSettings;
  };
}

interface SettingsState {
  notification_preference: NotificationPreference;
}

const Settings: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { userSettings } = useAppSelector((state: RootState) => state.user);
  const [activeTab, setActiveTab] = useState('account');
  const [formError, setFormError] = useState('');
  
  const [settings, setSettings] = useState<SettingsState>({
    notification_preference: {
      push: {
        buyer: {
          outBid: true,
          auctionEndingSoon: true,
          statusChanges: true,
        },
        seller: {
          newBid: true,
          auctionEnd: true,
          auctionEndingSoon: true,
          statusChanges: true,
        },
      },
    },
  });

  useEffect(() => {
    dispatch(getSettingsRequest());
  }, [dispatch]);

  useEffect(() => {
    const pushData = userSettings?.notification_preference?.push;
    if (pushData && typeof pushData === 'object') {
      setSettings((prev) => ({
        ...prev,
        notification_preference: {
          ...prev.notification_preference,
          push: {
            buyer: {
              outBid: true,
              auctionEndingSoon: true,
              statusChanges: true,
              ...(pushData.buyer || {}),
            },
            seller: {
              newBid: true,
              auctionEnd: true,
              auctionEndingSoon: true,
              statusChanges: true,
              ...(pushData.seller || {}),
            },
          },
        },
      }));
    }
  }, [userSettings]);

  const [passwords, setPasswords] = useState({
    current: '',
    new: '',
    confirm: '',
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const handleSettingChange = (
    category: string,
    subcategory: string,
    role: string,
    setting: string,
    value: boolean
  ) => {
    setSettings((prev) => {
      const categoryData = prev[category as keyof typeof prev] || { [subcategory]: { [role]: {} } };
      const subcategoryData = categoryData[subcategory] || { [role]: {} };
      const roleData = subcategoryData[role] || {};
      return {
        ...prev,
        [category]: {
          ...categoryData,
          [subcategory]: {
            ...subcategoryData,
            [role]: {
              ...roleData,
              [setting]: value,
            },
          },
        },
      };
    });
  };

  const handlePasswordChange = (field: string, value: string) => {
    setFormError('');
    setPasswords((prev) => ({ ...prev, [field]: value }));
  };

  const togglePasswordVisibility = (field: string) => {
    setShowPasswords((prev) => ({ ...prev, [field]: !prev[field as keyof typeof prev] }));
  };

  const handleSaveSettings = async () => {
    try {
      await dispatch(updateSettingRequest(settings));
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) {
      setFormError('New passwords do not match');
      return;
    }
    if (passwords.new.length < 8) {
      setFormError('Password must be at least 8 characters long');
      return;
    }
    const payload = {
      current_password: passwords.current,
      new_password: passwords.new,
      confirm_password: passwords.confirm,
    };
    try {
      await dispatch(changePasswordRequest(payload));
      setPasswords({ current: '', new: '', confirm: '' });
    } catch (error: any) {
      setFormError('Password update failed. Please try again.');
    }
  };

  const buyerNotifications = [
    { key: 'outBid', label: 'Outbid' },
    { key: 'auctionEndingSoon', label: '15 minutes before auction ends' },
    { key: 'statusChanges', label: 'Status changes (Active → Pending → Sold)' },
  ];

  const sellerNotifications = [
    { key: 'newBid', label: 'New bid' },
    { key: 'auctionEnd', label: 'Auction end' },
    { key: 'auctionEndingSoon', label: '15 minutes before auction ends' },
    { key: 'statusChanges', label: 'Status changes (Upcoming → Sold)' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
              <p className="text-gray-600">Manage your account preferences and security</p>
            </div>
            {activeTab === 'notifications' && (
              <button
                onClick={handleSaveSettings}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
              >
                <Save className="h-4 w-4" />
                <span>Save Changes</span>
              </button>
            )}
          </div>
        </div>
      </div>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1">
            <nav className="space-y-2">
              {[
                { key: 'account', label: 'Account', icon: CreditCard },
                { key: 'security', label: 'Security', icon: Shield },
                { key: 'notifications', label: 'Notifications', icon: Bell },
              ]
                .filter((tab) => !((user.role === 'technician' || user.role === 'admin') && tab.key === 'notifications'))
                .map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.key}
                      onClick={() => setActiveTab(tab.key)}
                      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-colors ${
                        activeTab === tab.key
                          ? 'bg-blue-100 text-blue-700 border border-blue-200'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
            </nav>
          </div>
          <div className="lg:col-span-3">
            {activeTab === 'notifications' && user.role !== 'technician' && user.role !== 'admin' && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Notification Preferences</h2>
                <div className="space-y-8">
                  <div>
                    {user.role === 'buyer' && (
                      <div className="space-y-3">
                        {buyerNotifications.map(({ key, label }) => (
                          <div key={key} className="flex items-center justify-between">
                            <span className="text-sm text-gray-700">{label}</span>
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input
                                type="checkbox"
                                checked={settings.notification_preference.push.buyer[key as keyof NotificationRoleSettings] ?? false}
                                onChange={(e) => handleSettingChange('notification_preference', 'push', 'buyer', key, e.target.checked)}
                                className="sr-only peer"
                              />
                              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                            </label>
                          </div>
                        ))}
                      </div>
                    )}
                    {user.role === 'seller' && (
                      <div className="space-y-3">
                        {sellerNotifications.map(({ key, label }) => (
                          <div key={key} className="flex items-center justify-between">
                            <span className="text-sm text-gray-700">{label}</span>
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input
                                type="checkbox"
                                checked={settings.notification_preference.push.seller[key as keyof NotificationRoleSettings] ?? false}
                                onChange={(e) => handleSettingChange('notification_preference', 'push', 'seller', key, e.target.checked)}
                                className="sr-only peer"
                              />
                              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                            </label>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
            {activeTab === 'security' && (
              <div className="space-y-6">
                {formError && (
                  <div className="text-red-600 font-medium bg-red-50 border border-red-300 rounded p-3">
                    {formError}
                  </div>
                )}
                <div className="bg-white rounded-lg shadow p-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-6">Change Password</h2>
                  <form onSubmit={handleChangePassword} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Current Password</label>
                      <div className="relative">
                        <input
                          type={showPasswords.current ? 'text' : 'password'}
                          value={passwords.current}
                          onChange={(e) => handlePasswordChange('current', e.target.value)}
                          className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => togglePasswordVisibility('current')}
                          className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                        >
                          {showPasswords.current ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
                      <div className="relative">
                        <input
                          type={showPasswords.new ? 'text' : 'password'}
                          value={passwords.new}
                          onChange={(e) => handlePasswordChange('new', e.target.value)}
                          className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => togglePasswordVisibility('new')}
                          className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                        >
                          {showPasswords.new ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Confirm New Password</label>
                      <div className="relative">
                        <input
                          type={showPasswords.confirm ? 'text' : 'password'}
                          value={passwords.confirm}
                          onChange={(e) => handlePasswordChange('confirm', e.target.value)}
                          className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => togglePasswordVisibility('confirm')}
                          className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                        >
                          {showPasswords.confirm ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                    >
                      <Key className="h-4 w-4" />
                      <span>Change Password</span>
                    </button>
                  </form>
                </div>
              </div>
            )}
            {activeTab === 'account' && (
              <div className="space-y-6">
                <div className="bg-white rounded-lg shadow p-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-6">Account Information</h2>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Account Type</label>
                        <p className="text-sm text-gray-900 capitalize">{user?.role}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Member Since</label>
                        <p className="text-sm text-gray-900">
                          {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                        </p>
                      </div>
                    </div>
                    {user?.role === 'seller' && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Seller Type</label>
                        <p className="text-sm text-gray-900 capitalize">{user?.seller_type}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;