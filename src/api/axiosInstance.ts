import axios from "axios";
import type { AxiosInstance, InternalAxiosRequestConfig } from "axios";

const axiosInstance: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL, // http://localhost:3000/api/v1 (from .env)
  headers: {
    "Content-Type": "application/json",
  },
});

// Add the login token to every request.
axiosInstance.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// If the token has expired (401), sign out and go to the login page.
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginCall = error.config?.url === "/auth/login";

    if (error.response?.status === 401 && !isLoginCall) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }

    return Promise.reject(error);
  },
);

export default axiosInstance;
