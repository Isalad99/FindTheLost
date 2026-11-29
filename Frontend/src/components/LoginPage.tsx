import { useState, type SyntheticEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { ApiError, loginUser } from "../services/api";
import { useAuthStore } from "../stores/useAuthStore";

interface LoginLocationState {
  message?: string;
  from?: string;
}

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const setUser = useAuthStore((s) => s.setUser);

  const state = location.state as LoginLocationState | null;
  const successNotice = state?.message;
  const from = state?.from || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: SyntheticEvent<HTMLFormElement>) { 
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("กรุณากรอกอีเมลและรหัสผ่านให้ครบถ้วน");
      return;
    }

    setIsLoading(true);
    try {
      const user = await loginUser({ email: email.trim(), password });
      setUser(user);
      navigate(from, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("เกิดข้อผิดพลาดในการเข้าสู่ระบบ");
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f8f8f8] flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md min-h-135 bg-[#edf5ff] border border-gray-300 rounded-3xl px-8 py-12 shadow-sm flex flex-col">
        <h1 className="text-2xl font-medium text-center text-gray-900 mb-10">
          Login
        </h1>

        {successNotice && (
          <div className="mb-4 rounded-xl bg-green-100 border border-green-300 px-4 py-2.5 text-sm text-green-800 text-center">
            {successNotice}
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-xl bg-red-100 border border-red-300 px-4 py-2.5 text-sm text-red-700 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label
              htmlFor="email"
              className="block text-sm text-gray-800 mb-1.5 pl-1"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@email.com"
              required
              className="w-full rounded-full bg-white px-5 py-2.5 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-[#6694ff]"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm text-gray-800 mb-1.5 pl-1"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full rounded-full bg-white px-5 py-2.5 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-[#6694ff]"
            />
          </div>

          <div className="pt-4 flex justify-center">
            <button
              type="submit"
              disabled={isLoading}
              className="w-40 rounded-full bg-[#6694ff] hover:bg-[#5282f5] disabled:opacity-60 text-white text-sm font-medium py-2.5 transition-colors cursor-pointer"
            >
              {isLoading ? "Logging in..." : "Login"}
            </button>
          </div>
        </form>

        <p className="mt-6 text-center text-sm text-gray-800">
          Dont have an account? Go{" "}
          <Link
            to="/register"
            className="text-[#4c82fb] underline hover:text-[#3367e0]"
          >
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}