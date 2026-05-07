import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';
import { RootState, AppDispatch } from '../store';
import { Question } from '../../type';
import { handleApiResponse } from '../apiStatus';
import {
  postWithToken,
  patchWithToken,
} from '../../config/apiRequests';

interface QuestionState {
  isLoading: boolean;
  success: boolean;
  message: string;
  error: string | null;
  endPoints: string;
  question: any;
}

const initialState: QuestionState = {
  isLoading: false,
  success: false,
  message: '',
  error: null,
  endPoints: '',
  question: null,
};

export const questionSlice = createSlice({
  name: 'question',
  initialState,
  reducers: {
    askQuestion: (state, action: PayloadAction<{ status: number; question: Question }>) => {
      const { status, question, message } = action.payload;

      state.isLoading = false;
      state.endPoints = '/api/v1/bikes/:bike_id/bike_questions';

      handleApiResponse({
        state,
        status,
        payload: question,
        successMessage: message,
        stateKey: 'question',
        updateState: false,
      });
    },

    answerQuestion: (state, action: PayloadAction<{ status: number; question: string }>) => {
      const { status, question } = action.payload;

      state.isLoading = false;
      state.endPoints = '/api/v1/bikes/:bike_id/bike_questions/:id';

      handleApiResponse({
        state,
        status,
        payload: null,
        successMessage: 'Answered successfully!',
        stateKey: 'question',
        updateState: false,
      });
    },
  },
});

export const { askQuestion, answerQuestion } = questionSlice.actions;

// Async thunks
export const askQuestionRequest = (id: string, content: string) => async (dispatch: AppDispatch) => {
  return postWithToken(`/bikes/${id}/bike_questions`, {bike_question: {content: content}}, dispatch, askQuestion);
};

export const answerQuestionRequest = (id: string, QuestionId: number | string, answer: string) => async (dispatch: AppDispatch) =>{
  return patchWithToken(`/bikes/${id}/bike_questions/${QuestionId}`, {bike_question: {answer: answer}}, dispatch, answerQuestion);
};

export default questionSlice.reducer;