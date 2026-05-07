import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';
import { RootState, AppDispatch } from '../store';
import { Review } from '../../type';
import { handleApiResponse } from '../apiStatus';
import {
  postWithToken,
} from '../../config/apiRequests';

interface ReviewState {
  isLoading: boolean;
  success: boolean;
  message: string;
  error: string | null;
  endPoints: string;
  review: any;
}

const initialState: ReviewState = {
  isLoading: false,
  success: false,
  message: '',
  error: null,
  endPoints: '',
  review: null,
};

export const reviewSlice = createSlice({
  name: 'review',
  initialState,
  reducers: {
    submitReview: (state, action: PayloadAction<{ status: number; bike: Bike }>) => {
      const { status, review } = action.payload;

      state.isLoading = false;
      state.endPoints = '/api/v1/bikes/:bike_id/reviews';

      handleApiResponse({
        state,
        status,
        payload: review,
        successMessage: 'Review successfully!',
        stateKey: 'review',
        updateState: false,
      });
    },
  },
});

export const { submitReview } = reviewSlice.actions;

export const submitReviewRequest = (id: number | string, reviewData: FormData) => async (dispatch: AppDispatch) => {
  return postWithToken(`/bikes/${id}/reviews`, reviewData, dispatch, submitReview);
};

export default reviewSlice.reducer;