import { axiosInstance } from '@/config/axiosInstance';
import { AxiosResponse } from 'axios';

// ===== TYPES ===== //
type Params = Record<string, any>;
type Body = Record<string, any>;

type DispatchFunction = (arg: any) => void;
type ActionFunction = (payload: any) => any;

// ===== GENERIC REQUESTS ===== //

export const postRequest = async (
  endPoint: string,
  body: Body
): Promise<AxiosResponse | undefined> => {
  try {
    const response = await axiosInstance.post(endPoint, body);
    return response;
  } catch (error: any) {
    return handleError(error);
  }
};

export const getRequest = async <T = any>(
  endPoint: string,
  params?: Params
): Promise<AxiosResponse<T> | undefined> => {
  try {
    const response = await axiosInstance.get<T>(endPoint, {
      params: params ?? {},
    });
    return response;
  } catch (error: any) {
    return handleError(error);
  }
};

export const putRequest = async (
  endPoint: string,
  body: Body
): Promise<AxiosResponse | undefined> => {
  try {
    const response = await axiosInstance.put(endPoint, body);
    return response;
  } catch (error: any) {
    return handleError(error);
  }
};

// export const patchRequest = async (
//   endPoint: string,
//   body: Body
// ): Promise<AxiosResponse | undefined> => {
//   try {
//     const response = await axiosInstance.patch(endPoint, body);
//     return response;
//   } catch (error: any) {
//     return handleError(error);
//   }
// };

export const patchRequest = async (
  endPoint: string,
  body: Body
): Promise<AxiosResponse | undefined> => {
  try {
    const isFormData = body instanceof FormData;
    const response = await axiosInstance.patch(endPoint, body, {
      headers: isFormData ? {} : { 'Content-Type': 'application/json' },
    });
    return response;
  } catch (error: any) {
    return handleError(error);
  }
};

export const deleteRequest = async (
  endPoint: string
): Promise<AxiosResponse | undefined> => {
  try {
    const response = await axiosInstance.delete(endPoint);
    return response;
  } catch (error: any) {
    return handleError(error);
  }
};

// ===== ERROR HANDLING ===== //

const handleError = (error: any): AxiosResponse | undefined => {
  const status = error?.response?.status;

  if (status === 500) {
    const res = error.response;
    res.data = {
      errors: {
        server: ['Internal Server Error'],
      },
    };
    return res;
  }

  return error.response;
};

// ===== WRAPPERS (NO MANUAL TOKEN NEEDED) ===== //

export const fetchWithToken = (
  path: string,
  dispatch: DispatchFunction,
  action: ActionFunction
): Promise<any> => {
  return getRequest(path).then((res) => {
    if (res?.data) dispatch(action({ status: res.status, payload: res.data }));
    return res?.data;
  });
};

export const postWithToken = (
  path: string,
  data: Body,
  dispatch: DispatchFunction,
  action: ActionFunction
): Promise<any> => {
  return postRequest(path, data).then((res) => {
    if (res?.data) dispatch(action({ status: res.status, ...res.data }));
    return res?.data;
  });
};

export const patchWithToken = (
  path: string,
  data: Body,
  dispatch: DispatchFunction,
  action: ActionFunction
): Promise<any> => {
  return patchRequest(path, data).then((res) => {
    if (res?.data) dispatch(action({ status: res.status, ...res.data }));
    return res?.data;
  });
};

export const deleteWithToken = (
  path: string,
  dispatch: DispatchFunction,
  action: ActionFunction
): Promise<any> => {
  return deleteRequest(path).then((res) => {
    if (res?.data) dispatch(action({ status: res.status, ...res.data }));
    return res?.data;
  });
};












// import { axiosInstance } from "@/config/axiosInstance";

// // ========== GENERIC REQUESTS ========== //

// export const postRequest = async (endPoint, body) => {
//   try {
//     const response = await axiosInstance.post(endPoint, body);
//     return response;
//   } catch (error) {
//     return handleError(error);
//   }
// };

// export const getRequest = async (endPoint, params = {}) => {
//   try {
//     const response = await axiosInstance.get(endPoint, { params });
//     return response;
//   } catch (error) {
//     return handleError(error);
//   }
// };

// export const putRequest = async (endPoint, body) => {
//   try {
//     const response = await axiosInstance.put(endPoint, body);
//     return response;
//   } catch (error) {
//     return handleError(error);
//   }
// };

// // Supports FormData also
// export const patchRequest = async (endPoint, body) => {
//   try {
//     const isFormData = body instanceof FormData;

//     const response = await axiosInstance.patch(endPoint, body, {
//       headers: isFormData ? {} : { "Content-Type": "application/json" },
//     });

//     return response;
//   } catch (error) {
//     return handleError(error);
//   }
// };

// export const deleteRequest = async (endPoint) => {
//   try {
//     const response = await axiosInstance.delete(endPoint);
//     return response;
//   } catch (error) {
//     return handleError(error);
//   }
// };

// // ========== ERROR HANDLING ========== //

// const handleError = (error) => {
//   const status = error?.response?.status;

//   if (status === 500) {
//     const res = error.response;
//     res.data = {
//       errors: {
//         server: ["Internal Server Error"],
//       },
//     };
//     return res;
//   }

//   return error.response;
// };

// // ========== TOKEN WRAPPERS (AUTO DISPATCH) ========== //

// export const fetchWithToken = (path, dispatch, action) => {
//   return getRequest(path).then((res) => {
//     if (res?.data) {
//       dispatch(action({ status: res.status, payload: res.data }));
//     }
//     return res?.data;
//   });
// };

// export const postWithToken = (path, data, dispatch, action) => {
//   return postRequest(path, data).then((res) => {
//     if (res?.data) {
//       dispatch(action({ status: res.status, ...res.data }));
//     }
//     return res?.data;
//   });
// };

// export const patchWithToken = (path, data, dispatch, action) => {
//   return patchRequest(path, data).then((res) => {
//     if (res?.data) {
//       dispatch(action({ status: res.status, ...res.data }));
//     }
//     return res?.data;
//   });
// };

// export const deleteWithToken = (path, dispatch, action) => {
//   return deleteRequest(path).then((res) => {
//     if (res?.data) {
//       dispatch(action({ status: res.status, ...res.data }));
//     }
//     return res?.data;
//   });
// };
