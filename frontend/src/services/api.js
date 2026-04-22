/**
 * =============================================
 * Axios API Client — services/api.js
 * =============================================
 *
 * Creates a pre-configured Axios instance (apiClient) that:
 *   - Points to the backend at http://localhost:5000/api/v1
 *   - Automatically attaches the JWT token from localStorage
 *     to every request via a request interceptor
 *   - Catches 401 Unauthorized responses and redirects to /login
 *     via a response interceptor
 *
 * All API calls in the app should use this apiClient instance.
 */

import axios from 'axios';

/* ----- Create the axios instance with the backend base URL ----- */
const apiClient = axios.create({
  baseURL: 'http://localhost:5000/api/v1',
  headers: {
    'Content-Type': 'application/json'
  }
});

/* =============================================
 * Request Interceptor
 * Attaches the saved JWT token to every outgoing request.
 * ============================================= */
apiClient.interceptors.request.use(
  (requestConfig) => {
    /* ----- Read the auth token from localStorage ----- */
    const savedAuthToken = localStorage.getItem('token');

    /* ----- If a token exists, attach it as a Bearer token ----- */
    if (savedAuthToken) {
      requestConfig.headers.Authorization = `Bearer ${savedAuthToken}`;
    }

    return requestConfig;
  },
  (requestError) => {
    /* ----- Reject the promise if the request setup fails ----- */
    return Promise.reject(requestError);
  }
);

/* =============================================
 * Response Interceptor
 * Catches 401 errors and redirects to /login.
 * ============================================= */
apiClient.interceptors.response.use(
  (successResponse) => {
    /* ----- Pass through successful responses unchanged ----- */
    return successResponse;
  },
  (responseError) => {
    /* ----- Check if the error is a 401 Unauthorized ----- */
    const unauthorizedError = responseError.response?.status === 401;

    if (unauthorizedError) {
      /* ----- Clear all auth data from localStorage ----- */
      localStorage.removeItem('token');
      localStorage.removeItem('user');

      /* ----- Redirect to the login page ----- */
      window.location.href = '/login';
    }

    /* ----- Reject so individual catch blocks can also handle it ----- */
    return Promise.reject(responseError);
  }
);

export default apiClient;
