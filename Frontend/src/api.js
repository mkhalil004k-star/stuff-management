import axios from "axios";
import { signOut } from "firebase/auth";
import { auth } from "./firebase";

const api = axios.create({
  baseURL: `${import.meta.env.VITE_beckend_base_URL || "http://localhost:5000"}/api`,
});

// har request mein Firebase token lagao (Firebase khud refresh karta rehta hai)
api.interceptors.request.use(async (config) => {
  const token = await auth.currentUser?.getIdToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// token ghalat ho to logout karke login par bhejo
api.interceptors.response.use(
  (res) => res,
  async (err) => {
    if (err.response?.status === 401 && auth.currentUser) {
      await signOut(auth);
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

// error ka message nikalne ke liye
export const errMsg = (err) =>
  err.response?.data?.message || "Kuch masla hua, dobara try karo";

export default api;