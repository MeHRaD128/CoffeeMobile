"use client";

import React, { useState } from "react";
import {
  Building,
  MapPin,
  Phone,
  User,
  Tag,
  Send,
  FileText,
  CreditCard,
} from "lucide-react";
import { LiquidGlass } from "./LiquidGlass";

const FormField = ({
  label,
  icon: Icon,
  name,
  type = "text",
  placeholder,
  value,
  onChange,
  isTextArea = false,
  textSecondary,
  textPrimary,
  inputBg,
  borderClass,
}) => {
  return (
    <div className="space-y-2">
      <label
        className={`text-xs sm:text-sm font-semibold ${textSecondary} flex items-center gap-2`}
      >
        <Icon size={16} className="text-indigo-500" />
        {label}
      </label>

      {isTextArea ? (
        <textarea
          name={name}
          rows={3}
          required
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`w-full p-3.5 ${inputBg} border ${borderClass} rounded-2xl ${textPrimary} outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all text-xs sm:text-sm`}
        />
      ) : (
        <input
          type={type}
          name={name}
          required
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`w-full p-3.5 ${inputBg} border ${borderClass} rounded-2xl ${textPrimary} outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all text-xs sm:text-sm`}
        />
      )}
    </div>
  );
};

export const CompleteProfileForm = ({
  glassStyle,
  onSubmit,
  loading = false,
  error = "",
  isLight,
}) => {
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    shop_name: "",
    business_license_number: "",
    shop_phone: "",
    shop_address: "",
    guild_category: "",
    account_number: "",
    iban: "",
  });

  const [localLoading, setLocalLoading] = useState(false);
  const [localError, setLocalError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const textPrimary = isLight ? "text-slate-900" : "text-white";
  const textSecondary = isLight ? "text-slate-600" : "text-white/70";
  const inputBg = isLight ? "bg-slate-950/5" : "bg-white/5";
  const borderClass = isLight ? "border-slate-950/10" : "border-white/10";

  const isSubmitting = loading || localLoading;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    setLocalError("");
    setSuccessMessage("");
  };

  const getAccessToken = () => {
    if (typeof window === "undefined") {
      return null;
    }

    return (
      localStorage.getItem("access_token") ||
      localStorage.getItem("accessToken")
    );
  };

  const formatBackendError = (errorData) => {
    if (!errorData) {
      return "خطای نامشخصی رخ داد.";
    }

    if (typeof errorData === "string") {
      return errorData;
    }

    if (errorData.detail) {
      return errorData.detail;
    }

    if (errorData.error) {
      return errorData.error;
    }

    if (typeof errorData === "object") {
      return Object.entries(errorData)
        .map(([field, messages]) => {
          const message = Array.isArray(messages)
            ? messages.join("، ")
            : String(messages);

          return `${field}: ${message}`;
        })
        .join(" | ");
    }

    return "خطایی در ثبت اطلاعات فروشگاه رخ داد.";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLocalError("");
    setSuccessMessage("");

    if (typeof onSubmit === "function") {
      await onSubmit(formData);
    }
  };

  const displayedError = localError || error;

  return (
    <LiquidGlass
      glassStyle={glassStyle}
      className="p-6 sm:p-8 bg-[#F7F7F7]! shadow-none!"
    >
      <div className="border-b border-indigo-500/10 pb-4 mb-6">
        <h2
          className={`text-xl sm:text-2xl font-bold ${textPrimary} flex items-center gap-2.5`}
        >
          <Building size={24} className="text-indigo-500" />
          تکمیل مشخصات و اطلاعات فروشگاه
        </h2>

        <p className={`text-xs sm:text-sm ${textSecondary} mt-1.5`}>
          لطفاً برای فعال‌سازی پنل فروش اقساطی، مشخصات زیر را با دقت وارد
          نمایید.
        </p>
      </div>

      {displayedError && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-2xl text-xs sm:text-sm text-center mb-6">
          {displayedError}
        </div>
      )}

      {successMessage && (
        <div className="p-4 bg-green-500/10 border border-green-500/20 text-green-600 rounded-2xl text-xs sm:text-sm text-center mb-6">
          {successMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            label="نام نماینده"
            icon={User}
            name="first_name"
            placeholder="مثال: مهراد"
            value={formData.first_name}
            onChange={handleChange}
            textPrimary={textPrimary}
            textSecondary={textSecondary}
            inputBg={inputBg}
            borderClass={borderClass}
          />

          <FormField
            label="نام خانوادگی نماینده"
            icon={User}
            name="last_name"
            placeholder="مثال: احمدی"
            value={formData.last_name}
            onChange={handleChange}
            textPrimary={textPrimary}
            textSecondary={textSecondary}
            inputBg={inputBg}
            borderClass={borderClass}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            label="نام تجاری فروشگاه"
            icon={Building}
            name="shop_name"
            placeholder="مثال: کافه قسطی مرکزی"
            value={formData.shop_name}
            onChange={handleChange}
            textPrimary={textPrimary}
            textSecondary={textSecondary}
            inputBg={inputBg}
            borderClass={borderClass}
          />

          <FormField
            label="شماره جواز کسب"
            icon={FileText}
            name="business_license_number"
            placeholder="مثال: 1234567890123456"
            value={formData.business_license_number}
            onChange={handleChange}
            textPrimary={textPrimary}
            textSecondary={textSecondary}
            inputBg={inputBg}
            borderClass={borderClass}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            label="تلفن ثابت/شماره موبایل"
            icon={Phone}
            name="shop_phone"
            placeholder="مثال: 02122223333"
            value={formData.shop_phone}
            onChange={handleChange}
            textPrimary={textPrimary}
            textSecondary={textSecondary}
            inputBg={inputBg}
            borderClass={borderClass}
          />

          <FormField
            label="دسته‌بندی صنف و اتحادیه"
            icon={Tag}
            name="guild_category"
            placeholder="مثال: موبایل، کامپیوتر و دیجیتال"
            value={formData.guild_category}
            onChange={handleChange}
            textPrimary={textPrimary}
            textSecondary={textSecondary}
            inputBg={inputBg}
            borderClass={borderClass}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            label="شماره حساب"
            icon={CreditCard}
            name="account_number"
            placeholder="مثال: 0101234567890"
            value={formData.account_number}
            onChange={handleChange}
            textPrimary={textPrimary}
            textSecondary={textSecondary}
            inputBg={inputBg}
            borderClass={borderClass}
          />
          <FormField
            label="شماره شبا"
            icon={CreditCard}
            name="iban"
            placeholder="مثال: IR123456789012345678901234"
            value={formData.iban}
            onChange={handleChange}
            textPrimary={textPrimary}
            textSecondary={textSecondary}
            inputBg={inputBg}
            borderClass={borderClass}
          />
        </div>

        <FormField
          label="نشانی دقیق جغرافیایی فروشگاه"
          icon={MapPin}
          name="shop_address"
          placeholder="تهران، خیابان شریعتی، ..."
          value={formData.shop_address}
          onChange={handleChange}
          isTextArea
          textPrimary={textPrimary}
          textSecondary={textSecondary}
          inputBg={inputBg}
          borderClass={borderClass}
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-800 text-white font-bold rounded-2xl transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 text-sm sm:text-base shadow-lg shadow-indigo-600/20"
        >
          {isSubmitting ? (
            "در حال پردازش و ثبت..."
          ) : (
            <>
              <Send size={18} />
              ثبت و ارسال نهایی اطلاعات جهت تایید
            </>
          )}
        </button>
      </form>
    </LiquidGlass>
  );
};

export default CompleteProfileForm;
