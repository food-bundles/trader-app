/* eslint-disable @typescript-eslint/no-explicit-any */
// Frontend Axios Client - Cookie-Based
import axios, { AxiosInstance, AxiosError, AxiosResponse } from "axios";

const getToken = (): string | null => {
  if (typeof window !== "undefined") {
    // First check localStorage
    const localToken = localStorage.getItem("auth-token");
    if (localToken) {
      return localToken;
    }
    
    // Fallback to cookies
    const cookies = document.cookie.split(";");
    for (const cookie of cookies) {
      const [name, value] = cookie.trim().split("=");
      if (name === "auth-token") {
        return decodeURIComponent(value);
      }
    }
  }
  return null;
};

const setToken = (token: string): void => {
  if (typeof window !== "undefined") {
    const isProduction = process.env.NODE_ENV === "production";
    const secureAttribute = isProduction ? "secure;" : "";
    document.cookie = `auth-token=${encodeURIComponent(
      token
    )}; path=/; max-age=86400; ${secureAttribute} samesite=lax`;
    
    // Also save to localStorage
    localStorage.setItem("auth-token", token);
  }
};

const removeToken = (): void => {
  if (typeof window !== "undefined") {
    const isProduction = process.env.NODE_ENV === "production";
    const secureAttribute = isProduction ? "secure;" : "";
    document.cookie = `auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; ${secureAttribute} samesite=lax`;
    
    localStorage.removeItem("auth-token");
    
    const loginUrl = process.env.NEXT_PUBLIC_TRADER_APP_URL as string;
    window.location.href = loginUrl;
  }
};

const createAxiosClient = (): AxiosInstance => {
  const axiosClient = axios.create({
    baseURL: process.env.NEXT_PUBLIC_BACKEND_URL,
    timeout: 50000,
    headers: {
      "Content-Type": "application/json",
    },
    withCredentials: false,
  });

  axiosClient.interceptors.request.use(
    (config: any) => {
      const token = getToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error:any) => {
      return Promise.reject(error);
    }
  );

  axiosClient.interceptors.response.use(
    (response: AxiosResponse) => response,
    (error: AxiosError) => {
      // If 401 Unauthorized, clear token and redirect to login
      if (error.response?.status === 401) {
        removeToken();
      }
      return Promise.reject(error);
    }
  );

  return axiosClient;
};

export { getToken, setToken, removeToken };
export default createAxiosClient;
