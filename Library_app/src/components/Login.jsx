import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { registerUser, loginUser } from "../store/slice/loginSlice";
import { motion } from "framer-motion";
import {
  FiBook,
  FiLogIn,
  FiUserPlus,
  FiUser,
  FiLock,
  FiCheckCircle,
  FiAlertCircle,
} from "react-icons/fi";

export default function AuthScreen({ onLoginSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const loading = useSelector((state) => state.auth.loading);
  const error = useSelector((state) => state.auth.error);
  const dispatch = useDispatch();

  const resetForm = () => {
    setUsername("");
    setPassword("");
  };

  const handleToggle = () => {
    setIsLogin((prev) => !prev);
    resetForm();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (!isLogin) {
        // Register
        await dispatch(registerUser({ username, password })).unwrap();
      }

      // Login
      const loginRes = await dispatch(
        loginUser({ username, password })
      ).unwrap();

      localStorage.setItem("token", loginRes.access);
      onLoginSuccess();
    } catch (err) {
      console.log("Error:", err);
    }
  };

  const inputClass =
    "w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm placeholder-gray-400 transition-all duration-200 bg-white hover:border-gray-300";

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-secondary-50 to-primary-100 px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md"
      >
        {/* Card */}
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100">
          {/* Header banner */}
          <motion.div
            initial={{ scale: 1 }}
            whileHover={{ scale: 1.02 }}
            className="bg-gradient-to-br from-primary-600 via-primary-700 to-secondary-600 px-8 py-10 text-center text-white relative overflow-hidden"
          >
            {/* Decorative circles */}
            <div className="absolute top-0 left-0 w-32 h-32 bg-white/10 rounded-full -translate-x-16 -translate-y-16"></div>
            <div className="absolute bottom-0 right-0 w-24 h-24 bg-white/10 rounded-full translate-x-12 translate-y-12"></div>

            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="inline-flex items-center justify-center w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl mb-4 shadow-lg"
            >
              <FiBook className="text-4xl" />
            </motion.div>
            <h1 className="text-3xl font-bold mt-4 tracking-tight">
              Book Library
            </h1>
            <p className="text-primary-100 text-sm mt-2 font-medium">
              {isLogin
                ? "Welcome back! Sign in to continue."
                : "Create your account to get started."}
            </p>
          </motion.div>

          {/* Form */}
          <div className="px-8 py-8 bg-gray-50">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              {isLogin ? (
                <>
                  <FiLogIn className="text-primary-600" />
                  Sign In
                </>
              ) : (
                <>
                  <FiUserPlus className="text-secondary-600" />
                  Create Account
                </>
              )}
            </h2>

            {/* Error message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-start gap-3 bg-error-light border border-error/20 text-error text-sm rounded-xl px-4 py-3 mb-6"
              >
                <FiAlertCircle className="text-lg shrink-0 mt-0.5" />
                <span>{error}</span>
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Username */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                  Username
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiUser className="text-gray-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Enter your username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiLock className="text-gray-400" />
                  </div>
                  <input
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>

              {/* Submit */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading}
                className={`w-full font-semibold py-3.5 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 mt-2 ${
                  loading
                    ? "bg-gray-300 cursor-not-allowed"
                    : "bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 shadow-lg hover:shadow-xl"
                } text-white`}
              >
                {loading ? (
                  <>
                    <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    {isLogin ? (
                      <>
                        <FiLogIn />
                        Sign In
                      </>
                    ) : (
                      <>
                        <FiCheckCircle />
                        Create Account
                      </>
                    )}
                  </>
                )}
              </motion.button>
            </form>

            {/* Toggle link */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-center mt-6 text-sm text-gray-600"
            >
              {isLogin ? "Don't have an account?" : "Already have an account?"}
              <button
                type="button"
                onClick={handleToggle}
                className="text-primary-600 font-semibold ml-1 hover:text-primary-700 transition-colors underline-offset-4 hover:underline"
              >
                {isLogin ? "Register" : "Sign In"}
              </button>
            </motion.p>
          </div>
        </div>

        {/* Footer text */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center mt-6 text-xs text-gray-500"
        >
          © 2026 Book Library. All rights reserved.
        </motion.p>
      </motion.div>
    </div>
  );
}
