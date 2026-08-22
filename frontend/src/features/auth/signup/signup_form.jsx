"use client";

import { useState } from "react";
import Link from "next/link";
import axios from "axios";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api/v1/users";

export default function SignUpForm({ switchToLogin }) {
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    identity: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await axios.post(
        `${API_URL}/register/`,
        {
          identity: form.identity,
          password: form.password,
          first_name: form.first_name,
          last_name: form.last_name,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (response.status === 201 || response.status === 200) {
        setSuccess("ثبت نام با موفقیت انجام شد. اکنون وارد شوید.");

        setTimeout(() => {
          switchToLogin();
        }, 1500);
      }
    } catch (err) {
      if (err.response?.data) {
        const data = err.response.data;

        if (typeof data === "object") {
          const messages = Object.entries(data)
            .map(([key, value]) => {
              if (Array.isArray(value)) {
                return `${key}: ${value.join("، ")}`;
              }

              return `${key}: ${value}`;
            })
            .join(" | ");

          setError(messages);
        } else {
          setError(data);
        }
      } else {
        setError("ارتباط با سرور برقرار نشد.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <div className="text-center md:text-right">
        <h1 className="text-2xl md:text-3xl font-bold text-white/90">
          ایجاد حساب کاربری
        </h1>

        <p className="mt-2 text-gray-200">
          برای استفاده از خدمات کافه قسطی ثبت‌نام کنید
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        {error && (
          <div
            className="
          bg-red-500/20
          border
          border-red-500
          text-red-200
          p-3
          rounded-xl
          text-sm
          text-center
          "
          >
            {error}
          </div>
        )}

        {success && (
          <div
            className="
          bg-green-500/20
          border
          border-green-500
          text-green-200
          p-3
          rounded-xl
          text-sm
          text-center
          "
          >
            {success}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-blue-600 mb-1">
            نام
          </label>

          <input
            name="first_name"
            type="text"
            placeholder="علی"
            value={form.first_name}
            onChange={handleChange}
            className="
            w-full
            px-4
            py-3
            border
            border-gray-400
            rounded-xl
            focus:ring-2
            focus:ring-blue-500
            outline-none
            "
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-blue-600 mb-1">
            نام خانوادگی
          </label>

          <input
            name="last_name"
            type="text"
            placeholder="رضایی"
            value={form.last_name}
            onChange={handleChange}
            className="
            w-full
            px-4
            py-3
            border
            border-gray-400
            rounded-xl
            focus:ring-2
            focus:ring-blue-500
            outline-none
            "
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-blue-600 mb-1">
            ایمیل، شماره تلفن یا نام کاربری
          </label>

          <input
            name="identity"
            type="text"
            placeholder="09123456789 یا email@example.com"
            value={form.identity}
            onChange={handleChange}
            className="
            w-full
            px-4
            py-3
            border
            border-gray-400
            rounded-xl
            focus:ring-2
            focus:ring-blue-500
            outline-none
            "
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-blue-600 mb-1">
            رمز عبور
          </label>

          <input
            name="password"
            type="password"
            placeholder="••••••••"
            value={form.password}
            onChange={handleChange}
            className="
            w-full
            px-4
            py-3
            border
            border-gray-400
            rounded-xl
            focus:ring-2
            focus:ring-blue-500
            outline-none
            "
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="
          w-full
          bg-blue-600
          hover:bg-blue-700
          disabled:bg-blue-400
          text-white
          font-semibold
          py-3
          rounded-xl
          transition
          "
        >
          {loading ? "در حال ثبت نام..." : "ثبت نام"}
        </button>

        <div className="text-center text-xs text-gray-200">
          با ثبت‌نام،
          <Link href="#" className="text-blue-600 hover:underline mx-1">
            قوانین و مقررات
          </Link>
          را می‌پذیرید
        </div>

        <div
          className="
        text-center
        pt-4
        border-t
        border-gray-200
        "
        >
          <button
            type="button"
            onClick={switchToLogin}
            className="
            text-blue-600
            font-semibold
            text-sm
            hover:underline
            "
          >
            ورود
          </button>

          <span className="text-gray-300 text-sm mr-2">حساب کاربری دارید؟</span>
        </div>
      </form>
    </div>
  );
}
