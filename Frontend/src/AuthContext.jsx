import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import {
  onAuthStateChanged,
  signOut
} from "firebase/auth";

import { doc, getDoc } from "firebase/firestore";

import { auth, db } from "./firebase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

  const [user, setUser] = useState(null);
  const [role, setRole] = useState("staff");
  const [loading, setLoading] = useState(true);

  // Firebase Authentication Status Check
  useEffect(() => {

    const unsubscribe = onAuthStateChanged(
      auth,
      async (currentUser) => {

        let userRole = "staff";

        // Firestore se role padhein (na mile to staff)
        if (currentUser) {
          try {
            const snap = await getDoc(doc(db, "users", currentUser.uid));
            if (snap.exists() && snap.data().role === "admin") {
              userRole = "admin";
            }
          } catch (err) {
            console.error("Role load error:", err);
          }
        }

        setRole(userRole);
        setUser(currentUser);
        setLoading(false);
      },
      (error) => {
        console.error("Authentication Error:", error);
        setUser(null);
        setRole("staff");
        setLoading(false);
      }
    );

    return () => unsubscribe();

  }, []);

  // Logout Function
  const logout = async () => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAdmin: role === "admin",
        logout,
        loading
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Custom Hook
export const useAuth = () => {

  const context = useContext(AuthContext);

  if (context === null) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
};