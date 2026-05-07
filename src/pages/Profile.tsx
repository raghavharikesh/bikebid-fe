import React, { useState, useEffect } from 'react';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Star,
  Shield,
  Edit,
  Camera,
  Save,
  X,
  CheckCircle,
  AlertCircle,
  CreditCard,
  Building,
  Users
} from 'lucide-react';
import { updateProfileRequest } from '@/redux/slices/userSlice';
import { getBuyerListingRequest } from '@/redux/slices/bikeSlice';
import { formatDistanceToNow, format } from 'date-fns';
import { useAuth } from '@/contexts/AuthContext';
import { useAppDispatch, useAppSelector } from '@/hooks/reduxHooks';
import { loadGoogleMapsScript } from '@/config/googleMaps';
import { AddressAutocomplete } from '@/components/form/AddressAutocomplete';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

const daysOfWeek = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday'
];

const Profile: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { active_bikes = [], pending_bikes = [], closing_bikes = [], buyer_bikes = [], liked_bikes = [] } = useAppSelector((state: RootState) => state.bike.myBikes || {});

  useEffect(() => {
    if (user?.role == 'buyer') {
      dispatch(getBuyerListingRequest());
    }
  }, [dispatch, user]);

  const totalBuyerBidCount = active_bikes.reduce((sum, bike) => {
    const buyerBids = bike.bids?.filter(bid => bid.user_id === user.id) || [];
    return sum + buyerBids.length;
  }, 0);

  const defaultData = {
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    phone: user?.phone || '',
    national_identity: user?.national_identity || '',
    email: user?.email || '',
    address_attributes: {
      street_address: user?.address?.street_address || '',
      city: user?.address?.city || '',
      state: user?.address?.state || '',
      country: user?.address?.country || '',
      postcode: user?.address?.postcode || '',
    },
    time_slots: user?.time_slots?.map(slot => {
      const startDate = slot.start_time ? new Date(slot.start_time) : null;
      const endDate = slot.end_time ? new Date(slot.end_time) : null;
      return {
        id: slot.id || null,
        day: slot.day || '',
        start_time: startDate ? format(startDate, 'HH:mm') : '',
        end_time: endDate ? format(endDate, 'HH:mm') : '',
        _destroy: false
      };
    }) || []
  };

  const [isEditing, setIsEditing] = useState(false);
  const [nationalIdentityFile, setNationalIdentityFile] = useState<File | null>(null);
  const [formData, setFormData] = useState(defaultData);
  const [scriptLoaded, setScriptLoaded] = useState(false);

  useEffect(() => {
    loadGoogleMapsScript()
      .then(() => setScriptLoaded(true))
      .catch(console.error);
  }, []);

  useEffect(() => {
    setFormData({
      first_name: user?.first_name || '',
      last_name: user?.last_name || '',
      phone: user?.phone || '',
      national_identity: user?.national_identity || '',
      email: user?.email || '',
      address_attributes: {
        street_address: user?.address?.street_address || '',
        city: user?.address?.city || '',
        state: user?.address?.state || '',
        country: user?.address?.country || '',
        postcode: user?.address?.postcode || '',
      },
      time_slots: user?.time_slots?.map(slot => {
        const startDate = slot.start_time ? new Date(slot.start_time) : null;
        const endDate = slot.end_time ? new Date(slot.end_time) : null;
        return {
          id: slot.id || null,
          day: slot.day || '',
          start_time: startDate ? format(startDate, 'HH:mm') : '',
          end_time: endDate ? format(endDate, 'HH:mm') : '',
          _destroy: false
        };
      }) || []
    });
  }, [user]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePhoneChange = (phone: string) => {
    setFormData(prev => ({ ...prev, phone }));
  };

  const handleAvailabilityChange = (
    day: string,
    field: 'day' | 'start_time' | 'end_time',
    value: string
  ) => {
    setFormData(prev => {
      const timeSlots = [...prev.time_slots];
      const slotIndex = timeSlots.findIndex(slot => slot.day === day && !slot._destroy);
      if (slotIndex >= 0) {
        timeSlots[slotIndex] = { ...timeSlots[slotIndex], [field]: value };
      }
      return { ...prev, time_slots: timeSlots };
    });
  };

  const addTimeSlot = (day: string) => {
    setFormData(prev => {
      const timeSlots = [...prev.time_slots];
      const existingSlot = timeSlots.find(slot => slot.day === day && !slot._destroy);
      if (!existingSlot) {
        timeSlots.push({ id: null, day, start_time: '', end_time: '', _destroy: false });
      }
      return { ...prev, time_slots: timeSlots };
    });
  };

  const removeTimeSlot = (day: string) => {
    setFormData(prev => {
      const timeSlots = [...prev.time_slots];
      const slotIndex = timeSlots.findIndex(slot => slot.day === day && !slot._destroy);
      if (slotIndex >= 0) {
        if (timeSlots[slotIndex].id) {
          timeSlots[slotIndex] = { ...timeSlots[slotIndex], _destroy: true };
        } else {
          timeSlots.splice(slotIndex, 1);
        }
      }
      return { ...prev, time_slots: timeSlots };
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const profileData = new FormData();

    // Append flat fields
    Object.entries(formData).forEach(([key, value]) => {
      if (key !== 'address_attributes' && key !== 'time_slots') {
        profileData.append(`user[${key}]`, value);
      }
    });

    // Append address attributes
    const address = formData.address_attributes;
    const hasAddressChanges = Object.values(address).some(value => value.trim() !== '');
    if (hasAddressChanges) {
      Object.entries(address).forEach(([key, value]) => {
        profileData.append(`user[address_attributes][${key}]`, value);
      });
    }

    // Append national identity file
    if (nationalIdentityFile) {
      profileData.append('user[national_identity]', nationalIdentityFile);
    }

    // Append time slots
    formData.time_slots.forEach((slot, i) => {
      if (slot.day || slot._destroy) {
        if (slot.id) {
          profileData.append(`user[time_slots_attributes][${i}][id]`, slot.id);
        }
        if (slot._destroy) {
          profileData.append(`user[time_slots_attributes][${i}][_destroy]`, 'true');
        } else {
          profileData.append(`user[time_slots_attributes][${i}][day]`, slot.day);
          const formatToUTC = (time: string) => {
            if (!time) return '';
            const [hours, minutes] = time.split(':').map(Number);
            const date = new Date();
            date.setHours(hours, minutes, 0, 0);
            return date.toISOString();
          };
          profileData.append(
            `user[time_slots_attributes][${i}][start_time]`,
            formatToUTC(slot.start_time)
          );
          profileData.append(
            `user[time_slots_attributes][${i}][end_time]`,
            formatToUTC(slot.end_time)
          );
        }
      }
    });

    try {
      await dispatch(updateProfileRequest(profileData));
      setIsEditing(false);
    } catch (err) {
      console.error("Profile update failed", err);
    }
  };

  const handleCancel = () => {
    setFormData(defaultData);
    setIsEditing(false);
  };

  const parseTime = (timeString) => {
    if (!timeString) return null;
    const [hours, minutes] = timeString.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date;
  };

  const handleTimeChange = (day, field, date) => {
    if (!date) {
      handleAvailabilityChange(day, field, '');
      return;
    }
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const formattedTime = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    handleAvailabilityChange(day, field, formattedTime);
  };

  const formatTime = (time) => {
    if (!time) return 'Not set';
    const [hours, minutes] = time.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const formattedHours = hours % 12 || 12;
    return `${formattedHours}:${minutes.toString().padStart(2, '0')} ${period}`;
  };

  const getUserTypeInfo = () => {
    const userRoleType = user.role == 'seller' ? user?.seller_type : user?.buyer_type
    switch (userRoleType) {
      case 'garage':
        return {
          icon: <Building className="h-5 w-5" />,
          label: 'Garage',
          description: 'Professional automotive business',
          color: 'text-purple-600 bg-purple-100'
        };
      case 'wholesaler':
        return {
          icon: <Users className="h-5 w-5" />,
          label: 'Wholesaler',
          description: 'Bulk vehicle dealer',
          color: 'text-orange-600 bg-orange-100'
        };
      default:
        return {
          icon: <User className="h-5 w-5" />,
          label: 'Private',
          description: 'Private seller',
          color: 'text-blue-600 bg-blue-100'
        };
    }
  };

  const userTypeInfo = getUserTypeInfo();

  const stats = {
    totalListings: user?.selling_bikes?.length,
    activeBids: totalBuyerBidCount,
    totalSpent: buyer_bikes.filter((bike) => bike.bike_status == 'sold').reduce((sum, bike) => sum + (parseFloat(bike.current_bid || 0)), 0),
    totalRevenue: user.selling_bikes.filter((bike) => bike.bike_status == 'sold').reduce((sum, bike) => sum + (parseFloat(bike.current_bid || 0)), 0),
  };

  const garageSubscription =
    user.role === "seller" && user.seller_type === "garage"
      ? user.is_trial_active || user.subscription_status === "trial"
        ? "trial"
        : "inactive"
      : "inactive";

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
              <p className="text-gray-600">Manage your account information</p>
            </div>
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
              >
                <Edit className="h-4 w-4" />
                <span>Edit Profile</span>
              </button>
            )}
          </div>
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-1">
          {/* Profile Information */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Personal Information</h2>
                {isEditing && (
                  <div className="flex space-x-2">
                    <button
                      onClick={handleCancel}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center space-x-2"
                    >
                      <X className="h-4 w-4" />
                      <span>Cancel</span>
                    </button>
                    <button
                      onClick={handleSave}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                    >
                      <Save className="h-4 w-4" />
                      <span>Save</span>
                    </button>
                  </div>
                )}
              </div>
              <form onSubmit={handleSave}>
                {/* Profile Picture */}
                <div className="flex items-center space-x-6 mb-8">
                  <div className="relative">
                    <div className="w-24 h-24 bg-gray-300 rounded-full flex items-center justify-center overflow-hidden">
                      {user.profile_photo_url ? (
                        <img
                          src={user.profile_photo_url}
                          alt="Profile"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="h-12 w-12 text-gray-600" />
                      )}
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">
                      {user?.first_name} {user?.last_name}
                    </h3>
                    <p className="text-gray-600 capitalize">{user?.role}</p>
                    {!['admin', 'technician'].includes(user?.role) && (
                      <div className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-sm font-medium mt-1 ${userTypeInfo.color}`}>
                        {userTypeInfo.icon}
                        <span>{userTypeInfo.label}</span>
                      </div>
                    )}
                  </div>
                </div>
                {/* Form Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      First Name
                    </label>
                    <input
                      type="text"
                      name="first_name"
                      value={formData.first_name}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Last Name
                    </label>
                    <input
                      type="text"
                      name="last_name"
                      value={formData.last_name}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
                    />
                  </div>
                  <div className="w-full max-w-sm sm:max-w-md md:max-w-lg">
                    <label className="block text-sm sm:text-base font-medium text-gray-700 mb-2">
                      Phone Number
                    </label>
                    <PhoneInput
                      country={'us'}
                      value={formData.phone}
                      onChange={handlePhoneChange}
                      disabled={!isEditing}
                      inputClass="
                        !w-full !h-[42px]
                        px-3 py-2
                        border border-gray-300 rounded-lg
                        focus:outline-none focus:ring-2 focus:ring-blue-500
                        disabled:bg-gray-50
                        text-sm sm:text-base
                      "
                      containerClass="!w-full"
                      buttonClass="h-full"
                    />
                  </div>
                  {user?.role !== 'technician' && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          National Identity
                        </label>
                        {isEditing ? (
                          <>
                            {user?.national_identity_url && (
                              <div className="mb-2">
                                <p className="text-sm text-gray-500 mb-1">Current National ID:</p>
                                <img
                                  src={user.national_identity_url}
                                  alt="National Identity"
                                  className="w-[244px] h-[156px] object-cover rounded-md border shadow-md"
                                />
                              </div>
                            )}
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) setNationalIdentityFile(file);
                              }}
                              className="block w-full text-sm text-gray-900 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                            />
                          </>
                        ) : (
                          user?.national_identity_url ? (
                            <img
                              src={user.national_identity_url}
                              alt="National Identity"
                              className="w-[244px] h-[156px] object-cover rounded-md border shadow-md"
                            />
                          ) : (
                            <p className="text-gray-500 italic">No document uploaded</p>
                          )
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Member Since
                        </label>
                        <div className="flex items-center space-x-2 px-3 py-2 bg-gray-50 rounded-lg">
                          <Calendar className="h-4 w-4 text-gray-400" />
                          <span className="text-gray-700">
                            {user?.created_at ? formatDistanceToNow(user.created_at, { addSuffix: true }) : 'N/A'}
                          </span>
                        </div>
                      </div>
                    </>
                  )}
                </div>
                {user?.role === 'technician' && (
                  <div className="space-y-6 mt-6">
                    {/* Location (Street Address) */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                      {isEditing && scriptLoaded ? (
                        <AddressAutocomplete
                          value={formData.address_attributes.street_address}
                          onChange={(val) =>
                            setFormData((prev) => ({
                              ...prev,
                              address_attributes: {
                                ...prev.address_attributes,
                                street_address: val,
                              },
                            }))
                          }
                          placeholdertext="Enter full address"
                          onSelectAddress={({ address, city, state, country, zip }) => {
                            setFormData((prev) => ({
                              ...prev,
                              address_attributes: {
                                street_address: address,
                                city,
                                state,
                                country,
                                postcode: zip,
                              },
                            }));
                          }}
                        />
                      ) : (
                        <input
                          type="text"
                          value={formData.address_attributes.street_address}
                          readOnly
                          disabled
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                        />
                      )}
                    </div>
                    {/* Autofilled Address Fields */}
                    <div className="grid grid-cols-2 gap-6">
                      {['city', 'state', 'country', 'postcode'].map((field) => (
                        <div key={field}>
                          <label className="block text-sm font-medium text-gray-700 capitalize mb-2">{field.replace('_', ' ')}</label>
                          <input
                            type="text"
                            value={formData.address_attributes[field]}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                address_attributes: {
                                  ...prev.address_attributes,
                                  [field]: e.target.value,
                                },
                              }))
                            }
                            disabled={!isEditing}
                            className={`block w-full px-4 py-2 border border-gray-300 rounded-lg ${isEditing ? '' : 'bg-gray-50'}`}
                            placeholder={field.replace('_', ' ')}
                          />
                        </div>
                      ))}
                    </div>
                    {/* Availability Section */}
                    <div className="row-span-2 mt-8">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Availability
                      </label>
                      {isEditing ? (
                        <div className="space-y-4">
                          {daysOfWeek.map((day) => {
                            const slot = formData.time_slots.find(
                              (s) => s.day === day && !s._destroy
                            );
                            const checked = !!slot;
                            return (
                              <div key={day} className="space-y-2">
                                <div className="flex items-center gap-2">
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={(e) => {
                                      if (e.target.checked) {
                                        addTimeSlot(day);
                                      } else {
                                        removeTimeSlot(day);
                                      }
                                    }}
                                    className="h-4 w-4"
                                  />
                                  <span className="capitalize text-gray-800">{day}</span>
                                  {checked && (
                                    <div className="flex items-center gap-2 ml-4">
                                      <DatePicker
                                        selected={parseTime(slot.start_time)}
                                        onChange={(date) => handleTimeChange(day, 'start_time', date)}
                                        showTimeSelect
                                        showTimeSelectOnly
                                        timeIntervals={15}
                                        timeCaption="Start"
                                        dateFormat="h:mm aa"
                                        placeholderText="Start time"
                                        className="border px-2 py-1 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                      />
                                      <span className="text-gray-500">to</span>
                                      <DatePicker
                                        selected={parseTime(slot.end_time)}
                                        onChange={(date) => handleTimeChange(day, 'end_time', date)}
                                        showTimeSelect
                                        showTimeSelectOnly
                                        timeIntervals={15}
                                        timeCaption="End"
                                        dateFormat="h:mm aa"
                                        placeholderText="End time"
                                        className="border px-2 py-1 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                      />
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {formData.time_slots.length > 0 ? (
                            formData.time_slots.map((slot, i) => (
                              !slot._destroy && (
                                <div
                                  key={i}
                                  className="border border-gray-200 p-3 rounded-lg bg-gray-50"
                                >
                                  <p className="text-sm font-medium text-gray-700 capitalize">
                                    {slot.day}
                                  </p>
                                  <p className="text-sm text-gray-600">
                                    {formatTime(slot.start_time)} - {formatTime(slot.end_time)}
                                  </p>
                                </div>
                              )
                            ))
                          ) : (
                            <p className="text-gray-500 italic">No availability set</p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </form>
            </div>
            {/* Account Statistics */}
            {user?.role !== 'technician' && (
              <div className="bg-white rounded-lg shadow p-6 mt-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Account Statistics</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {user?.role === 'seller' && (
                    <>
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <CreditCard className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Total Listings</p>
                          <p className="text-lg font-semibold text-gray-900">{stats.totalListings}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                          <CheckCircle className="h-5 w-5 text-green-600" />
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Total Revenue</p>
                          <p className="text-lg font-semibold text-gray-900">
                            {stats.totalRevenue.toLocaleString()} MAD
                          </p>
                        </div>
                      </div>
                    </>
                  )}
                  {user?.role === 'buyer' && (
                    <>
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                          <User className="h-5 w-5 text-purple-600" />
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Active Bids</p>
                          <p className="text-lg font-semibold text-gray-900">{stats.activeBids}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                          <CreditCard className="h-5 w-5 text-orange-600" />
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Total Spent</p>
                          <p className="text-lg font-semibold text-gray-900">
                            {stats.totalSpent.toLocaleString()} MAD
                          </p>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
          {/* Sidebar */}
          <div className="space-y-6">
            {user?.role !== 'technician' && (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Verification Status</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Mail className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-700">Email</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span className="text-sm text-green-600">Verified</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Phone className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-700">Phone</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      {user?.isVerified ? (
                        <>
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span className="text-sm text-green-600">Verified</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="h-4 w-4 text-yellow-600" />
                          <span className="text-sm text-yellow-600">Pending</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <CreditCard className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-700">National ID</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      {user?.isVerified ? (
                        <>
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span className="text-sm text-green-600">Verified</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="h-4 w-4 text-yellow-600" />
                          <span className="text-sm text-yellow-600">Pending</span>
                        </>
                      )}
                    </div>
                  </div>
                  {user?.role === 'seller' && (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Shield className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-700">Seller Status</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        {user?.autoApproval ? (
                          <>
                            <CheckCircle className="h-4 w-4 text-green-600" />
                            <span className="text-sm text-green-600">Auto-Approved</span>
                          </>
                        ) : (
                          <>
                            <AlertCircle className="h-4 w-4 text-blue-600" />
                            <span className="text-sm text-blue-600">Manual Review</span>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
            {user?.role === 'seller' && (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Seller Rating</h3>
                <div className="text-center">
                  <div className="flex items-center justify-center space-x-1 mb-2">
                    {[1, 2, 3, 4, 5].map(star => (
                      <Star
                        key={star}
                        className={`h-6 w-6 ${star <= (user.rating || 0) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                      />
                    ))}
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{user.rating?.toFixed(1)}</p>
                  <p className="text-sm text-gray-600">
                    Based on {user.reviews_count} reviews
                  </p>
                </div>
                {user.auto_approval && (
                  <div className="mt-4 p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Shield className="h-4 w-4 text-green-600" />
                      <span className="text-sm font-medium text-green-800">
                        Auto-Approval Status
                      </span>
                    </div>
                    <p className="text-sm text-green-700 mt-1">
                      Your listings are automatically approved due to your excellent rating!
                    </p>
                  </div>
                )}
              </div>
            )}
            {user?.role === 'seller' && user?.seller_type === 'garage' && (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Subscription</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">Status</span>
                    <span className={`text-sm font-medium ${
                      garageSubscription === 'active' ? 'text-green-600' :
                      garageSubscription === 'trial' ? 'text-blue-600' : 'text-red-600'
                    }`}>
                      {garageSubscription === 'active' ? 'Active' :
                       garageSubscription === 'trial' ? 'Trial' : 'Inactive'}
                    </span>
                  </div>
                  {user.subscription && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-700">
                        {garageSubscription === 'trial' ? 'Trial Ends' : 'Renews'}
                      </span>
                      <span className="text-sm text-gray-900">
                        {formatDistanceToNow(user.subscription.end_date, { addSuffix: true })}
                      </span>
                    </div>
                  )}
                  {user.subscription_status === 'active' && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-700">Monthly Fee</span>
                      <span className="text-sm font-medium text-gray-900">{parseFloat(user.subscription?.price)} MAD</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;