import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';
import { RootState, AppDispatch } from '../store';
import { Bike } from '../../type';
import { handleApiResponse } from '../apiStatus';
import {
  fetchWithToken,
} from '../../config/apiRequests';

interface TechnicianState {
  isLoading: boolean;
  success: boolean;
  message: string;
  error: string | null;
  endPoints: string;
  technicianBikeListing: Bike[];
}

const initialState: TechnicianState = {
  isLoading: false,
  success: false,
  message: '',
  error: null,
  endPoints: '',
  technicianBikeListing: [],
};

export const technicianSlice = createSlice({
  name: 'technician',
  initialState,
  reducers: {
    fetchTechnicianlisting: (state, action: PayloadAction<{ status: number; bike: Bike }>) => {
      const { status, ...payload } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/technicians/mylistings';

      handleApiResponse({
        state,
        status,
        payload: payload?.payload,
        successMessage: null,
        stateKey: 'technicianBikeListing',
        updateState: true,
      });
    },
  },
});

export const { fetchTechnicianlisting } = technicianSlice.actions;

// Async thunks
export const getTechnicianlistingRequest = () => async (dispatch: AppDispatch) => {
  return fetchWithToken('/technicians/mylistings', dispatch, fetchTechnicianlisting);
};

export default technicianSlice.reducer;