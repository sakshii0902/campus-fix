import axios from 'axios';

// All requests go through this instance, so the base URL lives in one place.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

// Turns any axios error into a message that is safe to show the user.
export const getErrorMessage = (err) => {
  const data = err.response?.data;
  if (data?.errors?.length) return data.errors.map((e) => e.message).join('. ');
  if (data?.message) return data.message;
  if (err.request) return 'Cannot reach the server. Is the backend running?';
  return 'Something went wrong';
};

// Only admin requests carry the secret key.
export const adminConfig = (key) => ({ headers: { 'x-admin-key': key } });

export default api;
