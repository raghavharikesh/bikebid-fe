import React, { useEffect, useState } from 'react';
import { AlertCircle, MapPin } from 'lucide-react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

const TechnicianStep = ({ formik, technicians, selectedTechnicianId, setSelectedTechnicianId, getAvailableTimeRange, isValidWeekday, isEdit }) => {
  const [timeSlots, setTimeSlots] = useState<string[]>([]);
  const [distances, setDistances] = useState({});
  const carAddress = formik.values.address_attributes?.full_address || '';

  const calculateTechnicianDistances = (carAddress, technicians) => {
    return new Promise((resolve) => {
      if (!window.google?.maps || !carAddress || technicians.length === 0) {
        resolve({});
        return;
      }
      const service = new google.maps.DistanceMatrixService();
      const origins = [carAddress];
      const destinations = technicians
        .map(t => t.address?.full_address || '')
        .filter(Boolean);
      if (destinations.length === 0) {
        resolve({});
        return;
      }
      service.getDistanceMatrix({
        origins,
        destinations,
        travelMode: google.maps.TravelMode.DRIVING,
      }, (response, status) => {
        const newDistances = {};
        if (status === 'OK' && response.rows[0]) {
          response.rows[0].elements.forEach((element, index) => {
            const technicianId = technicians[index].id;
            if (element.status === 'OK') {
              newDistances[technicianId] = Math.round(element.distance.value / 1000);
            } else {
              newDistances[technicianId] = null;
            }
          });
        }
        resolve(newDistances);
      });
    });
  };

  useEffect(() => {
    const updateDistances = async () => {
      try {
        const newDistances = await calculateTechnicianDistances(carAddress, technicians);
        setDistances(newDistances);
      } catch (error) {
        console.error('Error calculating distances:', error);
      }
    };
    if (carAddress && technicians.length > 0) {
      updateDistances();
    } else {
      setDistances({});
    }
  }, [carAddress, technicians]);

  const handleTechnicianSelect = (technicianId) => {
    setSelectedTechnicianId(technicianId);
    formik.setFieldValue('technician_id', technicianId);
    formik.setFieldValue('inspection_date', null);
    formik.setFieldValue('inspection_start_time', '');
    formik.setFieldValue('warehouse_inspection', false);
  };

  const handleDateSelect = (date) => {
    formik.setFieldValue('inspection_date', date);
    formik.setFieldValue('inspection_start_time', '');
  };

  const handleWarehouseInspectionToggle = (e) => {
    formik.setFieldValue('warehouse_inspection', e.target.checked);
    if (e.target.checked) {
      setSelectedTechnicianId(null);
      formik.setFieldValue('technician_id', '');
      formik.setFieldValue('inspection_date', null);
      formik.setFieldValue('inspection_start_time', '');
    }
  };

  const generateTimeSlots = (technicianId, date) => {
    if (!date || !technicianId) return [];

    const timeRange = getAvailableTimeRange(technicianId, date);
    if (!timeRange) return [];

    const [startHour, startMinute] = timeRange.start.split(':').map(Number);
    const [endHour, endMinute] = timeRange.end.split(':').map(Number);

    const slots = [];
    const technician = technicians.find((t) => t.id === Number(technicianId));
    const bookedSlots = getBookedSlots(technician?.technician_bikes || [], date);

    // Start time
    let current = new Date(date);
    current.setHours(startHour, startMinute, 0, 0);

    // End time
    let end = new Date(date);
    end.setHours(endHour, endMinute, 0, 0);

    // If end < start, add 1 day to end for overnight slot
    if (end <= current) {
      end.setDate(end.getDate() + 1);
    }

    while (current < end) {
      const slotStart = new Date(current);
      const slotEnd = new Date(current.getTime() + 30 * 60 * 1000);

      // ISO strings for comparison
      const slotStartISO = slotStart.toISOString();
      const slotEndISO = slotEnd.toISOString();

      const isBooked = bookedSlots.some(
        (slot) => slot.start === slotStartISO && slot.end === slotEndISO
      );

      if (!isBooked) {
        const hours = String(slotStart.getHours()).padStart(2, '0');
        const minutes = String(slotStart.getMinutes()).padStart(2, '0');
        slots.push(`${hours}:${minutes}`);
      }

      current = slotEnd;
    }

    return slots;
  };

  const getBookedSlots = (bikes, date) => {
    const day = date instanceof Date ? new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().split('T')[0] : date;
    return bikes
      .filter(bike => bike.inspection_required && bike.inspection_start_time?.startsWith(day))
      .map(bike => ({
        start: bike.inspection_start_time,
        end: bike.inspection_end_time,
      }));
  };

  const availableTimeRange = getAvailableTimeRange(
    selectedTechnicianId,
    formik.values.inspection_date
  );

  const formatAmPm = (time) => {
    const [hourStr, minuteStr] = time.split(':');
    let hours = parseInt(hourStr, 10);
    const minutes = parseInt(minuteStr, 10);
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    const minutesStr = minutes.toString().padStart(2, '0');
    return `${hours}:${minutesStr} ${ampm}`;
  };

  const handleAddressClick = (e, technicianAddress) => {
    e.stopPropagation();
    if (!carAddress || !technicianAddress) return;
    const url = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(carAddress)}&destination=${encodeURIComponent(technicianAddress)}`;
    window.open(url, '_blank');
  };

  useEffect(() => {
    setTimeSlots(generateTimeSlots(selectedTechnicianId, formik.values.inspection_date));
  }, [selectedTechnicianId, formik.values.inspection_date]);

  useEffect(() => {
    if (technicians.length === 1 && !selectedTechnicianId && !formik.values.warehouse_inspection) {
      const technicianId = technicians[0].id.toString();
      handleTechnicianSelect(technicianId);
    }
  }, [technicians, selectedTechnicianId, formik.values.warehouse_inspection]);

  useEffect(() => {
    if (isEdit && formik.values.inspection_start_time) {
      const startTime = formik.values.inspection_start_time;
      if (!timeSlots.includes(startTime)) {
        const updatedSlots = [...timeSlots, startTime].sort((a, b) => {
          const [ah, am] = a.split(":").map(Number);
          const [bh, bm] = b.split(":").map(Number);
          return ah * 60 + am - (bh * 60 + bm);
        });
        setTimeSlots(updatedSlots);
      }
    }
  }, [isEdit, formik.values.inspection_start_time, timeSlots]);

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-6">Assign Technician</h2>
      <div className="p-4 bg-blue-50 rounded-lg">
        <div className="flex items-start space-x-3">
          <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
          <div>
            <h4 className="text-sm font-medium text-blue-800">Technician Assignment Guidelines</h4>
            <ul className="text-sm text-blue-700 mt-1 list-disc list-inside">
              <li>Select an available technician to inspect the vehicle</li>
              <li>Choose a date (Monday-Thursday) when the technician is available</li>
              <li>Select a 30-minute time slot within the technician's available hours</li>
              <li>Technician will verify the bike's condition before listing</li>
              <li>If no technicians are available, opt for warehouse inspection</li>
            </ul>
          </div>
        </div>
      </div>
      <div className="space-y-6 mt-6">
        {technicians.length === 0 ? (
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              name="warehouse_inspection"
              checked={formik.values.warehouse_inspection}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label htmlFor="warehouse_inspection" className="text-sm font-medium text-gray-700">
              Mark for Warehouse Inspection (No technicians available)
            </label>
          </div>
        ) : (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Technician *</label>
              {technicians.length === 0 ? (
                <p className="text-gray-600">No technicians available near this location.</p>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {technicians.map((technician) => {
                    const technicianFullAddress = technician.address?.full_address || '';
                    const distance = distances[technician.id] !== undefined ? distances[technician.id] : (technician.distance_km || 0);
                    return (
                      <button
                        key={technician.id}
                        type="button"
                        onClick={() => handleTechnicianSelect(technician.id.toString())}
                        className={`flex flex-col items-center p-4 rounded-lg border ${
                          selectedTechnicianId === technician.id.toString()
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        <img
                          src={technician.profile_photo_url || 'https://via.placeholder.com/96'}
                          alt={`${technician.first_name} ${technician.last_name}`}
                          className="w-24 h-24 rounded-full mb-2 object-cover"
                        />
                        <span className="text-sm font-medium text-gray-900">
                          {technician.first_name} {technician.last_name}
                        </span>
                        <span className="text-xs text-gray-600">{technician.email}</span>
                        <div
                          className="flex items-center space-x-1 mt-1 w-full justify-center cursor-pointer text-blue-500"
                          onClick={(e) => handleAddressClick(e, technicianFullAddress)}
                        >
                          <MapPin className="h-4 w-4 flex-shrink-0" />
                          <span className="text-xs text-center">{technicianFullAddress}</span>
                        </div>
                        <span className="text-xs text-gray-600 mt-1">
                          Distance: {distance} km
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
              {formik.touched.technician_id && formik.errors.technician_id && (
                <p className="text-red-500 text-sm mt-2">{formik.errors.technician_id}</p>
              )}
            </div>
            {(technicians.length === 1 || selectedTechnicianId) && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Inspection Date *</label>
                <DatePicker
                  selected={formik.values.inspection_date}
                  onChange={handleDateSelect}
                  filterDate={(date) => isValidWeekday(date, selectedTechnicianId, technicians)}
                  minDate={new Date()}
                  dateFormat="yyyy-MM-dd"
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                    formik.touched.inspection_date && formik.errors.inspection_date
                      ? 'border-red-500 focus:ring-red-500'
                      : 'border-gray-300 focus:ring-blue-500'
                  }`}
                  placeholderText="Select inspection date"
                />
                {formik.touched.inspection_date && formik.errors.inspection_date && (
                  <p className="text-red-500 text-sm mt-1">{formik.errors.inspection_date}</p>
                )}
              </div>
            )}
            {selectedTechnicianId && formik.values.inspection_date && (
              <div className="max-w-xs">
                <label className="block text-sm font-medium text-gray-700 mb-2">Inspection Start Time *</label>
                <select
                  name="inspection_start_time"
                  value={formik.values.inspection_start_time}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={`w-full px-3 py-[9px] border rounded-lg focus:outline-none focus:ring-2 ${
                    formik.touched.inspection_start_time && formik.errors.inspection_start_time
                      ? 'border-red-500 focus:ring-red-500'
                      : 'border-gray-300 focus:ring-blue-500'
                  }`}
                >
                  <option value="">Select time</option>
                  {timeSlots.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
                {formik.touched.inspection_start_time && formik.errors.inspection_start_time && (
                  <p className="text-red-500 text-sm mt-1">{formik.errors.inspection_start_time}</p>
                )}
                <p className="text-sm text-gray-600 mt-2">
                  Inspection will take 30 minutes.
                </p>
                <p className="text-sm text-gray-600 mt-2">
                  Available hours:{' '}
                  {availableTimeRange
                    ? `${formatAmPm(availableTimeRange.start)} - ${formatAmPm(availableTimeRange.end)}`
                    : 'No available hours'}
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default TechnicianStep;