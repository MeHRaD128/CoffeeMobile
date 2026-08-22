import React, { useState, useEffect, useRef } from "react";
import {
  Send,
  CheckCircle2,
  Clock,
  PlusCircle,
  MessageSquare,
  ShieldAlert,
} from "lucide-react";
import { LiquidGlass } from "./LiquidGlass";

export const TicketingView = ({ glassStyle, USERNAME }) => {
  const [tickets, setTickets] = useState([
    {
      id: 1042,
      subject: "درخواست افزایش سقف اعتبار فروش اقساطی شعبه ونک",
      category: "مالی",
      priority: "مهم",
      status: "in_progress",
      date: "۱ ساعت پیش",
      messages: [
        {
          sender: "user",
          text: "با سلام، حجم تقاضا برای خرید اقساطی آیفون ۱۶ پرو مکس بالا رفته و سقف ۵ میلیارد ریالی شعبه ما رو به اتمامه. لطفاً سقف رو افزایش بدید.",
          time: "۱۰:۱۵",
        },
        {
          sender: "agent",
          text: `سلام ${USERNAME} عزیز، درخواست شما جهت بررسی سوابق فروش ماهیانه به بخش مالی ارجاع شد. تا دقایقی دیگر نتیجه نهایی اعلام می‌شود.`,
          time: "۱۰:۴۵",
        },
      ],
    },
    {
      id: 1039,
      subject: "خطا در استعلام سامانه شاهکار کد ملی خریدار",
      category: "فنی",
      priority: "فوری",
      status: "open",
      date: "۲ ساعت پیش",
      messages: [
        {
          sender: "user",
          text: "سلام، موقع ثبت مدارک کدملی آقای علی بهرامی، بخش استعلام شاهکار با خطای timeout مواجه میشه. لطفاً بررسی کنید.",
          time: "۰۹:۳۰",
        },
        {
          sender: "agent",
          text: "سلام همکار گرامی، سامانه سازمان تنظیم مقررات به مدت ۲۰ دقیقه دچار اختلال زیرساختی شده بود. در حال حاضر مشکل برطرف گردیده، لطفاً مجدداً تلاش نمایید.",
          time: "۰۹:۴۲",
        },
        {
          sender: "user",
          text: "ممنون، تست کردم و احراز هویت با موفقیت انجام شد.",
          time: "۰۹:۴۵",
        },
      ],
    },
    {
      id: 1012,
      subject: "ارسال فاکتور کاغذی و بنرهای تبلیغاتی کافه قسطی",
      category: "عمومی",
      priority: "عادی",
      status: "resolved",
      date: "دیروز",
      messages: [
        {
          sender: "user",
          text: "سلام، بنرهای جدید طراحی شده شعبه برای چاپ با کیفیت بالا رو کجا می‌تونم دانلود کنم؟",
          time: "دیروز ۱۱:۰۰",
        },
        {
          sender: "agent",
          text: "سلام، بنرهای باکیفیت به همراه لوگوهای وکتور در بخش «تنظیمات سیستم > مستندات برند» بارگذاری شده است. می‌توانید دریافت کنید.",
          time: "دیروز ۱۱:۱۵",
        },
      ],
    },
  ]);

  const [selectedTicketId, setSelectedTicketId] = useState(1042);
  const [typedMessage, setTypedMessage] = useState("");
  const [isBotTyping, setIsBotTyping] = useState(false);

  const [showNewTicketForm, setShowNewTicketForm] = useState(false);
  const [newSubject, setNewSubject] = useState("");
  const [newCategory, setNewCategory] = useState("مالی");
  const [newPriority, setNewPriority] = useState("عادی");
  const [newText, setNewText] = useState("");

  const chatEndRef = useRef(null);

  const isLight =
    glassStyle.theme === "light" ||
    glassStyle.theme === "white_light" ||
    glassStyle.theme === "ice";

  const textPrimary = isLight ? "text-slate-900" : "text-[#262626]";
  const textSecondary = isLight ? "text-slate-600" : "text-white/70";
  const textTertiary = isLight ? "text-slate-500" : "text-[#262626]";
  const borderClass = isLight ? "border-slate-900/10" : "border-white/10";
  const bgBadge = isLight ? "bg-slate-950/5" : "bg-white/5";

  useEffect(() => {
    // chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [tickets, selectedTicketId, isBotTyping]);

  const activeTicket =
    tickets.find((t) => t.id === selectedTicketId) || tickets[0];

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!typedMessage.trim()) return;

    const userMsgText = typedMessage;
    const timeNow = new Date().toLocaleTimeString("fa-IR", {
      hour: "2-digit",
      minute: "2-digit",
    });

    setTickets((prevTickets) =>
      prevTickets.map((t) => {
        if (t.id === selectedTicketId) {
          return {
            ...t,
            messages: [
              ...t.messages,
              { sender: "user", text: userMsgText, time: timeNow },
            ],
          };
        }
        return t;
      })
    );

    setTypedMessage("");
    setIsBotTyping(true);

    setTimeout(() => {
      let botResponse = "";
      if (
        userMsgText.includes("افزایش") ||
        userMsgText.includes("اعتبار") ||
        userMsgText.includes("سقف")
      ) {
        botResponse = `همکار محترم شعبه ونک، درخواست افزایش سقف شما با موفقیت توسط مدیریت تایید گردید. مبلغ ۱.۵ میلیارد ریال به سقف تضمین شما اضافه شد. هم‌اکنون می‌توانید قرارداد جدید ثبت کنید.`;
      } else if (userMsgText.includes("تست") || userMsgText.includes("سلام")) {
        botResponse = `سلام خسته نباشید. پشتیبانی شعب کافه قسطی در خدمت شماست. چطور می‌تونم بهتون کمک کنم؟`;
      } else {
        botResponse = `پیام شما دریافت شد. در حال بررسی پرونده و هماهنگی با کارشناس ارشد مالی هستیم. لطفاً شکیبا باشید (کد رهگیری پشتیبانی: #${activeTicket.id}).`;
      }

      setTickets((prevTickets) =>
        prevTickets.map((t) => {
          if (t.id === selectedTicketId) {
            return {
              ...t,
              status: "in_progress",
              messages: [
                ...t.messages,
                { sender: "agent", text: botResponse, time: timeNow },
              ],
            };
          }
          return t;
        })
      );
      setIsBotTyping(false);
    }, 1500);
  };

  const handleCreateTicket = (e) => {
    e.preventDefault();
    if (!newSubject.trim() || !newText.trim()) {
      alert("لطفاً عنوان و متن پیام را وارد کنید.");
      return;
    }

    const newTicketObj = {
      id: Math.floor(Math.random() * 9000) + 1000,
      subject: newSubject,
      category: newCategory,
      priority: newPriority,
      status: "open",
      date: "هم‌اکنون",
      messages: [{ sender: "user", text: newText, time: "هم‌اکنون" }],
    };

    setTickets([newTicketObj, ...tickets]);
    setSelectedTicketId(newTicketObj.id);

    setNewSubject("");
    setNewCategory("مالی");
    setNewPriority("عادی");
    setNewText("");
    setShowNewTicketForm(false);
  };

  return (
    <div dir="rtl" className="flex-1 flex flex-col gap-6 min-h-0">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-2">
        <div>
          <span className={`text-xl sm:text-3xl font-bold ${textPrimary}`}>
            سامانه پشتیبانی و تیکتینگ شعب
          </span>
          <p className={`text-xs ${textTertiary}`}>
            ارتباط زنده با پشتیبانی مالی، فنی و حقوقی مرکزی کافه قسطی
          </p>
        </div>

        <button
          onClick={() => setShowNewTicketForm(true)}
          className="flex items-center justify-center gap-1.5 bg-[#0D6FFF] hover:bg-blue-600 text-white font-bold text-xs px-3 py-3 rounded-xl transition-all active:scale-95 cursor-pointer self-start sm:self-auto shadow-md"
        >
          <PlusCircle size={16} />
          ثبت تیکت جدید
        </button>
      </div>

      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <LiquidGlass
          glassStyle={glassStyle}
          className="lg:col-span-4 p-4 flex flex-col h-[58vh] min-h-130 bg-[#F7F7F7]! shadow-none! justify-between space-y-0"
        >
          <div className="space-y-3 min-h-0">
            <h3
              className={`text-xl font-bold ${textPrimary} border-b ${borderClass} pb-3`}
            >
              لیست تیکت‌های شما
            </h3>

            <div className="space-y-2 max-h-[50vh] overflow-y-auto no-scrollbar">
              {tickets.map((t) => {
                const isActive = t.id === selectedTicketId;
                const lastMsg = t.messages[t.messages.length - 1];

                return (
                  <div
                    key={t.id}
                    onClick={() => {
                      setSelectedTicketId(t.id);
                      setShowNewTicketForm(false);
                    }}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer text-right ${
                      isActive
                        ? "bg-[#2962D9] text-white border-indigo-500/30 shadow-lg"
                        : `${bgBadge} ${borderClass} hover:bg-indigo-500/10 ${textSecondary}`
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span
                        className={`text-[10px] ${
                          isActive ? "text-white/60" : textTertiary
                        } font-english`}
                      >
                        #{t.id}
                      </span>

                      <span
                        className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                          t.priority === "فوری"
                            ? "bg-rose-500/20 text-rose-600 border border-rose-500/30"
                            : t.priority === "مهم"
                            ? "bg-amber-500/20 text-amber-600 border border-amber-500/30"
                            : `${bgBadge} ${
                                isActive ? "text-green-500" : textSecondary
                              }`
                        }`}
                      >
                        {t.priority}
                      </span>
                    </div>

                    <h4
                      className={`text-xs sm:text-sm font-bold truncate mb-1.5 ${
                        isActive ? "text-white" : textPrimary
                      }`}
                    >
                      {t.subject}
                    </h4>
                    <p
                      className={`text-[11px] truncate mb-2 ${
                        isActive ? "text-white/85" : textTertiary
                      }`}
                    >
                      {lastMsg ? lastMsg.text : ""}
                    </p>

                    <div
                      className={`flex justify-between items-center text-[10px] pt-2 border-t ${
                        isActive ? "border-white/10" : borderClass
                      }`}
                    >
                      <span
                        className={
                          isActive
                            ? "text-white/70"
                            : "text-indigo-500 font-semibold"
                        }
                      >
                        دسته: {t.category}
                      </span>
                      <span className="flex items-center gap-1">
                        {t.status === "open" && (
                          <Clock size={10} className="text-amber-500" />
                        )}
                        {t.status === "in_progress" && (
                          <Clock
                            size={10}
                            className={
                              isActive ? "text-white" : "text-indigo-500"
                            }
                          />
                        )}
                        {t.status === "resolved" && (
                          <CheckCircle2
                            size={10}
                            className="text-emerald-500"
                          />
                        )}
                        <span
                          className={isActive ? "text-white" : textSecondary}
                        >
                          {t.status === "open"
                            ? "جدید"
                            : t.status === "in_progress"
                            ? "در جریان"
                            : "بسته شده"}
                        </span>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div
            className={`pt-4 border-t ${borderClass} text-xs ${textTertiary} text-center`}
          >
            <span>ساعت کاری پشتیبانی: شنبه تا چهارشنبه ۹ الی ۱۸</span>
          </div>
        </LiquidGlass>

        <LiquidGlass
          glassStyle={glassStyle}
          className={`lg:col-span-8 p-6 flex flex-col h-[58vh] min-h-130 border bg-[#F7F7F7]! shadow-none! ${borderClass}`}
        >
          {showNewTicketForm ? (
            <form
              onSubmit={handleCreateTicket}
              className="flex-1 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-4">
                <div
                  className={`flex items-center justify-between border-b ${borderClass} pb-3`}
                >
                  <h3
                    className={`text-base font-bold ${textPrimary} flex items-center gap-2`}
                  >
                    <PlusCircle size={18} className="text-indigo-500" />
                    ایجاد درخواست پشتیبانی جدید
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowNewTicketForm(false)}
                    className={`text-xs cursor-pointer ${textSecondary} hover:${textPrimary}`}
                  >
                    انصراف
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2 space-y-2">
                    <label className={`text-xs ${textSecondary} block`}>
                      عنوان تیکت
                    </label>
                    <input
                      type="text"
                      value={newSubject}
                      onChange={(e) => setNewSubject(e.target.value)}
                      placeholder="مثال: مشکل در ثبت مدارک یا تسویه پیش‌پرداخت..."
                      className={`w-full bg-black/5 border ${borderClass} rounded-xl p-3 text-xs ${textPrimary} focus:outline-none focus:border-[#2962D9] text-right`}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className={`text-xs ${textSecondary} block`}>
                      دپارتمان
                    </label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className={`w-full bg-black/5 border ${borderClass} rounded-xl p-3 text-xs ${textPrimary} focus:outline-none focus:border-[#2962D9] text-right`}
                    >
                      <option value="مالی">امور مالی و سود اقساط</option>
                      <option value="فنی">پشتیبانی فنی نرم‌افزار</option>
                      <option value="عمومی">سوالات عمومی شعب</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className={`text-xs ${textSecondary} block`}>
                      اولویت تیکت
                    </label>
                    <select
                      value={newPriority}
                      onChange={(e) => setNewPriority(e.target.value)}
                      className={`w-full bg-black/5 border ${borderClass} rounded-xl p-3 text-xs ${textPrimary} focus:outline-none focus:border-[#2962D9] text-right`}
                    >
                      <option value="عادی">عادی</option>
                      <option value="مهم">مهم</option>
                      <option value="فوری">فوری</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className={`text-xs ${textSecondary} block`}>
                    شرح مشکل یا درخواست شما
                  </label>
                  <textarea
                    rows={5}
                    value={newText}
                    onChange={(e) => setNewText(e.target.value)}
                    placeholder="جزئیات دقیق درخواست خود را بنویسید..."
                    className={`w-full bg-black/5 border ${borderClass} rounded-xl p-3.5 text-xs ${textPrimary} focus:outline-none focus:border-[#2962D9] text-right resize-none`}
                  />
                </div>
              </div>

              <div
                className={`pt-4 border-t ${borderClass} flex justify-end gap-2`}
              >
                <button
                  type="button"
                  onClick={() => setShowNewTicketForm(false)}
                  className={`px-5 py-3 rounded-xl text-xs font-bold cursor-pointer bg-[#DDDDDD] border-white/10 text-[#0D0D0D] hover:bg-[#DCDCDC] ${bgBadge} ${textSecondary}`}
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-3 py-3 rounded-xl text-xs font-bold bg-[#0D6FFF] hover:bg-blue-600 active:scale-95 text-white cursor-pointer"
                >
                  ارسال تیکت به پشتیبانی
                </button>
              </div>
            </form>
          ) : (
            <>
              <div
                className={`flex items-center justify-between border-b ${borderClass} pb-3 mb-4 shrink-0`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl bg-indigo-500/15 flex items-center justify-center text-indigo-500 border ${borderClass}`}
                  >
                    <MessageSquare size={18} />
                  </div>
                  <div>
                    <h3 className={`text-sm font-bold ${textPrimary}`}>
                      {activeTicket.subject}
                    </h3>
                    <p className={`text-[10px] ${textTertiary} font-english`}>
                      کد تیکت: #{activeTicket.id} • دپارتمان:{" "}
                      {activeTicket.category}
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold border ${
                    activeTicket.status === "open"
                      ? "bg-amber-500/10 text-amber-600 border-amber-500/20"
                      : activeTicket.status === "in_progress"
                      ? "bg-indigo-500/10 text-indigo-600 border-indigo-500/20"
                      : "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                  }`}
                >
                  {activeTicket.status === "open"
                    ? "جدید"
                    : activeTicket.status === "in_progress"
                    ? "در جریان"
                    : "حل شده"}
                </span>
              </div>

              <div className="flex-1 overflow-y-auto no-scrollbar space-y-4 mb-4 px-1">
                {activeTicket.messages.map((msg, i) => {
                  const isUser = msg.sender === "user";
                  return (
                    <div
                      key={i}
                      className={`flex flex-col max-w-[80%] ${
                        isUser ? "mr-auto items-start" : "ml-auto items-end"
                      }`}
                    >
                      <div
                        className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                          isUser
                            ? "bg-[#2962D9] text-white rounded-tl-none"
                            : `${bgBadge} border ${borderClass} ${textPrimary} rounded-tr-none`
                        }`}
                      >
                        <p>{msg.text}</p>
                      </div>

                      <span
                        className={`text-[9px] ${textTertiary} mt-1 px-1 font-english`}
                      >
                        {isUser
                          ? `من • ${msg.time}`
                          : `پشتیبان شعبه • ${msg.time}`}
                      </span>
                    </div>
                  );
                })}

                {isBotTyping && (
                  <div className="ml-auto flex flex-col items-end max-w-[80%]">
                    <div
                      className={`p-3 ${bgBadge} border ${borderClass} rounded-2xl rounded-tr-none flex items-center gap-1.5`}
                    >
                      <div
                        className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce"
                        style={{ animationDelay: "0ms" }}
                      />
                      <div
                        className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce"
                        style={{ animationDelay: "150ms" }}
                      />
                      <div
                        className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce"
                        style={{ animationDelay: "300ms" }}
                      />
                    </div>
                    <span className={`text-[9px] ${textTertiary} mt-1`}>
                      پشتیبان در حال نوشتن پاسخ...
                    </span>
                  </div>
                )}

                <div ref={chatEndRef} />
              </div>

              <form
                onSubmit={handleSendMessage}
                className={`flex gap-2 border-t ${borderClass} pt-4 shrink-0`}
              >
                <input
                  type="text"
                  value={typedMessage}
                  onChange={(e) => setTypedMessage(e.target.value)}
                  placeholder="پیام خود را بنویسید..."
                  className={`flex-1 bg-black/5 border ${borderClass} rounded-xl px-4 py-3 text-xs ${textPrimary} focus:outline-none focus:border-indigo-500 text-right`}
                />
                <button
                  type="submit"
                  className="w-12 h-12 rounded-xl bg-[#0D6FFF] hover:bg-blue-600 text-white flex items-center justify-center transition-all active:scale-95 cursor-pointer shadow-md"
                >
                  <Send size={16} />
                </button>
              </form>
            </>
          )}
        </LiquidGlass>
      </div>

      <div className="p-4 rounded-2xl flex items-start gap-3 text-xs text-[#FF060B] font-semibold shrink-0">
        <ShieldAlert size={18} className="shrink-0 mt-0.5" />
        <div>
          <strong className="block mb-0.5">نکته امنیتی بسیار مهم شعب:</strong>
          <span>
            کارشناسان پشتیبانی کافه قسطی هرگز رمز عبور عبور، کدهای OTP پیامک شده
            یا اطلاعات شخصی مشتریان را از شما درخواست نخواهند کرد. کدهای استعلام
            را کاملا محرمانه حفظ نمایید.
          </span>
        </div>
      </div>
    </div>
  );
};
export default TicketingView;
