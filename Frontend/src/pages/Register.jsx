import { useState } from "react";

import {
  createUserWithEmailAndPassword,
  updateProfile
} from "firebase/auth";

import {
  doc,
  setDoc,
  serverTimestamp
} from "firebase/firestore";

import { useNavigate, Link } from "react-router-dom";

import { Eye, EyeOff, Loader2 } from "lucide-react";

import { auth, db } from "../firebase";


const errorText = (code) => {
  switch (code) {
    case "auth/email-already-in-use":
      return "This email is already registered";

    case "auth/invalid-email":
      return "Please enter a valid email address";

    case "auth/weak-password":
      return "Password must be at least 6 characters";

    case "auth/network-request-failed":
      return "Please check your internet connection";

    case "permission-denied":
      return "Firestore permission denied. Please check the rules";

    default:
      return "Could not register, please try again";
  }
};


const inputClass =
  "w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20";


export default function Register() {

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();


  const handleSubmit = async (e) => {

    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);

    try {

      // 1. Create Firebase Authentication account

      const cred = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );


      // 2. Update user profile

      await updateProfile(cred.user, {
        displayName: name.trim()
      });


      // 3. Save user information in Firestore
      //    (new users are always "staff", admin is set from the Console)

      await setDoc(
        doc(db, "users", cred.user.uid),
        {
          name: name.trim(),
          email: email.trim(),
          role: "staff",
          createdAt: serverTimestamp()
        }
      );


      // 4. Navigate to dashboard

      navigate("/dashboard");


    } catch (err) {

      console.error("Registration Error:", err);

      setError(errorText(err.code));

    } finally {

      setLoading(false);

    }

  };


  return (

    <div className="flex min-h-screen items-center justify-center bg-stone-50 px-4 py-10">

      <div className="w-full max-w-sm">

        <div className="mb-6 text-center">

          <h1 className="text-2xl font-bold text-teal-700">
            Register
          </h1>

        </div>


        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">

          <form onSubmit={handleSubmit} className="space-y-4">


            {/* Name */}

            <div>

              <label
                htmlFor="name"
                className="mb-1.5 block text-sm font-medium text-stone-700"
              >
                Name
              </label>

              <input
                id="name"
                type="text"
                autoComplete="name"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className={inputClass}
              />

            </div>


            {/* Email */}

            <div>

              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-medium text-stone-700"
              >
                Email
              </label>

              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="example@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className={inputClass}
              />

            </div>


            {/* Password */}

            <div>

              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-medium text-stone-700"
              >
                Password
              </label>

              <div className="relative">

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className={`${inputClass} pr-10`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-stone-400 transition hover:bg-stone-100 hover:text-stone-600"
                >

                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}

                </button>

              </div>

            </div>


            {/* Error Message */}

            {error && (

              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {error}
              </div>

            )}


            {/* Register Button */}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >

              {loading && (
                <Loader2
                  size={18}
                  className="animate-spin"
                />
              )}

              {loading
                ? "Creating account..."
                : "Register"}

            </button>


          </form>

        </div>


        {/* Login Link */}

        <p className="mt-5 text-center text-sm text-stone-600">

          Already have an account?{" "}

          <Link
            to="/login"
            className="font-semibold text-teal-700 hover:underline"
          >
            Login
          </Link>

        </p>


      </div>

    </div>

  );

}