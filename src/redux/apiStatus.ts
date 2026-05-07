import { toast } from 'react-toastify';

interface ApiResponseHandlerOptions<T> {
  state: any;
  status?: number;
  payload?: T;
  successMessage?: string;
  stateKey?: string;
  updateState?: boolean;
}

export const handleApiResponse = <T>({
  state,
  status,
  payload,
  successMessage,
  stateKey,
  updateState,
}: ApiResponseHandlerOptions<T>) => {
  switch (status) {
    case 200:
    case 201:
      state.success = true;
      state.message = successMessage;
      state.error = null;
      if (updateState && payload) {
        state[stateKey] = payload;
      }
      if (successMessage ){
        toast.success(state.message);
      }
      break;
    case 204:
      state.success = true;
      state.message = successMessage ? successMessage : 'The request was successful, but there is no content to display.';
      state.error = null;
      toast.info(state.message);
      break;
    case 400:
      state.success = false;
      state.message = 'Your request couldn’t be understood. Please check your input.';
      state.error = 'Bad Request';
      toast.error(state.message);
      break;
    case 401:
      state.success = false;
      state.message = successMessage ? successMessage : 'You need to log in to continue.';
      state.error = 'Unauthorized';
      toast.error(state.message);
      break;
    case 403:
      state.success = false;
      state.message = successMessage ? successMessage : 'You do not have permission to perform this action.';
      state.error = 'Access Denied';
      toast.error(state.message);
      break;
    case 404:
      state.success = false;
      state.message = successMessage ? successMessage : 'The resource you’re looking for could not be found.';
      state.error = 'Not Found';
      toast.error(state.message);
      break;
    case 422:
      state.success = false;
      state.message = successMessage ? successMessage : 'Some of the provided information is invalid. Please check and try again.';
      state.error = 'Unprocessable Entity';
      toast.error(state.message);
      break;
    case 500:
      state.success = false;
      state.message = 'Oops! Something went wrong on our end. Please try again later.';
      state.error = 'Internal Server Error';
      toast.error(state.message);
      break;
    default:
      state.success = false;
      state.message = 'An unexpected error occurred. Please try again.';
      state.error = 'Unknown Error';
      toast.error(state.message);
      break;
  }
};








// import { toast } from 'react-toastify';

// export const handleApiResponse = ({
//   state,
//   status,
//   payload,
//   successMessage,
//   stateKey,
//   updateState,
// }) => {
//   switch (status) {
//     case 200:
//     case 201:
//       state.success = true;
//       state.message = successMessage;
//       state.error = null;
//       if (updateState && payload) {
//         state[stateKey] = payload;
//       }
//       if (successMessage) toast.success(state.message);
//       break;

//     case 204:
//       state.success = true;
//       state.message =
//         successMessage ||
//         'The request was successful, but there is no content to display.';
//       state.error = null;
//       toast.info(state.message);
//       break;

//     case 400:
//       state.success = false;
//       state.message = 'Your request couldn’t be understood. Check your input.';
//       state.error = 'Bad Request';
//       toast.error(state.message);
//       break;

//     case 401:
//       state.success = false;
//       state.message = successMessage || 'You need to log in to continue.';
//       state.error = 'Unauthorized';
//       toast.error(state.message);
//       break;

//     case 403:
//       state.success = false;
//       state.message =
//         successMessage || 'You do not have permission for this action.';
//       state.error = 'Access Denied';
//       toast.error(state.message);
//       break;

//     case 404:
//       state.success = false;
//       state.message =
//         successMessage || 'The resource you’re looking for was not found.';
//       state.error = 'Not Found';
//       toast.error(state.message);
//       break;

//     case 422:
//       state.success = false;
//       state.message =
//         successMessage ||
//         'Some information is invalid. Please check and try again.';
//       state.error = 'Unprocessable Entity';
//       toast.error(state.message);
//       break;

//     case 500:
//       state.success = false;
//       state.message =
//         'Oops! Something went wrong on our end. Try again later.';
//       state.error = 'Internal Server Error';
//       toast.error(state.message);
//       break;

//     default:
//       state.success = false;
//       state.message = 'An unexpected error occurred.';
//       state.error = 'Unknown Error';
//       toast.error(state.message);
//   }
// };
