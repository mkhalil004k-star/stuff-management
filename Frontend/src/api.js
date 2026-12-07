
import { auth } from "./firebase";
import { signOut } from "firebase/auth";

// Get Firebase Token
export const getToken = async () => {
  const user = auth.currentUser;

  if (!user) return null;

  return await user.getIdToken();
};

// Logout User
export const logoutUser = async () => {
  await signOut(auth);
  window.location.href = "/login";
};

// Error Message
export const errMsg = (err) => {
  return err.message || "Kuch masla hua, dobara try karo";
};
