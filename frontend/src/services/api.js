import axios from 'axios';

// withCredentials so the httpOnly auth cookie set by the backend is sent
// on every request — the frontend never touches the token directly.
export const api = axios.create({
  baseURL: '/api',
  withCredentials: true
});

// Normalize error messages so components can just read err.message.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message = err.response?.data?.error || err.message || 'Something went wrong.';
    return Promise.reject(new Error(message));
  }
);
