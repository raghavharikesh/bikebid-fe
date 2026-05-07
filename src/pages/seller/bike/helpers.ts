const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const isValidTimeRange = (startTime, day, technicianId, technicians) => {
  if (!startTime || !day || !technicianId) return false;
  const technician = technicians.find((t) => t.id === Number(technicianId));
  if (!technician) return false;
  const dayTimeSlots = technician.time_slots?.filter(
    (slot) => slot.day.toLowerCase() === day.toLowerCase() && !slot._destroy
  ) || [];
  if (!dayTimeSlots.length) return false;
  const selectedStartDateTime = new Date(`2000-01-01T${startTime}:00.000Z`);
  const selectedEndDateTime = new Date(selectedStartDateTime.getTime() + 30 * 60 * 1000);
  const selectedStartMinutes = selectedStartDateTime.getUTCHours() * 60 + selectedStartDateTime.getUTCMinutes();
  const selectedEndMinutes = selectedEndDateTime.getUTCHours() * 60 + selectedEndDateTime.getUTCMinutes();
  return dayTimeSlots.some((slot) => {
    const startDateTime = new Date(slot.start_time);
    const endDateTime = new Date(slot.end_time);
    const startMinutes = startDateTime.getUTCHours() * 60 + startDateTime.getUTCMinutes();
    const endMinutes = endDateTime.getUTCHours() * 60 + endDateTime.getUTCMinutes();
    return selectedStartMinutes >= startMinutes && selectedEndMinutes <= endMinutes;
  });
};

export const isValidWeekday = (date, technicianId, technicians) => {
  const dayName = getWeekdayName(date).toLowerCase();
  if (!weekdays.map((d) => d.toLowerCase()).includes(dayName)) return false;
  const technician = technicians.find((t) => t.id === Number(technicianId));
  if (!technician) return false;
  return technician.time_slots?.some(
    (slot) => slot.day.toLowerCase() === dayName && !slot._destroy
  ) || false;
};

export const getWeekdayName = (date) => {
  return date.toLocaleString('en-US', { weekday: 'long' });
};