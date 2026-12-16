import axios from "axios";
import { getStoredNetwork } from "@/lib/client-storage";
import { SESSION_EXPIRED_EVENT } from "@/modules/auth/services/session.service";

const ENV =
  process.env.NEXT_PUBLIC_ENV === "PROD"
    ? process.env.NEXT_PUBLIC_API_URL_PROD
    : process.env.NEXT_PUBLIC_ENV === "DEV"
      ? process.env.NEXT_PUBLIC_API_URL_DEV
      : process.env.NEXT_PUBLIC_API_URL_LOCAL;

const isServer = typeof window === "undefined";

const http = axios.create({
  baseURL: isServer ? ENV : "/api/proxy",
  timeout: 60000,
  headers: {
    "Content-Type": "application/json",
  },
});

if (!isServer) {
  http.interceptors.request.use((config) => {
    config.headers.set("x-network", getStoredNetwork());
    return config;
  });

  http.interceptors.response.use(undefined, (error) => {
    if (
      error?.response?.status === 401 &&
      error.response.data?.code === "SESSION_REQUIRED"
    ) {
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }
    return Promise.reject(error);
  });
}

export default http;
