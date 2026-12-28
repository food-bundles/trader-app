/* eslint-disable @typescript-eslint/no-unused-vars */
// Frontend Auth Service - Token-Based

import { ICreateFarmerData, ICreateRestaurantData, ILoginData } from "@/lib/types";
import createAxiosClient, { setToken, removeToken } from "../hooks/axiosClient";
import { askSecondCode } from "@/components/second-code-dialog";
import { signInWithSecondCode } from "@/lib/second-code";

export const authService = {
  login: async (loginData: ILoginData) => { 
    const axiosClient = createAxiosClient();
    const response = await signInWithSecondCode(
      (code) => axiosClient.post("/login", { ...loginData, ...code }),
      askSecondCode,
    );

    if (response.data.success && response.data.token) {
      if (typeof window !== "undefined") {
        setToken(response.data.token);  

        const user = response.data.user || response.data.data?.user;
        if (user) {
          localStorage.setItem("user", JSON.stringify(user));
          if (user.role) {
            document.cookie = `user-role=${user.role}; path=/; max-age=86400; samesite=lax`;
          }
        }
      }
    }

    return response.data;
  },

  registerFarmer: async (farmerData: ICreateFarmerData) => {
    const axiosClient = createAxiosClient();
    const response = await axiosClient.post("/farmers", farmerData);
    return response.data;
  },

  registerRestaurant: async (restaurantData: ICreateRestaurantData) => {
    const axiosClient = createAxiosClient();
    const response = await axiosClient.post("/restaurants", restaurantData);
    return response.data;
  },
  registerRestaurantByAdmin: async (restaurantData: ICreateRestaurantData) => {
    const axiosClient = createAxiosClient();
    const response = await axiosClient.post("/admin/create", restaurantData);
    return response.data;
  },

  verifyRestaurant: async (phone: string, otp: string) => {
    const axiosClient = createAxiosClient();
    const response = await axiosClient.post("/restaurants/verify", {
      phone,
      otp,
    });
    return response.data;
  },

  acceptAgreement: async (identifier: string) => {
    const axiosClient = createAxiosClient();
    const response = await axiosClient.post("/restaurants/accept", {
      identifier,
    });
    return response.data;
  },

  resendOTP: async (phone: string) => {
    const axiosClient = createAxiosClient();
    const response = await axiosClient.post("/restaurants/resend-otp", {
      phone,
    });
    return response.data;
  },

  getCurrentUser: async () => {
    try {
      const axiosClient = createAxiosClient();
      const response = await axiosClient.get("/me");
      return response.data;
    } catch (error) {
      console.warn("getCurrentUser failed, user may not be authenticated");
      return null;
    }
  },

  logout: async () => {
    removeToken();
    if (typeof window !== "undefined") {
      document.cookie = "user-role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
      document.cookie = "user-type=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
      localStorage.removeItem("user");
      localStorage.removeItem("restaurantId");
    }
    return { success: true, message: "Logged out successfully" };
  },

  healthCheck: async () => {
    const axiosClient = createAxiosClient();
    const response = await axiosClient.get("/health");
    return response.data;
  },

  forgotPassword: async (email: string) => {
    const axiosClient = createAxiosClient();
    const response = await axiosClient.post("/forgot-password", { email });
    return response.data;
  },

  resetPassword: async (token: string, newPassword: string) => {
    const axiosClient = createAxiosClient();
    const response = await axiosClient.post("/reset-password", {
      token,
      newPassword,
    });
    return response.data;
  },
};
