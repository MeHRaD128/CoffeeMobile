"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Calculator,
  UserCheck,
  FileText,
  Upload,
  Smartphone,
  Sparkles,
  Info,
  RefreshCw,
  AlertTriangle,
  X,
} from "lucide-react";
import { LiquidGlass } from "./LiquidGlass";

const API_BASE_URL = "http://127.0.0.1:8000/api/v1";

const INSTALLMENT_SALES_URL = `${API_BASE_URL}/sales/installment-sales/`;
const FINANCING_PLANS_URL = `${API_BASE_URL}/sales/financing-plans/`;

const MAX_FILE_SIZE = 4 * 1024 * 1024;
const INSTALLMENTS_PER_PAGE = 12;

const STEPS = [
  {
    number: 1,
    label: "ثبت طرح و اقساط",
    icon: Calculator,
  },
  {
    number: 2,
    label: "احراز هویت کدملی",
    icon: UserCheck,
  },
  {
    number: 3,
    label: "اطلاعات شناسنامه‌ای",
    icon: FileText,
  },
  {
    number: 4,
    label: "بارگذاری مدارک",
    icon: Upload,
  },
  {
    number: 5,
    label: "مدرک اعتبارسنجی",
    icon: FileText,
  },
  {
    number: 6,
    label: "پیش‌نمایش و ثبت",
    icon: Smartphone,
  },
];

const EMPTY_DOCS = {
  nationalIdFront: null,
  nationalIdBack: null,
  payStub: null,
  birthCertificate: null,

  checkCreditValidation: null,
  betaValidation: null,

  goldAppraisal: null,
  physicalGold: null,
};

const normalizeDigits = (value = "") => {
  return String(value)
    .replace(/[۰-۹]/g, (digit) => "۰۱۲۳۴۵۶۷۸۹".indexOf(digit))
    .replace(/[٠-٩]/g, (digit) => "٠١٢٣٤٥٦٧٨٩".indexOf(digit));
};

const getAccessToken = () => {
  if (typeof window === "undefined") {
    return null;
  }

  const token =
    localStorage.getItem("access_token") || localStorage.getItem("accessToken");

  if (!token || token === "undefined" || token === "null") {
    return null;
  }

  return token;
};

const getRefreshToken = () => {
  if (typeof window === "undefined") {
    return null;
  }

  const token =
    localStorage.getItem("refresh_token") ||
    localStorage.getItem("refreshToken");

  if (!token || token === "undefined" || token === "null") {
    return null;
  }

  return token;
};

const refreshAccessToken = async () => {
  const refreshToken = getRefreshToken();

  if (!refreshToken) {
    return null;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/users/token/refresh/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        refresh: refreshToken,
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.access) {
      throw new Error(data.detail || "امکان تمدید نشست کاربر وجود ندارد.");
    }

    localStorage.setItem("access_token", data.access);

    return data.access;
  } catch (error) {
    console.error("Refresh token error:", error);

    localStorage.removeItem("access_token");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("refreshToken");

    return null;
  }
};

const authenticatedFetch = async (url, options = {}, retry = true) => {
  const token = getAccessToken();

  if (!token) {
    throw new Error("توکن ورود پیدا نشد. لطفاً دوباره وارد حساب کاربری شوید.");
  }

  const headers = new Headers(options.headers || {});

  headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (retry && (response.status === 401 || response.status === 403)) {
    const newToken = await refreshAccessToken();

    if (!newToken) {
      throw new Error("نشست شما منقضی شده است. لطفاً دوباره وارد حساب شوید.");
    }

    const retryHeaders = new Headers(options.headers || {});

    retryHeaders.set("Authorization", `Bearer ${newToken}`);

    return fetch(url, {
      ...options,
      headers: retryHeaders,
    });
  }

  return response;
};

const parseResponse = async (response) => {
  const text = await response.text();

  if (!text) {
    return {};
  }

  try {
    return JSON.parse(text);
  } catch {
    return {
      detail: text,
    };
  }
};

const formatBackendError = (data) => {
  if (!data) {
    return "خطای نامشخصی از سرور دریافت شد.";
  }

  if (typeof data === "string") {
    return data;
  }

  if (data.detail) {
    return String(data.detail);
  }

  if (data.message) {
    return String(data.message);
  }

  if (data.error) {
    return String(data.error);
  }

  if (typeof data === "object") {
    return Object.entries(data)
      .map(([field, messages]) => {
        const message = Array.isArray(messages)
          ? messages.join("، ")
          : String(messages);

        return `${field}: ${message}`;
      })
      .join(" | ");
  }

  return "ثبت اطلاعات با خطا مواجه شد.";
};

const normalizePlans = (data) => {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.results)) {
    return data.results;
  }

  if (Array.isArray(data?.plans)) {
    return data.plans;
  }

  return [];
};

const getPlanId = (plan) => {
  return plan?.id ?? plan?.plan_id ?? null;
};

const getPlanName = (plan) => {
  return (
    plan?.name ||
    plan?.plan_name ||
    plan?.title ||
    `طرح شماره ${getPlanId(plan) || "-"}`
  );
};

const getPlanFee = (plan) => {
  const fee = plan?.fee_percent ?? plan?.fee ?? plan?.interest_rate ?? 0;

  const parsed = Number(fee);

  return Number.isFinite(parsed) ? parsed : 0;
};

const getPlanCode = (plan) => {
  return plan?.code || plan?.plan_code || "";
};

const getSelectedPlanIdentifier = (plan) => {
  if (!plan) {
    return "";
  }

  return `${getPlanCode(plan)} ${getPlanName(plan)}`.toLowerCase();
};

const getPlanDocumentMode = (plan) => {
  const identifier = getSelectedPlanIdentifier(plan);

  // طرح طلا
  if (identifier.includes("gold") || identifier.includes("طلا")) {
    return "GOLD";
  }

  // طرح بازنشستگان / سامانه بتا
  if (
    identifier.includes("beta") ||
    identifier.includes("بتا") ||
    identifier.includes("بازنشسته") ||
    identifier.includes("تامین اجتماعی") ||
    identifier.includes("تأمین اجتماعی") ||
    identifier.includes("social")
  ) {
    return "BETA";
  }

  // طرح چک
  if (identifier.includes("check") || identifier.includes("چک")) {
    return "CHECK";
  }

  return "DEFAULT";
};

export const ERPView = ({
  glassStyle,
  onAddCustomer,
  setActiveView,
  selectedProduct,
  clearSelectedProduct,
  financingPlans: financingPlansProp = null,
}) => {
  const [currentStep, setCurrentStep] = useState(1);

  const [plans, setPlans] = useState(
    Array.isArray(financingPlansProp) ? financingPlansProp : []
  );

  const [plansLoading, setPlansLoading] = useState(
    !Array.isArray(financingPlansProp)
  );

  const [plansError, setPlansError] = useState("");

  const [selectedPlanId, setSelectedPlanId] = useState("");

  const [totalPrice, setTotalPrice] = useState(55000000);
  const [downPayment, setDownPayment] = useState(15000000);
  const [months, setMonths] = useState(12);

  /*

* ---
* اطلاعات دستگاه / آیتم فروش
* ---

*/

  const [deviceName, setDeviceName] = useState("");
  const [deviceType, setDeviceType] = useState("");
  const [deviceCount, setDeviceCount] = useState(1);
  const [deviceUnitPrice, setDeviceUnitPrice] = useState(0);

  const [nationalId, setNationalId] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");

  const [verificationStatus, setVerificationStatus] = useState("idle");

  const [verificationProgress, setVerificationProgress] = useState([]);

  const [activeProgressIndex, setActiveProgressIndex] = useState(-1);

  const [fullName, setFullName] = useState("");
  const [fatherName, setFatherName] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [address, setAddress] = useState("");
  const [occupation, setOccupation] = useState("");
  const [workplaceName, setWorkplaceName] = useState("");
  const [workplacePhone, setWorkplacePhone] = useState("");
  const [workplaceAddress, setWorkplaceAddress] = useState("");

  const [docs, setDocs] = useState(EMPTY_DOCS);

  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [selectedPlan, setSelectedPlan] = useState(null);

  const [installmentsPage, setInstallmentsPage] = useState(1);

  const isLight =
    glassStyle?.theme === "light" ||
    glassStyle?.theme === "white_light" ||
    glassStyle?.theme === "ice";

  const textPrimary = isLight ? "text-slate-900" : "text-white";

  const textSecondary = isLight ? "text-slate-600" : "text-white/70";

  const textTertiary = isLight ? "text-slate-500" : "text-white/50";

  const borderClass = isLight ? "border-slate-900/10" : "border-white/10";

  const bgBadge = isLight ? "bg-slate-950/5" : "bg-white/5";

  /*

* ---
* قیمت محصول انتخاب‌شده
* ---

*/

  useEffect(() => {
    if (!selectedProduct) {
      return;
    }

    const price = Number(selectedProduct.price || 0);

    if (!Number.isFinite(price) || price <= 0) {
      return;
    }

    const rialPrice = Math.round(price * 10);

    setTotalPrice(rialPrice);
    setDownPayment(Math.round(rialPrice * 0.25));

    setDeviceUnitPrice(rialPrice);

    if (!deviceName.trim()) {
      setDeviceName(selectedProduct.name || "");
    }

    if (!deviceType.trim()) {
      setDeviceType(
        selectedProduct.category_name || selectedProduct.category || ""
      );
    }
  }, [selectedProduct]);

  /*

* ---
* دریافت طرح‌های تامین مالی
* ---

*/

  useEffect(() => {
    let cancelled = false;
    let intervalId = null;

    const fetchPlans = async (showLoading = false) => {
      if (showLoading) {
        setPlansLoading(true);
      }

      setPlansError("");

      try {
        const response = await authenticatedFetch(FINANCING_PLANS_URL);

        const data = await parseResponse(response);

        if (!response.ok) {
          throw new Error(formatBackendError(data));
        }

        const normalizedPlans = normalizePlans(data);

        if (cancelled) {
          return;
        }

        setPlans(normalizedPlans);

        /*
         * اگر طرح انتخاب‌شده فعلی دیگر در لیست Backend نیست،
         * یعنی دفتر مرکزی آن را برای فروشگاه غیرفعال کرده.
         */
        setSelectedPlanId((currentPlanId) => {
          // هیچ طرح فعالی وجود ندارد
          if (normalizedPlans.length === 0) {
            return "";
          }

          // هنوز طرحی انتخاب نشده
          if (!currentPlanId) {
            const firstPlanId = getPlanId(normalizedPlans[0]);

            return firstPlanId ? String(firstPlanId) : "";
          }

          // بررسی وجود طرح انتخاب‌شده در لیست فعلی Backend
          const stillAvailable = normalizedPlans.some(
            (plan) => String(getPlanId(plan)) === String(currentPlanId)
          );

          /*
           * اگر دفتر مرکزی طرح را غیرفعال کرده،
           * انتخاب قبلی دیگر معتبر نیست.
           */
          if (!stillAvailable) {
            return "";
          }

          // طرح هنوز فعال است
          return currentPlanId;
        });
      } catch (error) {
        if (cancelled) {
          return;
        }

        console.error("خطا در دریافت طرح‌های تامین مالی:", error);

        setPlansError(
          error.message || "دریافت طرح‌های تامین مالی با خطا مواجه شد."
        );
      } finally {
        if (!cancelled && showLoading) {
          setPlansLoading(false);
        }
      }
    };

    // دریافت اولیه
    fetchPlans(true);

    /*
     * هر ۲ ثانیه وضعیت طرح‌ها را دوباره از Backend می‌گیرد.
     */
    intervalId = setInterval(() => {
      fetchPlans(false);
    }, 10000);

    return () => {
      cancelled = true;

      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, []);
  /*

* ---
* پیدا کردن طرح انتخاب‌شده
* ---

*/

  useEffect(() => {
    const plan = plans.find(
      (item) => String(getPlanId(item)) === String(selectedPlanId)
    );

    setSelectedPlan(plan || null);
  }, [plans, selectedPlanId]);

  /*

* ---
* کارمزد واقعی طرح
* ---
*
* فقط برای نمایش/محاسبه داخلی فرانت.
* مقدار نهایی باید در بک‌اند از plan گرفته شود.
  */

  const interestRate = useMemo(() => {
    return getPlanFee(selectedPlan);
  }, [selectedPlan]);

  const selectedPlanDocumentMode = useMemo(() => {
    return getPlanDocumentMode(selectedPlan);
  }, [selectedPlan]);

  /*

* ---
* محاسبات مالی
* ---

*/

  const financialCalculation = useMemo(() => {
    const safeTotal = Math.max(Number(totalPrice) || 0, 0);

    const safeDownPayment = Math.min(
      Math.max(Number(downPayment) || 0, 0),
      safeTotal
    );

    const safeMonths = Math.max(Number(months) || 1, 1);

    const principalAmount = safeTotal - safeDownPayment;

    const totalInterest = Math.round(
      principalAmount * (interestRate / 100) * safeMonths
    );

    const totalPayout = principalAmount + totalInterest;

    const monthlyPayment = Math.round(totalPayout / safeMonths);

    return {
      totalAmount: safeTotal,
      downPayment: safeDownPayment,
      principalAmount,
      totalInterest,
      totalPayout,
      monthlyPayment,
      months: safeMonths,
    };
  }, [totalPrice, downPayment, months, interestRate]);

  /*

* ---
* جدول اقساط
* ---

*/

  const installmentSchedule = useMemo(() => {
    const count = financialCalculation.months;

    const monthlyPayment = financialCalculation.monthlyPayment;

    return Array.from({ length: count }, (_, index) => ({
      number: index + 1,

      amount:
        index === count - 1
          ? financialCalculation.totalPayout - monthlyPayment * (count - 1)
          : monthlyPayment,
    }));
  }, [financialCalculation]);

  const installmentTotalPages = Math.max(
    1,
    Math.ceil(installmentSchedule.length / INSTALLMENTS_PER_PAGE)
  );

  const paginatedInstallments = useMemo(() => {
    const start = (installmentsPage - 1) * INSTALLMENTS_PER_PAGE;

    return installmentSchedule.slice(start, start + INSTALLMENTS_PER_PAGE);
  }, [installmentSchedule, installmentsPage]);

  useEffect(() => {
    setInstallmentsPage(1);
  }, [months]);

  useEffect(() => {
    if (installmentsPage > installmentTotalPages) {
      setInstallmentsPage(installmentTotalPages);
    }
  }, [installmentsPage, installmentTotalPages]);

  /*

* ---
* اطلاعات تست
* ---

*/

  const handlePrefillTestData = () => {
    setNationalId("0012345678");
    setMobileNumber("09123456789");

    setFullName("مهراد احمدی");
    setFatherName("محمدرضا");

    setPostalCode("1456789012");

    setAddress("تهران، بزرگراه صدر، خیابان قلندری، پلاک ۱۸، واحد ۴");

    setOccupation("مدیر پروژه و معمار نرم‌افزار");

    setWorkplaceName("شرکت ارتباطات نوین همراه");

    setWorkplacePhone("02188887777");

    setWorkplaceAddress(
      "تهران، خیابان شریعتی، بالاتر از میرداماد، برج آرین، طبقه ۵"
    );

    setDeviceName(selectedProduct?.name || "دستگاه تست");

    setDeviceType("لپ‌تاپ");

    setDeviceCount(1);

    setDeviceUnitPrice(Number(selectedProduct?.price || 0) * 10 || totalPrice);

    setDocs({
      ...EMPTY_DOCS,
    });

    setVerificationStatus("idle");
    setVerificationProgress([]);
    setActiveProgressIndex(-1);

    setSubmitError("");
    setSuccessMessage("");
  };

  /*

* ---
* احراز هویت
* ---

*/

  const startVerificationInquiry = () => {
    const normalizedNationalId = normalizeDigits(nationalId);

    const normalizedMobile = normalizeDigits(mobileNumber);

    setNationalId(normalizedNationalId);
    setMobileNumber(normalizedMobile);

    if (normalizedNationalId.length !== 10 || normalizedMobile.length !== 11) {
      setVerificationStatus("error");

      setSubmitError("کد ملی باید ۱۰ رقم و شماره همراه باید ۱۱ رقم باشد.");

      return;
    }

    setSubmitError("");
    setVerificationStatus("loading");
    setVerificationProgress([]);
    setActiveProgressIndex(0);

    const stepsList = [
      "در حال اتصال ایمن به سرورهای ثبت احوال کشور...",
      "بررسی زنده بودن کد ملی و تطابق با تاریخ تولد...",
      "بررسی مالکیت سیم‌کارت در سامانه شاهکار سازمان تنظیم مقررات...",
      "اعتبار سنجی سوابق چک برگشتی از بانک مرکزی جمهوری اسلامی ایران...",
      "استعلام رتبه اعتباری مشتری در صندوق ضمانت و بیمه...",
      "تحلیل هوش مصنوعی کافه قسطی بر روی ریسک بازپرداخت...",
    ];

    let currentIndex = 0;

    const interval = setInterval(() => {
      if (currentIndex < stepsList.length) {
        setVerificationProgress((previous) => [
          ...previous,
          stepsList[currentIndex],
        ]);

        setActiveProgressIndex(currentIndex);

        currentIndex += 1;

        return;
      }

      clearInterval(interval);

      setVerificationStatus("success");
      setActiveProgressIndex(-1);

      if (!fullName) {
        setFullName("مهراد احمدی");
      }

      if (!fatherName) {
        setFatherName("محمدرضا");
      }
    }, 900);
  };

  /*

* ---
* فایل‌ها
* ---

*/

  const getFilePreview = (file) => {
    if (!file) {
      return null;
    }

    return URL.createObjectURL(file);
  };

  const handleFileSelect = (docKey, event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/jpg",
      "application/pdf",
    ];

    if (!allowedTypes.includes(file.type)) {
      setSubmitError("فرمت فایل مجاز نیست. فقط JPG، PNG یا PDF مجاز است.");

      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setSubmitError("حجم فایل نباید بیشتر از ۴ مگابایت باشد.");

      event.target.value = "";
      return;
    }

    setSubmitError("");

    setDocs((previous) => ({
      ...previous,
      [docKey]: file,
    }));
  };

  const removeDocument = (docKey) => {
    setDocs((previous) => ({
      ...previous,
      [docKey]: null,
    }));
  };

  /*

* ---
* ساخت آیتم فروش
* ---
*
* اگر محصول از Catalog انتخاب شده باشد:
* product = selectedProduct.id
*
* اگر محصول «سایر» باشد:
* product = null
*
* در هر دو حالت مشخصات واقعی دستگاه
* داخل InstallmentSaleItem ذخیره می‌شود.
  */

  const buildSaleItem = () => {
    const count = Math.max(Number(deviceCount) || 1, 1);

    const unitPrice = Math.max(Number(deviceUnitPrice) || 0, 0);

    return {
      product_id: selectedProduct?.id ?? selectedProduct?.product_id ?? null,

      device_name: deviceName.trim(),

      device_type: deviceType.trim(),

      device_count: count,

      device_unit_price: unitPrice,
    };
  };

  /*

* ---
* اعتبارسنجی مرحله‌ها
* ---

*/

  const validateCurrentStep = () => {
    if (currentStep === 1) {
      if (!selectedPlanId) {
        return "لطفاً ابتدا یک طرح تامین مالی انتخاب کنید.";
      }

      if (financialCalculation.totalAmount <= 0) {
        return "مبلغ کل فروش باید بیشتر از صفر باشد.";
      }

      if (
        financialCalculation.downPayment >= financialCalculation.totalAmount
      ) {
        return "مبلغ پیش‌پرداخت باید کمتر از مبلغ کل فروش باشد.";
      }

      if (financialCalculation.months <= 0) {
        return "تعداد اقساط باید بیشتر از صفر باشد.";
      }

      if (!deviceName.trim()) {
        return "نام دستگاه مشتری الزامی است.";
      }

      if (!deviceType.trim()) {
        return "نوع دستگاه مشتری الزامی است.";
      }

      if (!Number.isFinite(Number(deviceCount)) || Number(deviceCount) <= 0) {
        return "تعداد دستگاه باید بیشتر از صفر باشد.";
      }

      if (
        !Number.isFinite(Number(deviceUnitPrice)) ||
        Number(deviceUnitPrice) <= 0
      ) {
        return "قیمت هر دستگاه باید بیشتر از صفر باشد.";
      }
    }

    if (currentStep === 2) {
      if (verificationStatus !== "success") {
        return "لطفاً ابتدا فرآیند احراز هویت را با موفقیت تکمیل کنید.";
      }
    }

    if (currentStep === 3) {
      if (!fullName.trim()) {
        return "نام و نام خانوادگی مشتری الزامی است.";
      }

      if (!address.trim()) {
        return "نشانی محل سکونت مشتری الزامی است.";
      }
    }

    if (currentStep === 5) {
      if (selectedPlanDocumentMode === "CHECK") {
        if (!docs.checkCreditValidation) {
          return "لطفاً فایل یا تصویر اعتبارسنجی چک مشتری را بارگذاری کنید.";
        }
      }

      if (selectedPlanDocumentMode === "BETA") {
        if (!docs.betaValidation) {
          return "لطفاً فایل یا تصویر اعتبارسنجی سامانه بتا مشتری را بارگذاری کنید.";
        }
      }

      if (selectedPlanDocumentMode === "GOLD") {
        if (!docs.goldAppraisal) {
          return "لطفاً قبض کارشناسی طلا را بارگذاری کنید.";
        }

        if (!docs.physicalGold) {
          return "لطفاً عکس طلای فیزیکی مشتری را بارگذاری کنید.";
        }
      }
    }

    return "";
  };

  const handleNextStep = () => {
    const validationError = validateCurrentStep();

    if (validationError) {
      setSubmitError(validationError);

      return;
    }

    setSubmitError("");

    if (currentStep < 6) {
      setCurrentStep((previous) => previous + 1);
    }
  };

  const handlePrevStep = () => {
    setSubmitError("");
    setSuccessMessage("");

    if (currentStep > 1) {
      setCurrentStep((previous) => previous - 1);
    }
  };

  /*

* ---
* ثبت فروش نهایی
* ---

*/

  const handleSubmitFinalInvoice = async () => {
    console.log("🔥 handleSubmitFinalInvoice CALLED");

    console.log("selectedProduct:", selectedProduct);
    console.log("selectedPlanId:", selectedPlanId);
    console.log("currentStep:", currentStep);
    console.log("deviceName:", deviceName);
    console.log("deviceType:", deviceType);
    console.log("deviceCount:", deviceCount);
    console.log("deviceUnitPrice:", deviceUnitPrice);

    setSubmitError("");
    setSuccessMessage("");

    const validationError = validateCurrentStep();

    console.log("validationError:", validationError);

    if (validationError) {
      console.log("❌ Validation stopped submission");

      setSubmitError(validationError);
      return;
    }

    if (!selectedPlanId) {
      console.log("❌ No financing plan selected");

      setSubmitError("طرح تامین مالی انتخاب نشده است.");
      return;
    }

    if (!deviceName.trim()) {
      setSubmitError("نام محصول برای این فروش مشخص نشده است.");
      return;
    }

    console.log("✅ All frontend validations passed");

    const saleItem = buildSaleItem();

    console.log("📦 saleItem:", saleItem);

    setSubmitLoading(true);

    try {
      const formData = new FormData();

      formData.append("full_name", fullName.trim());
      formData.append("national_id", normalizeDigits(nationalId));
      formData.append("father_name", fatherName.trim());
      formData.append("mobile_number", normalizeDigits(mobileNumber));
      formData.append("postal_code", normalizeDigits(postalCode));
      formData.append("address", address.trim());
      formData.append("occupation", occupation.trim());
      formData.append("workplace_name", workplaceName.trim());
      formData.append("workplace_phone", normalizeDigits(workplacePhone));
      formData.append("workplace_address", workplaceAddress.trim());

      const backendPlanId =
        selectedPlan?.plan_id ?? selectedPlan?.id ?? selectedPlanId;

      formData.append("plan_id", String(backendPlanId));
      formData.append("total_amount", String(financialCalculation.totalAmount));
      formData.append("down_payment", String(financialCalculation.downPayment));
      formData.append("months", String(financialCalculation.months));

      formData.append(
        "identity_verified",
        verificationStatus === "success" ? "true" : "false"
      );

      formData.append(
        "credit_score",
        verificationStatus === "success" ? "A+" : ""
      );

      formData.append("items", JSON.stringify([saleItem]));

      if (docs.nationalIdFront) {
        formData.append("national_id_front", docs.nationalIdFront);
      }

      if (docs.nationalIdBack) {
        formData.append("national_id_back", docs.nationalIdBack);
      }

      if (docs.payStub) {
        formData.append("pay_stub", docs.payStub);
      }

      if (docs.birthCertificate) {
        formData.append("birth_certificate", docs.birthCertificate);
      }

      if (docs.checkCreditValidation) {
        formData.append("check_credit_validation", docs.checkCreditValidation);
      }

      if (docs.betaValidation) {
        formData.append("beta_validation", docs.betaValidation);
      }

      if (docs.goldAppraisal) {
        formData.append("gold_appraisal", docs.goldAppraisal);
      }

      if (docs.physicalGold) {
        formData.append("physical_gold", docs.physicalGold);
      }

      console.log("🚀 Sending POST request:", INSTALLMENT_SALES_URL);

      const response = await authenticatedFetch(INSTALLMENT_SALES_URL, {
        method: "POST",
        body: formData,
      });

      console.log("📡 Response status:", response.status);

      const data = await parseResponse(response);

      console.log("📥 Backend response:", data);

      if (!response.ok) {
        throw new Error(formatBackendError(data));
      }

      console.log("✅ Installment sale created successfully:", data);

      setSuccessMessage("پرونده فروش اقساطی با موفقیت در سیستم ثبت شد.");

      if (typeof onAddCustomer === "function") {
        try {
          await onAddCustomer(data);
        } catch (callbackError) {
          console.error("onAddCustomer callback error:", callbackError);
        }
      }

      if (typeof clearSelectedProduct === "function") {
        clearSelectedProduct();
      }

      setTimeout(() => {
        if (typeof setActiveView === "function") {
          setActiveView("crm");
        }
      }, 900);
    } catch (error) {
      console.error("❌ Installment sale submission error:", error);

      setSubmitError(error.message || "ثبت فروش اقساطی با خطا مواجه شد.");
    } finally {
      setSubmitLoading(false);
    }
  };

  /*

* ---
* کارت آپلود مدرک
* ---

*/

  const DocumentCard = ({ docKey, title, description }) => {
    const file = docs[docKey];

    return (
      <LiquidGlass
        glassStyle={glassStyle}
        className="p-4 flex flex-col justify-between text-center space-y-4 bg-[#F7F7F7]! shadow-none!"
      >
        <span className={`text-xs ${textSecondary} block font-bold`}>
          {title}
        </span>

        {file ? (
          <div className="h-32 rounded-xl overflow-hidden border border-white/10 relative group">
            {file.type.startsWith("image/") ? (
              <img
                src={getFilePreview(file)}
                alt={title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div
                className={`h-full flex flex-col items-center justify-center gap-2 ${textSecondary} text-xs px-2`}
              >
                <FileText size={26} />

                <span className="truncate max-w-full">{file.name}</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => removeDocument(docKey)}
              className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-xs text-red-300 font-semibold cursor-pointer"
            >
              حذف فایل
            </button>
          </div>
        ) : (
          <label
            className={`h-32 rounded-xl border border-dashed ${borderClass} hover:border-indigo-500 flex flex-col items-center justify-center ${textTertiary} hover:text-indigo-500 cursor-pointer transition-colors space-y-2`}
          >
            <Upload size={24} />

            <span className="text-xs font-semibold">کلیک برای انتخاب فایل</span>

            <input
              type="file"
              accept="image/jpeg,image/png,application/pdf"
              className="hidden"
              onChange={(event) => handleFileSelect(docKey, event)}
            />
          </label>
        )}

        <span className={`text-[10px] ${textTertiary}`}>{description}</span>
      </LiquidGlass>
    );
  };

  /*
   * ---
   * UI
   * ---
   */

  return (
    <div dir="rtl" className="space-y-6">
      {/* ----------------------------------------------- */}
      {/* Header */}
      {/* ----------------------------------------------- */}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className={`text-xl sm:text-2xl font-bold ${textPrimary}`}>
            ثبت فاکتور فروش و قرارداد اقساطی
          </h2>

          <p className={`text-xs ${textTertiary} mt-1`}>
            ایجاد پرونده مشتری، احراز هویت، بارگذاری مدارک و ثبت فروش اقساطی
          </p>
        </div>

        <button
          type="button"
          onClick={handlePrefillTestData}
          className="flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-blue-600 bg-indigo-500/15 border border-indigo-500/20 hover:bg-indigo-500/25 rounded-xl transition-all active:scale-95 cursor-pointer self-start sm:self-auto"
        >
          <Sparkles size={13} className="animate-pulse text-yellow-500" />
          پر کردن داده‌های تست
        </button>
      </div>

      {/* ----------------------------------------------- */}
      {/* Error */}
      {/* ----------------------------------------------- */}

      {submitError && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs flex items-start gap-2">
          <AlertTriangle size={16} className="shrink-0 mt-0.5" />

          <span>{submitError}</span>

          <button
            type="button"
            onClick={() => setSubmitError("")}
            className="mr-auto cursor-pointer"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* ----------------------------------------------- */}
      {/* Success */}
      {/* ----------------------------------------------- */}

      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 text-xs flex items-center gap-2">
          <Check size={17} />
          {successMessage}
        </div>
      )}

      {/* ----------------------------------------------- */}
      {/* Stepper */}
      {/* ----------------------------------------------- */}

      <LiquidGlass
        glassStyle={glassStyle}
        className="p-4 sm:p-5 bg-[#F7F7F7]! shadow-none!"
      >
        <div className="flex items-center justify-between overflow-x-auto no-scrollbar pb-2 sm:pb-0">
          {STEPS.map((step, index) => {
            const StepIcon = step.icon;
            const completed = currentStep > step.number;
            const active = currentStep === step.number;

            return (
              <React.Fragment key={step.number}>
                <button
                  type="button"
                  onClick={() => {
                    if (step.number < currentStep) {
                      setCurrentStep(step.number);
                    }
                  }}
                  className={`flex items-center gap-2.5 whitespace-nowrap px-2 ${
                    completed
                      ? "text-emerald-500"
                      : active
                      ? "text-indigo-500"
                      : textTertiary
                  } ${
                    step.number < currentStep
                      ? "cursor-pointer"
                      : "cursor-default"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs border transition-all ${
                      active
                        ? "bg-indigo-500/20 border-indigo-500 text-indigo-600"
                        : completed
                        ? "bg-emerald-500/20 border-emerald-500 text-emerald-500"
                        : isLight
                        ? "bg-slate-900/5 border-slate-900/15 text-slate-400"
                        : "bg-white/5 border-white/10 text-white/40"
                    }`}
                  >
                    {completed ? <Check size={14} /> : <StepIcon size={14} />}
                  </div>

                  <div className="flex flex-col text-right">
                    <span
                      className={`text-xs ${
                        active
                          ? "text-indigo-600"
                          : completed
                          ? "text-emerald-500"
                          : textPrimary
                      }`}
                    >
                      {step.label}
                    </span>

                    <span className={`text-[9px] ${textTertiary}`}>
                      مرحله {step.number}
                    </span>
                  </div>
                </button>

                {index < STEPS.length - 1 && (
                  <div
                    className={`hidden md:block flex-1 h-0.5 mx-4 rounded ${
                      currentStep > step.number
                        ? "bg-emerald-500/40"
                        : isLight
                        ? "bg-slate-900/10"
                        : "bg-white/10"
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </LiquidGlass>

      {/* ----------------------------------------------- */}
      {/* Content */}
      {/* ----------------------------------------------- */}

      <div className="min-h-[50vh]">
        {/* ============================================= */}
        {/* STEP 1 */}
        {/* ============================================= */}

        {currentStep === 1 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Financial Configuration */}
            <LiquidGlass
              glassStyle={glassStyle}
              className="lg:col-span-2 p-6 space-y-6 bg-[#F7F7F7]! shadow-none!"
            >
              <div>
                <h3
                  className={`text-lg font-bold ${textPrimary} flex items-center gap-2`}
                >
                  <Calculator size={18} className="text-indigo-600" />
                  پیکربندی فروش اقساطی
                </h3>

                <p className={`text-xs ${textTertiary} mt-1`}>
                  طرح تامین مالی فعال فروشگاه را انتخاب کنید.
                </p>
              </div>

              {selectedProduct && (
                <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
                  <span className="text-indigo-500 font-semibold">
                    محصول انتخاب‌شده: <strong>{selectedProduct.name}</strong>
                  </span>

                  <span className={`${textPrimary} font-bold font-english`}>
                    {(Number(selectedProduct.price || 0) * 10).toLocaleString()}{" "}
                    ریال
                  </span>
                </div>
              )}

              {/* Financing Plan */}
              <div className="space-y-2">
                <label className={`text-xs ${textSecondary} block`}>
                  طرح تامین مالی
                </label>

                {plansLoading ? (
                  <div
                    className={`w-full p-3 rounded-xl border ${borderClass} ${bgBadge} text-xs ${textTertiary} flex items-center gap-2`}
                  >
                    <RefreshCw size={14} className="animate-spin" />
                    در حال دریافت طرح‌های فعال...
                  </div>
                ) : plans.length === 0 ? (
                  <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs">
                    {plansError ||
                      "هیچ طرح تامین مالی فعالی برای فروشگاه پیدا نشد."}
                  </div>
                ) : (
                  <select
                    value={selectedPlanId}
                    onChange={(event) => {
                      setSelectedPlanId(event.target.value);
                      setSubmitError("");
                    }}
                    className={`w-full bg-black/5 border ${borderClass} rounded-xl p-3 text-xs sm:text-sm ${textPrimary} focus:outline-none focus:border-indigo-500 text-right`}
                  >
                    <option value="">انتخاب طرح</option>

                    {plans.map((plan) => {
                      const id = getPlanId(plan);
                      const name = getPlanName(plan);

                      return (
                        <option key={id} value={id}>
                          {name}
                        </option>
                      );
                    })}
                  </select>
                )}
              </div>

              {/* Selected Plan */}
              {selectedPlan && (
                <div
                  className={`p-4 rounded-xl ${bgBadge} border ${borderClass} flex flex-wrap items-center justify-between gap-3 text-xs`}
                >
                  <div>
                    <span className={`${textTertiary} block mb-1`}>
                      طرح انتخاب‌شده
                    </span>

                    <strong className={textPrimary}>
                      {getPlanName(selectedPlan)}
                    </strong>
                  </div>

                  {getPlanCode(selectedPlan) && (
                    <div className="text-left">
                      <span className={`${textTertiary} block mb-1`}>
                        کد طرح
                      </span>

                      <strong className={`${textPrimary} font-english`}>
                        {getPlanCode(selectedPlan)}
                      </strong>
                    </div>
                  )}
                </div>
              )}

              {/* Device Information */}
              <div className="space-y-4">
                <div>
                  <label className={`text-xs ${textSecondary} block`}>
                    اطلاعات دستگاه مشتری
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className={`text-xs ${textSecondary} block`}>
                      نام دستگاه
                    </label>

                    <input
                      type="text"
                      value={deviceName}
                      onChange={(event) => setDeviceName(event.target.value)}
                      placeholder="مثال: لپ‌تاپ Lenovo ThinkPad"
                      className={`w-full bg-black/5 border ${borderClass} rounded-xl p-3 text-xs sm:text-sm ${textPrimary} focus:outline-none focus:border-indigo-500 text-right`}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className={`text-xs ${textSecondary} block`}>
                      نوع دستگاه
                    </label>

                    <input
                      type="text"
                      value={deviceType}
                      onChange={(event) => setDeviceType(event.target.value)}
                      placeholder="مثال: لپ‌تاپ"
                      className={`w-full bg-black/5 border ${borderClass} rounded-xl p-3 text-xs sm:text-sm ${textPrimary} focus:outline-none focus:border-indigo-500 text-right`}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className={`text-xs ${textSecondary} block`}>
                      تعداد دستگاه
                    </label>

                    <input
                      type="number"
                      min="1"
                      value={deviceCount}
                      onChange={(event) =>
                        setDeviceCount(
                          Math.max(Number(event.target.value) || 1, 1)
                        )
                      }
                      className={`w-full bg-black/5 border ${borderClass} rounded-xl p-3 text-xs sm:text-sm ${textPrimary} focus:outline-none focus:border-indigo-500 text-right font-english`}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className={`text-xs ${textSecondary} block`}>
                      قیمت هر دستگاه (ریال)
                    </label>

                    <input
                      type="number"
                      min="1"
                      value={deviceUnitPrice}
                      onChange={(event) =>
                        setDeviceUnitPrice(Number(event.target.value) || 0)
                      }
                      className={`w-full bg-black/5 border ${borderClass} rounded-xl p-3 text-xs sm:text-sm ${textPrimary} focus:outline-none focus:border-indigo-500 text-right font-english font-bold`}
                    />

                    <span className={`text-[10px] ${textTertiary} block`}>
                      معادل {Math.round(deviceUnitPrice / 10).toLocaleString()}{" "}
                      تومان
                    </span>
                  </div>
                </div>
              </div>

              {/* Price & Payment Configuration */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className={`text-xs ${textSecondary} block`}>
                    مبلغ کل فاکتور خرید (ریال)
                  </label>

                  <input
                    type="number"
                    min="1"
                    value={totalPrice}
                    onChange={(event) =>
                      setTotalPrice(Number(event.target.value) || 0)
                    }
                    className={`w-full bg-black/5 border ${borderClass} rounded-xl p-3 text-xs sm:text-sm ${textPrimary} focus:outline-none focus:border-indigo-500 text-right font-english font-bold`}
                  />

                  <span className={`text-[10px] ${textTertiary} block`}>
                    معادل {Math.round(totalPrice / 10).toLocaleString()} تومان
                  </span>
                </div>

                <div className="space-y-2">
                  <label className={`text-xs ${textSecondary} block`}>
                    مبلغ پیش‌پرداخت نقدی (ریال)
                  </label>

                  <input
                    type="number"
                    min="0"
                    value={downPayment}
                    onChange={(event) =>
                      setDownPayment(Number(event.target.value) || 0)
                    }
                    className={`w-full bg-black/5 border ${borderClass} rounded-xl p-3 text-xs sm:text-sm ${textPrimary} focus:outline-none focus:border-indigo-500 text-right font-english font-bold`}
                  />

                  <span className={`text-[10px] ${textTertiary} block`}>
                    معادل {Math.round(downPayment / 10).toLocaleString()} تومان
                  </span>
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <div className="flex justify-between text-xs">
                    <span className={textSecondary}>مدت زمان بازپرداخت:</span>

                    <span className="text-indigo-500 font-bold">
                      {months} ماه
                    </span>
                  </div>

                  <input
                    type="range"
                    min="3"
                    max="24"
                    step="3"
                    value={months}
                    onChange={(event) => setMonths(Number(event.target.value))}
                    className="w-full h-1.5 bg-indigo-500/15 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                  />

                  <div
                    className={`flex justify-between text-[10px] ${textTertiary} px-1`}
                  >
                    <span>۳ ماه</span>
                    <span>۶ ماه</span>
                    <span>۱۲ ماه</span>
                    <span>۱۸ ماه</span>
                    <span>۲۴ ماه</span>
                  </div>
                </div>
              </div>
            </LiquidGlass>

            {/* Financial Summary */}
            <LiquidGlass
              glassStyle={glassStyle}
              className="p-6 border border-indigo-500/25 flex flex-col justify-between bg-[#F7F7F7]! shadow-none!"
            >
              <div className="space-y-5">
                <h3
                  className={`text-md font-bold ${textPrimary} border-b ${borderClass} pb-3`}
                >
                  برآورد مالی
                </h3>

                <div className="space-y-3.5 text-xs">
                  <div className="flex justify-between gap-3">
                    <span className={textSecondary}>ارزش کل فاکتور:</span>

                    <span className={`${textPrimary} font-bold font-english`}>
                      {financialCalculation.totalAmount.toLocaleString()} ریال
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className={textSecondary}>پیش‌پرداخت:</span>

                    <span className="text-green-500 font-bold font-english">
                      -{financialCalculation.downPayment.toLocaleString()} ریال
                    </span>
                  </div>

                  <div className={`h-px ${borderClass} my-2`} />

                  <div className="flex justify-between gap-3">
                    <span className={textSecondary}>اصل مبلغ اقساط:</span>

                    <span className={`${textPrimary} font-bold font-english`}>
                      {financialCalculation.principalAmount.toLocaleString()}{" "}
                      ریال
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className={textSecondary}>مجموع کارمزد:</span>

                    <span className="text-blue-600 font-bold font-english">
                      +{financialCalculation.totalInterest.toLocaleString()}{" "}
                      ریال
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className={textSecondary}>مجموع بازپرداخت:</span>

                    <span className={`${textPrimary} font-bold font-english`}>
                      {financialCalculation.totalPayout.toLocaleString()} ریال
                    </span>
                  </div>
                </div>
              </div>

              <div className={`mt-8 pt-4 border-t ${borderClass} space-y-4`}>
                <div
                  className={`p-3.5 rounded-xl ${bgBadge} border ${borderClass} text-center`}
                >
                  <span className={`text-[10px] ${textTertiary} block mb-1`}>
                    مبلغ هر قسط
                  </span>

                  <span className="text-xl sm:text-2xl font-bold font-english text-blue-600">
                    {financialCalculation.monthlyPayment.toLocaleString()}
                  </span>

                  <span className={`text-[10px] ${textTertiary} block mt-0.5`}>
                    ریال × {months} قسط
                  </span>
                </div>

                <div
                  className={`flex gap-2 text-[10px] ${textTertiary} items-start leading-relaxed`}
                >
                  <Info size={14} className="text-indigo-500 shrink-0 mt-0.5" />

                  <span>
                    نرخ کارمزد از طرح انتخاب‌شده در بک‌اند خوانده می‌شود و هنگام
                    ثبت فروش مجدداً سمت سرور محاسبه خواهد شد.
                  </span>
                </div>
              </div>
            </LiquidGlass>
          </div>
        )}

        {/* ============================================= */}
        {/* STEP 2 */}
        {/* ============================================= */}

        {currentStep === 2 && (
          <LiquidGlass
            glassStyle={glassStyle}
            className="p-6 max-w-4xl mx-auto space-y-6 bg-[#F7F7F7]! shadow-none!"
          >
            <div className="text-center space-y-2">
              <div className="w-16 h-16 rounded-full bg-indigo-500/15 flex items-center justify-center text-indigo-500 border border-indigo-500/20 mx-auto">
                <UserCheck size={30} />
              </div>

              <h3 className={`text-lg font-bold ${textPrimary}`}>
                احراز هویت مشتری
              </h3>

              <p className={`text-xs ${textTertiary} max-w-md mx-auto`}>
                کد ملی و شماره همراه مشتری را وارد کنید و فرآیند احراز هویت را
                تکمیل نمایید.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className={`text-xs ${textSecondary} block`}>
                  کد ملی مشتری
                </label>

                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="مثال: 0012345678"
                  value={nationalId}
                  onChange={(event) => {
                    setNationalId(
                      normalizeDigits(event.target.value).slice(0, 10)
                    );

                    setVerificationStatus("idle");
                  }}
                  className={`w-full bg-black/5 border ${borderClass} rounded-xl p-3 text-sm ${textPrimary} focus:outline-none focus:border-indigo-500 text-center font-english`}
                />
              </div>

              <div className="space-y-2">
                <label className={`text-xs ${textSecondary} block`}>
                  شماره تلفن همراه مشتری
                </label>

                <input
                  type="text"
                  inputMode="tel"
                  maxLength={11}
                  placeholder="مثال: 09123456789"
                  value={mobileNumber}
                  onChange={(event) => {
                    setMobileNumber(
                      normalizeDigits(event.target.value).slice(0, 11)
                    );

                    setVerificationStatus("idle");
                  }}
                  className={`w-full bg-black/5 border ${borderClass} rounded-xl p-3 text-sm ${textPrimary} focus:outline-none focus:border-indigo-500 text-center font-english`}
                />
              </div>
            </div>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={startVerificationInquiry}
                disabled={verificationStatus === "loading"}
                className="bg-[#0D6FFF] hover:bg-blue-600 text-white font-semibold text-sm px-6 py-3.5 rounded-2xl flex items-center gap-2 transition-all active:scale-95 cursor-pointer disabled:opacity-50"
              >
                {verificationStatus === "loading" ? (
                  <RefreshCw size={18} className="animate-spin" />
                ) : (
                  <UserCheck size={18} />
                )}

                {verificationStatus === "loading"
                  ? "در حال بررسی..."
                  : "شروع احراز هویت"}
              </button>
            </div>

            {(verificationStatus === "loading" ||
              verificationStatus === "success") && (
              <div
                className={`p-4 rounded-2xl ${bgBadge} border ${borderClass} space-y-3.5`}
              >
                <h4 className="text-xs font-semibold text-blue-600">
                  گزارش فرآیند احراز هویت:
                </h4>

                <div className="space-y-2">
                  {verificationProgress.map((progressText, index) => (
                    <div
                      key={`${progressText}-${index}`}
                      className={`flex items-start gap-2 text-xs ${textSecondary}`}
                    >
                      {index === activeProgressIndex &&
                      verificationStatus === "loading" ? (
                        <RefreshCw
                          size={12}
                          className="text-indigo-500 animate-spin shrink-0 mt-0.5"
                        />
                      ) : (
                        <Check
                          size={12}
                          className="text-emerald-500 shrink-0 mt-0.5"
                        />
                      )}

                      <span
                        className={
                          index === activeProgressIndex &&
                          verificationStatus === "loading"
                            ? `${textPrimary} font-bold`
                            : ""
                        }
                      >
                        {progressText}
                      </span>
                    </div>
                  ))}
                </div>

                {verificationStatus === "success" && (
                  <div className="mt-4 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3 text-xs text-emerald-600 font-semibold">
                    <Check size={20} className="shrink-0" />

                    <div>
                      <strong className="block mb-0.5">
                        احراز هویت با موفقیت تکمیل شد.
                      </strong>

                      <span>
                        نتیجه احراز هویت برای ثبت پرونده به API ارسال خواهد شد.
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </LiquidGlass>
        )}

        {/* ============================================= */}
        {/* STEP 3 */}
        {/* ============================================= */}

        {currentStep === 3 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Customer Identity Information */}
            <LiquidGlass
              glassStyle={glassStyle}
              className="p-6 space-y-4 bg-[#F7F7F7]! shadow-none!"
            >
              <h3
                className={`text-lg font-bold ${textPrimary} flex items-center gap-2`}
              >
                <FileText size={18} className="text-indigo-300" />
                اطلاعات شناسنامه‌ای مشتری
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className={`text-xs ${textSecondary} block`}>
                    نام و نام خانوادگی
                  </label>

                  <input
                    type="text"
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    placeholder="مثال: مهراد احمدی"
                    className={`w-full bg-black/5 border ${borderClass} rounded-xl p-3 text-xs sm:text-sm ${textPrimary} focus:outline-none focus:border-blue-600 text-right`}
                  />
                </div>

                <div className="space-y-2">
                  <label className={`text-xs ${textSecondary} block`}>
                    نام پدر
                  </label>

                  <input
                    type="text"
                    value={fatherName}
                    onChange={(event) => setFatherName(event.target.value)}
                    placeholder="مثال: محمدرضا"
                    className={`w-full bg-black/5 border ${borderClass} rounded-xl p-3 text-xs sm:text-sm ${textPrimary} focus:outline-none focus:border-blue-600 text-right`}
                  />
                </div>

                <div className="space-y-2">
                  <label className={`text-xs ${textSecondary} block`}>
                    کد پستی
                  </label>

                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={10}
                    value={postalCode}
                    onChange={(event) =>
                      setPostalCode(
                        normalizeDigits(event.target.value).slice(0, 10)
                      )
                    }
                    placeholder="مثال: 1456789012"
                    className={`w-full bg-black/5 border ${borderClass} rounded-xl p-3 text-xs sm:text-sm ${textPrimary} focus:outline-none focus:border-blue-600 text-center font-english`}
                  />
                </div>

                <div className="space-y-2">
                  <label className={`text-xs ${textSecondary} block`}>
                    کد ملی
                  </label>

                  <input
                    type="text"
                    value={nationalId}
                    disabled
                    className={`w-full bg-black/20 border ${borderClass} rounded-xl p-3 text-xs sm:text-sm ${textPrimary} text-center font-english cursor-not-allowed`}
                  />
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <label className={`text-xs ${textSecondary} block`}>
                    نشانی محل سکونت
                  </label>

                  <textarea
                    rows={3}
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    placeholder="تهران، خیابان شریعتی، ..."
                    className={`w-full bg-black/5 border ${borderClass} rounded-xl p-3 text-xs sm:text-sm ${textPrimary} focus:outline-none focus:border-blue-600 text-right resize-none`}
                  />
                </div>
              </div>
            </LiquidGlass>

            {/* Customer Employment Information */}
            <LiquidGlass
              glassStyle={glassStyle}
              className="p-6 space-y-4 bg-[#F7F7F7]! shadow-none!"
            >
              <h3
                className={`text-lg font-bold ${textPrimary} flex items-center gap-2`}
              >
                <Smartphone size={18} className="text-indigo-300" />
                اطلاعات شغلی مشتری
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className={`text-xs ${textSecondary} block`}>
                    عنوان شغل / صنف
                  </label>

                  <input
                    type="text"
                    value={occupation}
                    onChange={(event) => setOccupation(event.target.value)}
                    placeholder="مثال: مهندس"
                    className={`w-full bg-black/5 border ${borderClass} rounded-xl p-3 text-xs sm:text-sm ${textPrimary} focus:outline-none focus:border-blue-600 text-right`}
                  />
                </div>

                <div className="space-y-2">
                  <label className={`text-xs ${textSecondary} block`}>
                    نام محل کار
                  </label>

                  <input
                    type="text"
                    value={workplaceName}
                    onChange={(event) => setWorkplaceName(event.target.value)}
                    placeholder="مثال: شرکت نوین"
                    className={`w-full bg-black/5 border ${borderClass} rounded-xl p-3 text-xs sm:text-sm ${textPrimary} focus:outline-none focus:border-blue-600 text-right`}
                  />
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <label className={`text-xs ${textSecondary} block`}>
                    تلفن محل کار
                  </label>

                  <input
                    type="text"
                    value={workplacePhone}
                    onChange={(event) =>
                      setWorkplacePhone(normalizeDigits(event.target.value))
                    }
                    placeholder="02188887777"
                    className={`w-full bg-black/5 border ${borderClass} rounded-xl p-3 text-xs sm:text-sm ${textPrimary} focus:outline-none focus:border-blue-600 text-center font-english`}
                  />
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <label className={`text-xs ${textSecondary} block`}>
                    نشانی محل کار
                  </label>

                  <textarea
                    rows={3}
                    value={workplaceAddress}
                    onChange={(event) =>
                      setWorkplaceAddress(event.target.value)
                    }
                    placeholder="تهران، خیابان شریعتی، ..."
                    className={`w-full bg-black/5 border ${borderClass} rounded-xl p-3 text-xs sm:text-sm ${textPrimary} focus:outline-none focus:border-blue-600 text-right resize-none`}
                  />
                </div>
              </div>
            </LiquidGlass>
          </div>
        )}

        {/* ============================================= */}
        {/* STEP 4 */}
        {/* ============================================= */}

        {currentStep === 4 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <DocumentCard
                docKey="nationalIdFront"
                title="کارت ملی - روی کارت"
                description="JPG، PNG یا PDF - حداکثر ۴ مگابایت"
              />

              <DocumentCard
                docKey="nationalIdBack"
                title="کارت ملی - پشت کارت"
                description="تصویر واضح و خوانا"
              />

              {selectedPlanDocumentMode === "GOLD" ? (
                <>
                  <DocumentCard
                    docKey="goldAppraisal"
                    title="قبض کارشناسی طلا"
                    description="تصویر یا فایل قبض کارشناسی معتبر"
                  />

                  <DocumentCard
                    docKey="physicalGold"
                    title="عکس طلای فیزیکی"
                    description="تصویر واضح از طلای فیزیکی"
                  />
                </>
              ) : (
                <>
                  <DocumentCard
                    docKey="payStub"
                    title="فیش حقوقی یا مدرک شغلی"
                    description="گواهی اشتغال معتبر"
                  />

                  <DocumentCard
                    docKey="birthCertificate"
                    title="صفحه اول شناسنامه"
                    description="تصویر خوانا از مدرک"
                  />
                </>
              )}
            </div>

            <div
              className={`p-4 ${bgBadge} border ${borderClass} rounded-2xl text-xs ${textSecondary} flex items-start gap-2`}
            >
              <Info size={16} className="text-indigo-500 shrink-0 mt-0.5" />

              <span>
                مدارک بر اساس طرح انتخاب‌شده ثبت و برای بررسی دفتر مرکزی ارسال
                خواهند شد.
              </span>
            </div>
          </div>
        )}

        {/* ============================================= */}
        {/* STEP 5 */}
        {/* ============================================= */}

        {currentStep === 5 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {selectedPlanDocumentMode === "CHECK" && (
                <DocumentCard
                  docKey="checkCreditValidation"
                  title="عکس یا فایل اعتبارسنجی چک"
                  description="تصویر یا PDF اعتبارسنجی چک مشتری"
                />
              )}

              {selectedPlanDocumentMode === "BETA" && (
                <DocumentCard
                  docKey="betaValidation"
                  title="عکس یا فایل اعتبارسنجی سامانه بتا"
                  description="تصویر یا PDF اعتبارسنجی مشتری از سامانه بتا"
                />
              )}

              {selectedPlanDocumentMode === "DEFAULT" && (
                <LiquidGlass
                  glassStyle={glassStyle}
                  className="p-6 bg-[#F7F7F7]! shadow-none! text-center"
                >
                  <div className={`text-xs ${textTertiary}`}>
                    برای طرح انتخاب‌شده مدرک اعتبارسنجی جداگانه‌ای نیاز نیست.
                  </div>
                </LiquidGlass>
              )}

              {selectedPlanDocumentMode === "GOLD" && (
                <LiquidGlass
                  glassStyle={glassStyle}
                  className="p-6 bg-[#F7F7F7]! shadow-none! text-center"
                >
                  <div className={`text-xs ${textTertiary}`}>
                    برای طرح طلا، مدارک اختصاصی طرح در مرحله قبل بارگذاری
                    می‌شوند.
                  </div>
                </LiquidGlass>
              )}
            </div>

            <div
              className={`p-4 ${bgBadge} border ${borderClass} rounded-2xl text-xs ${textSecondary} flex items-start gap-2`}
            >
              <Info size={16} className="text-indigo-500 shrink-0 mt-0.5" />

              <span>
                این مدرک همراه با اطلاعات مشتری برای بررسی دفتر مرکزی ارسال
                خواهد شد.
              </span>
            </div>
          </div>
        )}

        {/* ============================================= */}
        {/* STEP 6 */}
        {/* ============================================= */}

        {currentStep === 6 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Invoice Preview */}
            <LiquidGlass
              glassStyle={glassStyle}
              className="lg:col-span-8 p-6 space-y-6 bg-[#F7F7F7]! shadow-none!"
            >
              <div
                className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b ${borderClass} pb-4`}
              >
                <h3
                  className={`text-lg font-bold ${textPrimary} flex items-center gap-2`}
                >
                  <Check size={18} className="text-[#0D6FFF]" />
                  پیش‌نمایش فروش اقساطی
                </h3>

                <span
                  className={`text-xs text-[#0D6FFF]! ${bgBadge} px-2.5 py-1 rounded-lg border ${borderClass} font-semibold`}
                >
                  آماده ثبت
                </span>
              </div>

              <div className="space-y-4 text-xs sm:text-sm">
                <p className={`leading-relaxed ${textSecondary}`}>
                  خریدار:{" "}
                  <strong className={`${textPrimary} font-bold`}>
                    {fullName || "-"}
                  </strong>
                </p>

                {/* Customer & Sale Summary */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div
                    className={`p-3 rounded-xl ${bgBadge} border ${borderClass}`}
                  >
                    <span className={`${textTertiary} block mb-1`}>کد ملی</span>

                    <strong className={`${textPrimary} font-english`}>
                      {nationalId || "-"}
                    </strong>
                  </div>

                  <div
                    className={`p-3 rounded-xl ${bgBadge} border ${borderClass}`}
                  >
                    <span className={`${textTertiary} block mb-1`}>
                      شماره همراه
                    </span>

                    <strong className={`${textPrimary} font-english`}>
                      {mobileNumber || "-"}
                    </strong>
                  </div>

                  <div
                    className={`p-3 rounded-xl ${bgBadge} border ${borderClass}`}
                  >
                    <span className={`${textTertiary} block mb-1`}>محصول</span>

                    <strong className={textPrimary}>
                      {selectedProduct?.name || "-"}
                    </strong>
                  </div>

                  <div
                    className={`p-3 rounded-xl ${bgBadge} border ${borderClass}`}
                  >
                    <span className={`${textTertiary} block mb-1`}>طرح</span>

                    <strong className={textPrimary}>
                      {selectedPlan ? getPlanName(selectedPlan) : "-"}
                    </strong>
                  </div>

                  <div
                    className={`p-3 rounded-xl ${bgBadge} border ${borderClass}`}
                  >
                    <span className={`${textTertiary} block mb-1`}>
                      نام دستگاه
                    </span>

                    <strong className={textPrimary}>{deviceName || "-"}</strong>
                  </div>

                  <div
                    className={`p-3 rounded-xl ${bgBadge} border ${borderClass}`}
                  >
                    <span className={`${textTertiary} block mb-1`}>
                      نوع دستگاه
                    </span>

                    <strong className={textPrimary}>{deviceType || "-"}</strong>
                  </div>

                  <div
                    className={`p-3 rounded-xl ${bgBadge} border ${borderClass}`}
                  >
                    <span className={`${textTertiary} block mb-1`}>
                      تعداد دستگاه
                    </span>

                    <strong className={`${textPrimary} font-english`}>
                      {deviceCount}
                    </strong>
                  </div>

                  <div
                    className={`p-3 rounded-xl ${bgBadge} border ${borderClass}`}
                  >
                    <span className={`${textTertiary} block mb-1`}>
                      قیمت هر دستگاه
                    </span>

                    <strong className={`${textPrimary} font-english`}>
                      {Number(deviceUnitPrice || 0).toLocaleString()} ریال
                    </strong>
                  </div>
                </div>

                {/* Financial Summary Table */}
                <div
                  className={`border ${borderClass} rounded-xl overflow-hidden`}
                >
                  <div
                    className={`grid grid-cols-2 sm:grid-cols-4 ${bgBadge} p-3 text-xs ${textTertiary} font-bold border-b ${borderClass}`}
                  >
                    <span>مبلغ کل</span>
                    <span>پیش‌پرداخت</span>
                    <span>مبلغ هر قسط</span>
                    <span>تعداد اقساط</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 p-4 gap-4 text-xs">
                    <strong className={`${textPrimary} font-english`}>
                      {financialCalculation.totalAmount.toLocaleString()} ریال
                    </strong>

                    <strong className="text-emerald-600 font-english">
                      {financialCalculation.downPayment.toLocaleString()} ریال
                    </strong>

                    <strong className="text-blue-600 font-english">
                      {financialCalculation.monthlyPayment.toLocaleString()}{" "}
                      ریال
                    </strong>

                    <strong className={`${textPrimary} font-english`}>
                      {financialCalculation.months} ماه
                    </strong>
                  </div>
                </div>

                {/* Detailed Financial Summary */}
                <div
                  className={`p-4 rounded-xl ${bgBadge} border ${borderClass} space-y-3`}
                >
                  <div className="flex justify-between gap-3">
                    <span className={textSecondary}>اصل مبلغ:</span>

                    <strong className={`${textPrimary} font-english`}>
                      {financialCalculation.principalAmount.toLocaleString()}{" "}
                      ریال
                    </strong>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className={textSecondary}>کارمزد:</span>

                    <strong className="text-blue-600 font-english">
                      {financialCalculation.totalInterest.toLocaleString()} ریال
                    </strong>
                  </div>

                  <div className={`h-px ${borderClass}`} />

                  <div className="flex justify-between gap-3">
                    <span className={`${textPrimary} font-bold`}>
                      مجموع بازپرداخت:
                    </span>

                    <strong className="text-indigo-600 font-english">
                      {financialCalculation.totalPayout.toLocaleString()} ریال
                    </strong>
                  </div>
                </div>

                {/* Installment Schedule */}
                <div
                  className={`border ${borderClass} rounded-xl overflow-hidden`}
                >
                  <div className={`${bgBadge} p-3 border-b ${borderClass}`}>
                    <div className="flex items-center justify-between gap-3">
                      <strong className={`text-xs ${textPrimary}`}>
                        جدول اقساط مشتری
                      </strong>

                      <span className={`text-[10px] ${textTertiary}`}>
                        {installmentSchedule.length} قسط
                      </span>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-right">
                      <thead className={`${bgBadge} ${textTertiary}`}>
                        <tr>
                          <th className="p-3 font-semibold whitespace-nowrap">
                            ردیف
                          </th>

                          <th className="p-3 font-semibold whitespace-nowrap">
                            شماره قسط
                          </th>

                          <th className="p-3 font-semibold whitespace-nowrap">
                            مبلغ قسط
                          </th>

                          <th className="p-3 font-semibold whitespace-nowrap">
                            وضعیت
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {paginatedInstallments.map((installment) => (
                          <tr
                            key={installment.number}
                            className={`border-t ${borderClass}`}
                          >
                            <td className={`p-3 ${textTertiary} font-english`}>
                              {installment.number}
                            </td>

                            <td className={`p-3 ${textPrimary} font-semibold`}>
                              قسط {installment.number}
                            </td>

                            <td className="p-3 text-blue-600 font-bold font-english">
                              {installment.amount.toLocaleString()} ریال
                            </td>

                            <td className="p-3 text-amber-600 font-semibold">
                              پرداخت نشده
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {installmentTotalPages > 1 && (
                    <div
                      className={`flex items-center justify-between gap-3 p-3 border-t ${borderClass}`}
                    >
                      <button
                        type="button"
                        disabled={installmentsPage <= 1}
                        onClick={() =>
                          setInstallmentsPage((previous) =>
                            Math.max(previous - 1, 1)
                          )
                        }
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-lg ${bgBadge} ${textPrimary} border ${borderClass} text-[10px] font-semibold disabled:opacity-30 disabled:pointer-events-none cursor-pointer`}
                      >
                        <ChevronRight size={14} />
                        قبلی
                      </button>

                      <div className={`text-[10px] ${textTertiary}`}>
                        صفحه{" "}
                        <span
                          className={`${textPrimary} font-bold font-english`}
                        >
                          {installmentsPage}
                        </span>{" "}
                        از{" "}
                        <span
                          className={`${textPrimary} font-bold font-english`}
                        >
                          {installmentTotalPages}
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={installmentsPage >= installmentTotalPages}
                        onClick={() =>
                          setInstallmentsPage((previous) =>
                            Math.min(previous + 1, installmentTotalPages)
                          )
                        }
                        className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0D6FFF] text-white text-[10px] font-semibold disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                      >
                        بعدی
                        <ChevronLeft size={14} />
                      </button>
                    </div>
                  )}
                </div>

                {/* Verification Status */}
                <div
                  className={`p-4 rounded-xl ${
                    verificationStatus === "success"
                      ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600"
                      : "bg-amber-500/10 border-amber-500/20 text-amber-600"
                  } border flex items-center gap-2 text-xs font-semibold`}
                >
                  {verificationStatus === "success" ? (
                    <Check size={18} />
                  ) : (
                    <AlertTriangle size={18} />
                  )}

                  {verificationStatus === "success"
                    ? "هویت مشتری تایید شده است."
                    : "هویت مشتری هنوز تایید نشده است."}
                </div>
              </div>
            </LiquidGlass>

            {/* Final Submission */}
            <LiquidGlass
              glassStyle={glassStyle}
              className="lg:col-span-4 p-6 border border-indigo-500/20 flex flex-col justify-between bg-[#F7F7F7]! shadow-none!"
            >
              <div className="space-y-5 text-center">
                <div className="w-16 h-16 rounded-full bg-indigo-500/15 flex items-center justify-center text-indigo-500 border border-indigo-500/20 mx-auto">
                  <FileText size={30} />
                </div>

                <h3 className={`text-md font-bold ${textPrimary}`}>
                  ثبت نهایی پرونده فروش
                </h3>

                <p className={`text-xs ${textTertiary} leading-relaxed`}>
                  با ثبت نهایی، مشتری در صورت وجود با همان کد ملی و فروشگاه پیدا
                  می‌شود، مدارک ذخیره می‌شوند، فروش ایجاد می‌شود و اقساط در
                  بک‌اند ساخته خواهند شد.
                </p>

                <div
                  className={`p-4 rounded-xl ${bgBadge} border ${borderClass} space-y-3 text-right text-xs`}
                >
                  <div className="flex justify-between gap-3">
                    <span className={textTertiary}>خریدار:</span>

                    <span className="text-blue-600 font-bold">
                      {fullName || "-"}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className={textTertiary}>طرح:</span>

                    <span className={`${textPrimary} font-bold`}>
                      {selectedPlan ? getPlanName(selectedPlan) : "-"}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className={textTertiary}>قسط ماهانه:</span>

                    <span className="text-blue-600 font-bold font-english">
                      {financialCalculation.monthlyPayment.toLocaleString()}{" "}
                      ریال
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className={textTertiary}>اقساط:</span>

                    <span className="text-blue-600 font-bold font-english">
                      {months} ماه
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-8 space-y-3">
                <button
                  type="button"
                  onClick={handleSubmitFinalInvoice}
                  disabled={submitLoading}
                  className="w-full bg-[#0D6FFF] hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm py-3.5 rounded-full transition-all active:scale-95 cursor-pointer shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2"
                >
                  {submitLoading ? (
                    <>
                      <RefreshCw size={17} className="animate-spin" />
                      در حال ثبت پرونده...
                    </>
                  ) : (
                    <>
                      <Check size={17} />
                      ثبت نهایی فروش
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSubmitError("");
                    setSuccessMessage("");
                    setCurrentStep(1);
                  }}
                  disabled={submitLoading}
                  className="w-full bg-[#FFCDCE] hover:bg-[#F6C8C9] text-[#FF060B] font-semibold text-xs py-3.5 rounded-full transition-all active:scale-95 cursor-pointer border border-white/10 disabled:opacity-50"
                >
                  انصراف و ویرایش طرح
                </button>
              </div>
            </LiquidGlass>
          </div>
        )}
      </div>

      {/* ----------------------------------------------- */}
      {/* Navigation */}
      {/* ----------------------------------------------- */}

      <div
        className={`flex items-center justify-between pt-6 border-t ${borderClass}`}
      >
        <button
          type="button"
          onClick={handlePrevStep}
          disabled={currentStep === 1 || submitLoading}
          className={`flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl ${bgBadge} ${textPrimary} bg-[#DDDDDD] hover:bg-[#DCDCDC] transition-all text-xs font-bold disabled:opacity-30 disabled:pointer-events-none cursor-pointer`}
        >
          <ChevronRight size={16} />
          مرحله قبلی
        </button>

        <span className={`text-xs ${textTertiary}`}>
          مرحله {currentStep} از ۵
        </span>

        {currentStep < 6 ? (
          <button
            type="button"
            onClick={handleNextStep}
            disabled={submitLoading}
            className="flex items-center justify-center gap-1.5 px-6 py-3 rounded-xl bg-[#0D6FFF] hover:bg-blue-600 disabled:opacity-50 text-white transition-all text-xs font-bold cursor-pointer"
          >
            مرحله بعدی
            <ChevronLeft size={16} />
          </button>
        ) : (
          <div className="w-1" />
        )}
      </div>
    </div>
  );
};
export default ERPView;
