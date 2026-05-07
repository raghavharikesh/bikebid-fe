import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';
import { RootState, AppDispatch } from '../store';
import { Like } from '../../type';
import { handleApiResponse } from '../apiStatus';
import {
  postWithToken,
  deleteWithToken,
} from '../../config/apiRequests';

interface LikeState {
  isLoading: boolean;
  success: boolean;
  message: string;
  error: string | null;
  endPoints: string;
  like: any;
}

const initialState: LikeState = {
  isLoading: false,
  success: false,
  message: '',
  error: null,
  endPoints: '',
  like: null,
};

export const likeSlice = createSlice({
  name: 'like',
  initialState,
  reducers: {
    likeCar: (state, action: PayloadAction<{ status: number; bike: Bike }>) => {
      const { status, like } = action.payload;

      state.isLoading = false;
      state.endPoints = `api/v1/bikes/:id/like`;

      handleApiResponse({
        state,
        status,
        payload: like,
        successMessage: 'Like successfully!',
        stateKey: 'like',
        updateState: false,
      });
    },

    dislikeCar: (state, action: PayloadAction<{ status: number; bike: Bike }>) => {
      const { status, like } = action.payload;

      state.isLoading = false;
      state.endPoints = `api/v1/bikes/:id/like`;

      handleApiResponse({
        state,
        status,
        payload: null,
        successMessage: 'Unlike successfully!',
        stateKey: 'like',
        updateState: false,
      });
    },
  },
});

export const { likeCar, dislikeCar } = likeSlice.actions;

// Async thunks
export const likeBikeRequest = (id: string) => async (dispatch: AppDispatch) => {
  return postWithToken(`/bikes/${id}/like`, {}, dispatch, likeCar);
};

export const dislikeBikeRequest = (id: string) => async (dispatch: AppDispatch) => {
  return deleteWithToken(`/bikes/${id}/like`, dispatch, dislikeCar);
};

export default likeSlice.reducer;