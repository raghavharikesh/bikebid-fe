import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AppDispatch } from '../../store';
import { fetchWithToken } from '../../../config/apiRequests';
import { handleApiResponse } from '../../apiStatus';

interface DashboardData {
  users_count: number;
  bikes_count: number;
}

interface DashboardState {
  isLoading: boolean;
  success: boolean;
  message: string;
  error: string | null;
  endPoints: string;
  dashboardData: DashboardData | null;
}

const initialState: DashboardState = {
  isLoading: false,
  success: false,
  message: '',
  error: null,
  endPoints: '',
  dashboardData: null,
};

export const dashboardSlice = createSlice({
  name: 'dashboardAdmin',
  initialState,
  reducers: {
    fetchDashboardData: (state, action: PayloadAction<{ status: number; payload: DashboardData }>) => {
      const { status, payload } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/admin/dashboard';

      handleApiResponse({
        state,
        status,
        payload,
        successMessage: null,
        stateKey: 'dashboardData',
        updateState: true,
      });
    },
  },
});

export const { fetchDashboardData } = dashboardSlice.actions;

// Async thunk
export const getDashboardDataRequest = () => async (dispatch: AppDispatch) => {
  return fetchWithToken('/admin/dashboard', dispatch, fetchDashboardData);
};

export default dashboardSlice.reducer;
