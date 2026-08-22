"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { setAuthCookies } from "@/app/actions";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api/v1/users";

export default function SignInForm({ switchToSignup }) {
  const router = useRouter();

  const [identity, setIdentity] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await axios.post(`${API_URL}/login/`, {
        login: identity,
        password: password,
      });

      const data = response.data;

      console.log("LOGIN DATA:", data);

      const accessToken = data.tokens.access;
      const refreshToken = data.tokens.refresh;
      const user = data.user;
      const role = user.role;

      console.log("USER ROLE:", role);

      // ذخیره Tokenها
      localStorage.setItem("access_token", accessToken);
      localStorage.setItem("refresh_token", refreshToken);

      // ذخیره اطلاعات کاربر
      localStorage.setItem("user", JSON.stringify(user));

      // ذخیره صحیح Role در Cookie
      await setAuthCookies(accessToken, role);

      // انتقال کاربر بر اساس Role
      switch (role) {
        case "SUPER_ADMIN":
        case "CENTRAL_MANAGER":
        case "FINANCE":
          router.push("/admin");
          break;

        case "SHOP_OWNER":
        case "SHOP_STAFF":
          router.push("/store");
          break;

        case "CUSTOMER":
          router.push("/store");
          break;

        default:
          console.error("Unknown user role:", role);
          setError("نقش کاربری نامعتبر است.");
          break;
      }
    } catch (err) {
      console.log(err.response);

      if (err.response?.data) {
        setError(JSON.stringify(err.response.data));
      } else {
        setError("ارتباط با سرور برقرار نشد");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      {error && (
        <div className="mb-4 rounded-xl border border-red-500 bg-red-500/20 p-3 text-center text-red-200">
          {error}
        </div>
      )}

      <div className="text-center md:text-right">
        <h1 className="text-2xl md:text-3xl font-bold text-white/90">
          ورود به حساب کاربری
        </h1>

        <p className="mt-2 text-gray-200">
          خوش آمدید! لطفاً وارد حساب خود شوید.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div>
          <label className="mb-1 block text-sm font-medium text-blue-600">
            نام کاربری، ایمیل یا شماره تلفن
          </label>

          <input
            type="text"
            value={identity}
            onChange={(e) => setIdentity(e.target.value)}
            placeholder="0912... یا example@email.com"
            className="w-full rounded-xl border border-gray-400 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-blue-600">
            رمز عبور
          </label>

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-xl border border-gray-400 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div className="flex justify-end">
          <Link
            href="/forgot-password"
            className="text-sm text-blue-600 hover:underline"
          >
            رمز عبور را فراموش کرده‌اید؟
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full cursor-pointer rounded-xl bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:bg-blue-400"
        >
          {loading ? "در حال ورود..." : "ورود"}
        </button>

        <div className="border-t border-gray-400 pt-4 text-center">
          <button
            type="button"
            onClick={switchToSignup}
            className="cursor-pointer text-sm font-semibold text-blue-600 hover:underline"
          >
            ثبت‌نام
          </button>

          <span className="mr-2 text-sm text-gray-300">
            حساب کاربری ندارید؟
          </span>
        </div>
      </form>
    </div>
  );
}
