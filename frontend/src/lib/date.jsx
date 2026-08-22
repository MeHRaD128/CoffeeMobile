/**
 * تبدیل تاریخ میلادی به تاریخ شمسی
 *
 * ورودی‌های قابل قبول:
 * - "2026-07-21"
 * - "2026-07-21T14:30:00Z"
 * - "2026-07-21T14:30:00+03:30"
 * - Date object
 */
export function formatPersianDate(value) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("fa-IR", {
    calendar: "persian",
    numberingSystem: "arabext",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/**
 * تبدیل تاریخ میلادی به تاریخ و ساعت شمسی
 *
 * خروجی نمونه:
 * ۱۴۰۵/۰۴/۳۰، ۱۸:۴۵
 */
export function formatPersianDateTime(value) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("fa-IR", {
    calendar: "persian",
    numberingSystem: "arabext",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/**
 * فقط ساعت شمسی
 *
 * خروجی نمونه:
 * ۱۸:۴۵
 */
export function formatPersianTime(value) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/**
 * تاریخ و ساعت با ثانیه
 *
 * خروجی نمونه:
 * ۱۴۰۵/۰۴/۳۰، ۱۸:۴۵:۲۳
 */
export function formatPersianDateTimeWithSeconds(value) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("fa-IR", {
    calendar: "persian",
    numberingSystem: "arabext",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(date);
}

/**
 * تاریخ کامل و خوانا
 *
 * خروجی نمونه:
 * سه‌شنبه، ۳۰ تیر ۱۴۰۵
 */
export function formatPersianLongDate(value) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("fa-IR", {
    calendar: "persian",
    numberingSystem: "arabext",
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

/**
 * فقط سال شمسی
 *
 * خروجی نمونه:
 * ۱۴۰۵
 */
export function formatPersianYear(value) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("fa-IR", {
    calendar: "persian",
    numberingSystem: "arabext",
    year: "numeric",
  }).format(date);
}

/**
 * فقط ماه و سال شمسی
 *
 * خروجی نمونه:
 * تیر ۱۴۰۵
 */
export function formatPersianMonthYear(value) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("fa-IR", {
    calendar: "persian",
    numberingSystem: "arabext",
    month: "long",
    year: "numeric",
  }).format(date);
}

/**
 * محاسبه تعداد روز باقی‌مانده تا یک تاریخ
 *
 * نتیجه:
 * 5   => پنج روز باقی مانده
 * 0   => امروز
 * -2  => دو روز گذشته
 */
export function getDaysRemaining(value) {
  if (!value) return null;

  const targetDate = new Date(value);

  if (Number.isNaN(targetDate.getTime())) {
    return null;
  }

  const today = new Date();

  targetDate.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  const difference = targetDate.getTime() - today.getTime();

  return Math.ceil(difference / (1000 * 60 * 60 * 24));
}

/**
 * متن خوانا برای وضعیت سررسید
 */
export function getDueDateStatus(value) {
  const daysRemaining = getDaysRemaining(value);

  if (daysRemaining === null) {
    return {
      days: null,
      text: "تاریخ نامعتبر",
      status: "invalid",
    };
  }

  if (daysRemaining > 0) {
    return {
      days: daysRemaining,
      text: `${daysRemaining} روز تا سررسید`,
      status: "upcoming",
    };
  }

  if (daysRemaining === 0) {
    return {
      days: 0,
      text: "امروز سررسید می‌شود",
      status: "today",
    };
  }

  return {
    days: Math.abs(daysRemaining),
    text: `${Math.abs(daysRemaining)} روز از سررسید گذشته`,
    status: "overdue",
  };
}

/**
 * تبدیل تاریخ به ISO برای ارسال به بک‌اند
 *
 * استفاده:
 * formatToISOString(new Date())
 */
export function formatToISOString(value) {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date.toISOString();
}

/**
 * بررسی معتبر بودن تاریخ
 */
export function isValidDate(value) {
  if (!value) return false;

  const date = new Date(value);

  return !Number.isNaN(date.getTime());
}
