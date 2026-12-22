import axios, { AxiosInstance, AxiosError } from 'axios';
import { toast } from 'react-toastify';

import { Token } from './utils';

const BACKEND_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';
const REQUEST_TIMEOUT = 5000;

type ApiErrorResponse = {
  error?: string;
};

export const createAPI = (): AxiosInstance => {
  const api = axios.create({
    baseURL: BACKEND_URL,
    timeout: REQUEST_TIMEOUT,
  });

  api.interceptors.request.use(
    (config) => {
      const token = Token.get();

      if (token) {
        config.headers = Object.assign(config.headers ?? {}, {
          Authorization: `Bearer ${token}`,
        });
      }

      return config;
    }
  );

  api.interceptors.response.use(
    (response) => response,
    (error: AxiosError<ApiErrorResponse>) => {
      toast.dismiss();
      toast.warn(error.response?.data?.error || error.message);

      return Promise.reject(error);
    }
  );

  return api;
};
