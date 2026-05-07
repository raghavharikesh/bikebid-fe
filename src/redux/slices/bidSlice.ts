import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';
import { RootState, AppDispatch } from '../store';
import { Bid } from '../../type';
import { handleApiResponse } from '../apiStatus';
import {
  postWithToken,
  deleteWithToken,
} from '../../config/apiRequests';

interface BidState {
  isLoading: boolean;
  success: boolean;
  message: string;
  error: string | null;
  endPoints: string;
  bid: any;
}

const initialState: BidState = {
  isLoading: false,
  success: false,
  message: '',
  error: null,
  endPoints: '',
  bid: null,
};

export const bidSlice = createSlice({
  name: 'bid',
  initialState,
  reducers: {
    createBid: (state, action: PayloadAction<{ status: number; bid: Bid }>) => {
      const { status, bid, message } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/bikes/:bike_id/bids';

      handleApiResponse({
        state,
        status,
        payload: bid,
        successMessage: message,
        stateKey: 'bid',
        updateState: false,
      });
    },

    acceptBid: (state, action: PayloadAction<{ status: number; bid: Bid }>) => {
      const { status, message } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/bikes/:bike_id/bids/:id/accept';

      handleApiResponse({
        state,
        status,
        payload: null,
        successMessage: message,
        stateKey: '',
        updateState: false,
      });
    },

    rejectBid: (state, action: PayloadAction<{ status: number; bid: Bid }>) => {
      const { status, message } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/bikes/:bike_id/bids/:id/reject';

      handleApiResponse({
        state,
        status,
        payload: null,
        successMessage: message,
        stateKey: '',
        updateState: false,
      });
    },

    cancelBid: (state, action: PayloadAction<{ status: number; message: string }>) => {
      const { status, message } = action.payload;

      state.isLoading = false;
      state.endPoints = 'api/v1/bikes/:bike_id/bids/:id';

      handleApiResponse({
        state,
        status,
        payload: null,
        successMessage: 'Bid cancelled successfully!',
        stateKey: 'bid',
        updateState: false,
      });
    },
  },
});

export const { createBid, acceptBid, cancelBid, rejectBid } = bidSlice.actions;

// Async thunks
export const placeBidRequest = (id: string, amount: number | string) => async (dispatch: AppDispatch) => {
  return postWithToken(`/bikes/${id}/bids`, {bid: {amount: amount}}, dispatch, createBid);
};

export const cancelBidRequest = (id: string, bidId: string) => async (dispatch: AppDispatch) => {
  return deleteWithToken(`/bikes/${id}/bids/${bidId}`, dispatch, cancelBid);
};

export const acceptBidRequest = (id: string, bidId: string) => async (dispatch: AppDispatch) => {
  return postWithToken(`/bikes/${id}/bids/${bidId}/accept`, {}, dispatch, acceptBid);
};

export const rejectBidRequest = (id: string, bidId: string) => async (dispatch: AppDispatch) => {
  return postWithToken(`/bikes/${id}/bids/${bidId}/reject`, {}, dispatch, rejectBid);
};

export default bidSlice.reducer;