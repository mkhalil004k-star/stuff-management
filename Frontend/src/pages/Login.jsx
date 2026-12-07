import { useState } from "react";

import { signInWithEmailAndPassword } from "firebase/auth";

import { useNavigate, Link } from "react-router-dom";

import { Eye, EyeOff, Loader2 } from "lucide-react";

import { auth } from "../firebase";


const errorText = (code) => {
  switch (code) {

    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Incorrect email or password";

    case "auth/invalid-email":
      return "Please enter a valid email address";

    case "auth/too-many-requests":
      return "Too many attempts, please try again later";

    case "auth/network-request-failed":
      return "Please check your internet connection";

    default:
      return "Could not log in, please try again";
  }
};


const inputClass =
  "w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20";


export default function Login() {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();


  const handleSubmit = async (e) => {

    e.preventDefault();
    setError("");

    setLoading(true);

    try {

      // Firebase Authentication Login

      await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      // Go to Dashboard

      navigate("/dashboard");

    } catch (err) {

      console.error("Login Error:", err);

      setError(errorText(err.code));

    } finally {

      setLoading(false);

    }

  };


  return (

    <div className="flex min-h-screen items-center justify-center bg-stone-50 px-4 py-10">

      <div className="w-full max-w-sm">

        {/* Header */}

        <div className="mb-6 text-center">

          <h1 className="text-2xl font-bold text-teal-700">
            Login
          </h1>

        </div>


        {/* Login Card */}

        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">

          <form
            onSubmit={handleSubmit}
            className="space-y-4"
          >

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
                  autoComplete="current-password"
                  placeholder="Enter your password"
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
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-stone-700 transition hover:bg-stone-100 hover:text-stone-600"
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


            {/* Login Button */}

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
                ? "Logging in..."
                : "Login"}

            </button>

          </form>

        </div>


        {/* Register Link */}

        <p className="mt-5 text-center text-sm text-stone-600">

          Don't have an account?{" "}

          <Link
            to="/register"
            className="font-semibold text-teal-700 hover:underline"
          >
            Register
          </Link>

        </p>

      </div>

    </div>

  );

}