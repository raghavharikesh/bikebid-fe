import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bike, Plus, Menu, X, Bell, User, LogOut, Settings, Wallet, LayoutDashboard } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useApp } from '@/contexts/AppContext';
import NotificationDropdown from './NotificationDropdown';
import { useAppDispatch } from '@/hooks/reduxHooks';
import { persistor } from '@/redux/store';
import { logoutRequest, updateProfileRequest } from '@/redux/slices/userSlice';

const Header: React.FC = () => {
  const { user } = useAuth();
  const { notifications } = useApp();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [selectedUserType, setSelectedUserType] = useState<string>('');
  const menuRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const wallet_balance = user?.wallet?.balance;

  const navigation = [
    { name: 'Auctions', href: '/auctions' },
    { name: 'How it Works', href: '/how-it-works' },
    { name: 'About', href: '/about' },
    { name: 'Contact', href: '/contact' },
  ];

  const isActive = (path: string) => location.pathname === path;

  useEffect(() => {
    const refs = [
      { ref: menuRef, setter: setShowUserMenu },
      { ref: notificationRef, setter: setShowNotifications },
    ];
    const handleClickOutside = (e: MouseEvent) => {
      refs.forEach(({ ref, setter }) => {
        if (ref.current && !ref.current.contains(e.target as Node)) setter(false);
      });
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications?.filter((n) => !n.is_read).length;

  const handleLogout = async () => {
    await dispatch(logoutRequest());
    await persistor.purge();
    navigate('/');
  };

  const handleSwitchUser = async (e: React.FormEvent) => {
    e.preventDefault();

    if (user?.role === 'buyer') {
      try {
        const result = await dispatch(updateProfileRequest({ role: 'seller', seller_type: user.buyer_type }));
        if (result) {
          navigate('/');
          window.location.reload();
        }
      } catch (err) {
        console.error('Switch to seller failed', err);
      }
    } else if (user?.role === 'seller') {
      const profileData = { role: 'buyer' };
      try {
        const result = await dispatch(updateProfileRequest({ role: 'buyer', buyer_type: user.seller_type }));
        if (result) {
          navigate('/');
          window.location.reload();
        }
      } catch (err) {
        console.error('Switch to buyer failed', err);
      }
    }
  };

  const formatBalance = (value: number | string | null | undefined): string => {
    if (value == null || value === '') return '0';
    const num = Number(value);
    return num.toLocaleString('en-US', {
      minimumFractionDigits: num % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    });
  };

  return (
    <>
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link
              to={user ? (user.role !== 'admin' ? (user.role === 'technician' ? '/' : '/auctions') : '/') : '/'}
              className="flex items-center lg:space-x-2 flex-col lg:flex-row"
            >
              <Bike className="h-8 w-8 text-blue-600" />
              <span className="text-base lg:text-2xl font-bold text-gray-900">Bikebid</span>
            </Link>
            {/* Desktop Navigation */}
            {user?.role !== 'admin' && user?.role !== 'technician' && (
              <div className="hidden md:flex items-center space-x-2 xl:space-x-8">
                {navigation.map((item) => (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`px-3 py-2 text-sm font-medium transition-colors ${
                      isActive(item.href)
                        ? 'text-primary-600 border-b-2 border-primary-600'
                        : 'text-gray-700 hover:text-primary-600'
                    }`}
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
            )}
            {/* User Actions */}
            <div className="flex items-center space-x-1">
              {user ? (
                <>
                  {/* Wallet */}
                  {user.role === 'buyer' && (
                    <div className="flex items-center">
                      <span className="text-sm lg:text-base"><strong>{formatBalance(wallet_balance)} MAD</strong></span>
                      <Link to="/wallet" className="p-2 pr-0 md:pr-2 text-gray-600 hover:text-blue-600 transition-colors">
                        <Wallet className="h-6 w-6" />
                      </Link>
                    </div>
                  )}
                  <div className="flex justify-center">
                    {user.role === "seller" && (
                      <div className="flex flex-col items-center space-y-2">
                        {user.user_status === "verified" &&
                        (user.seller_type !== "garage" || user.is_trial_active) ? (
                          <Link
                            to="/seller/add-bike"
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                            onMouseEnter={() => setIsHovered(true)}
                            onMouseLeave={() => setIsHovered(false)}
                          >
                            <Plus className="h-4 w-4" />
                            <span>Add Bike</span>
                          </Link>
                        ) : (
                          <>
                            <button
                              disabled
                              className="bg-blue-600 text-white px-4 py-2 rounded-lg opacity-50 cursor-not-allowed flex items-center space-x-2"
                              onMouseEnter={() => setIsHovered(true)}
                              onMouseLeave={() => setIsHovered(false)}
                              title={
                                user.user_status !== "verified"
                                  ? "You must be approved by an admin to add a bike"
                                  : user.seller_type === "garage" && !user.is_trial_active
                                  ? "Please upgrade your subcription plan to add bikes."
                                  : "You cannot add a bike"
                              }
                            >
                              <Plus className="h-4 w-4" />
                              <span>Add Bike</span>
                            </button>
                            {isHovered && (
                              <span className="text-sm text-red-600">
                                {user.user_status !== "verified"
                                  ? "You are not approved by admin"
                                  : user.seller_type === "garage" && !user.is_trial_active
                                  ? "Your trial has expired"
                                  : "Action not allowed"}
                              </span>
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                  {/* Notifications */}
                  {(user?.role === "buyer" || user?.role === "seller") && (
                    <div className="relative" ref={notificationRef}>
                      <button
                        onClick={() => setShowNotifications(!showNotifications)}
                        className="p-2 text-gray-600 hover:text-blue-600 transition-colors relative"
                      >
                        <Bell className="h-6 w-6" />
                        {unreadCount > 0 && (
                          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                            {unreadCount}
                          </span>
                        )}
                      </button>
                      {showNotifications && (
                        <NotificationDropdown onClose={() => setShowNotifications(false)} />
                      )}
                    </div>
                  )}
                  {/* User Menu */}
                  <div className="relative" ref={menuRef}>
                    <button
                      onClick={() => setShowUserMenu(!showUserMenu)}
                      className="flex items-center space-x-2 p-0 lg:p-2 text-gray-600 hover:text-blue-600 transition-colors"
                    >
                      {user.profile_photo_url ? (
                        <img
                          src={user.profile_photo_url}
                          alt={`${user.firstName} ${user.lastName}`}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-8 h-8 flex items-center justify-center rounded-full bg-blue-500 text-white font-semibold">
                          {user.first_name?.charAt(0)?.toUpperCase()}
                        </div>
                      )}
                      <span className="hidden md:block text-sm font-medium">
                        {user.firstName} {user.lastName}
                      </span>
                    </button>
                    {showUserMenu && (
                      <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50">
                        {user.role !== 'admin' && (
                          <Link
                            to="/dashboard"
                            className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            onClick={() => setShowUserMenu(false)}
                          >
                            <LayoutDashboard className="h-4 w-4 mr-2" />
                            Dashboard
                          </Link>
                        )}
                        {/*{user.role === 'seller' && (
                          <Link
                            to="/my-bikes"
                            className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            onClick={() => setShowUserMenu(false)}
                          >
                            <Bike className="h-4 w-4 mr-2" />
                            My Bikes
                          </Link>
                        )}*/}
                        <Link
                          to="/profile"
                          className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          onClick={() => setShowUserMenu(false)}
                        >
                          <User className="h-4 w-4 mr-2" />
                          Profile
                        </Link>
                        <Link
                          to="/settings"
                          className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          onClick={() => setShowUserMenu(false)}
                        >
                          <Settings className="h-4 w-4 mr-2" />
                          Settings
                        </Link>
                        {(user.role === 'buyer' || user.role === 'seller') && (
                          <button
                            className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            onClick={handleSwitchUser}
                          >
                            <User className="h-4 w-4 mr-2" />
                            Switch to {user.role === 'buyer' ? 'seller' : 'buyer'}
                          </button>
                        )}
                        <button
                          onClick={handleLogout}
                          className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        >
                          <LogOut className="h-4 w-4 mr-2" />
                          Logout
                        </button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <Link
                  to="/login"
                  className="flex items-center space-x-2 text-sm font-medium transition-colors text-gray-700 hover:text-primary-600"
                >
                  <User className="h-4 w-4" />
                  <span>Login</span>
                </Link>
              )}
              {/* Mobile menu button */}
              {user?.role !== 'admin' && (
                <button
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                  className="md:hidden p-2 pr-0 text-gray-400 hover:text-gray-600"
                >
                  {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                </button>
              )}
            </div>
          </div>
        </div>
        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-t">
            <div className="px-2 pt-2 pb-3 space-y-1">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`block px-3 py-2 text-base font-medium transition-colors ${
                    isActive(item.href)
                      ? 'text-primary-600 bg-primary-50'
                      : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50'
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>
    </>
  );
};

export default Header;