import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';
import { RootState, AppDispatch } from '../../store';
import { Activity } from '../../../type';
import { handleApiResponse } from '../../apiStatus';
import { fetchWithToken } from '../../../config/apiRequests';

interface ActivityState {
  isLoading: boolean;
  success: boolean;
  message: string;
  error: string | null;
  endPoints: string;
  activities: Activity[];
  technician_activities: Activity[]; 
}

const initialState: ActivityState = {
  isLoading: false,
  success: false,
  message: '',
  error: null,
  endPoints: '',
  activities: [],
  technician_activities: [],
};

export const activitySlice = createSlice({
  name: 'activity',
  initialState,
  reducers: {
    fetchActivities: (state, action: PayloadAction<{ status: number; activity: Activity }>) => {
      const { status, ...payload } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/admin/activities';

      handleApiResponse({
        state,
        status,
        payload: payload?.payload,
        successMessage: null,
        stateKey: 'activities',
        updateState: true,
      });
    },

    fetchTechActivities: (state, action: PayloadAction<{ status: number; activity: Activity }>) => {
      const { status, ...payload } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/admin/technicians/:id/activities';

      handleApiResponse({
        state,
        status,
        payload: payload?.payload,
        successMessage: null,
        stateKey: 'techActivities',
        updateState: true,
      });
    },
  },
});

export const { 
  fetchActivities,
  fetchTechActivities,
} = activitySlice.actions;

// Async thunks
export const fetchActivitiesRequest = (page: number | string) => async (dispatch: AppDispatch) => {
  return fetchWithToken(`/admin/activities?page=${page}`, dispatch, fetchActivities);
};

export const fetchTechActivitiesRequest = (id: number | string, month: string) => async (dispatch: AppDispatch) => {
  return fetchWithToken(`/admin/technicians/${id}/activities?month=${month}`, dispatch, fetchTechActivities);
};

export default activitySlice.reducer;