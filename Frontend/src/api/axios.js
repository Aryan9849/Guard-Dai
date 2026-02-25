import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:4000",
  withCredentials: true,
});

export const setToken = (token) => {
  if (token) localStorage.setItem("token", token);
};

export const getToken = () => localStorage.getItem("token");
export const removeToken = () => localStorage.removeItem("token");

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401/403 globally by signaling context (do NOT remove localStorage here)
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error.response?.status;
    if (status === 401 || status === 403) {
      console.warn("[axios] Unauthorized request detected");
    }
    return Promise.reject(error);
  }
);

export default api;