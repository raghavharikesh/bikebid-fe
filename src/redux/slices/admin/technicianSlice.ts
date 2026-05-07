import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';
import { RootState, AppDispatch } from '../../store';
import { User } from '../../../type';
import { handleApiResponse } from '../../apiStatus';
import { fetchWithToken } from '../../../config/apiRequests';

interface TechnicianState {
  isLoading: boolean;
  success: boolean;
  message: string;
  error: string | null;
  endPoints: string;
  techniciansList: User[] | null;
}

const initialState: TechnicianState = {
  isLoading: false,
  success: false,
  message: '',
  error: null,
  endPoints: '',
  techniciansList: null,
};

export const technicianSlice = createSlice({
  name: 'technician',
  initialState,
  reducers: {
    fetchTechnicianList: (state, action: PayloadAction<{ status: number; technician: User }>) => {
      const { status, ...payload } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/admin/technicians';

      handleApiResponse({
        state,
        status,
        payload: payload?.payload,
        successMessage: null,
        stateKey: 'techniciansList',
        updateState: true,
      });
    },
  },
});

export const { 
  fetchTechnicianList,
} = technicianSlice.actions;

// Async thunks
export const fetchTechniciansRequest = () => async (dispatch: AppDispatch) => {
  return fetchWithToken('/admin/technicians', dispatch, fetchTechnicianList);
};

export default technicianSlice.reducer;