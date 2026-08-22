import { useState } from "react";
import QlinksCardWidget from "@/features/home/ui/qlinks_card_widget";
import style from "@/styles/search_box.module.css";

export default function SearchCardWidget({ children }) {
  const [searchTerm, setSearchTerm] = useState("");

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    if (searchTerm.trim()) {
      const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(
        searchTerm
      )}`;
      window.open(searchUrl, "_blank");
    }
  };

  return (
    <div className="flex flex-col gap-2 w-full h-full">
      <div
        className={`
          w-full
          bg-white/5
          border border-white/10
          rounded-2xl
          backdrop-blur-md backdrop-saturate-150
          shadow-md
          transition-all duration-300 ease-out
          hover:shadow-lg
          flex flex-col
          font-vazirmatn
          text-white
        `}
      >
        <form onSubmit={handleSearchSubmit} className={style.searchForm}>
          <div className={style.buttonContainer}>
            <button
              onClick={handleSearchSubmit}
              type="button"
              className={style.filterButton}
            >
              <svg viewBox="0 0 24 24" height="18" width="18">
                <path fill="none" d="M0 0h24v24H0z"></path>
                <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"></path>
              </svg>
              <div className={style.buttonOverlay}></div>
            </button>

            <button
              type="button"
              className="h-9 w-9 shrink-0 flex items-center justify-center rounded-full cursor-pointer transition-all duration-300 opacity-70 hover:opacity-100 hover:bg-base-300"
            >
              <svg
                stroke="currentColor"
                fill="currentColor"
                strokeWidth="0"
                viewBox="0 0 24 24"
                className="opacity-50"
                height="20"
                width="20"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path fill="none" d="M0 0h24v24H0V0z"></path>
                <path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z"></path>
              </svg>
            </button>
          </div>

          <input
            type="text"
            className={style.searchInput}
            placeholder="جستجو در گوگل..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            autoComplete="off"
            dir="rtl"
            name="search"
          />

          <button
            type="submit"
            className="h-9 w-9 shrink-0 flex items-center justify-center rounded-full opacity-90 transition-all duration-300"
          >
            <svg
              strokeWidth="currentColor"
              fill="currentColor"
              stroke="0"
              version="1.1"
              x="0px"
              y="0px"
              viewBox="0 0 48 48"
              enableBackground="new 0 0 48 48"
              opacity="0.8"
              height="22"
              width="22"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fill="#FFC107"
                d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12 c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24 c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"
              ></path>
              <path
                fill="#FF3D00"
                d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657 C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"
              ></path>
              <path
                fill="#4CAF50"
                d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36 c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"
              ></path>
              <path
                fill="#1976D2"
                d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571 c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"
              ></path>
            </svg>
          </button>

          <div className={style.formBorder}></div>
        </form>

        <span dir="rtl" className="text-sm p-2.5 text-center mt-2">
          خوش اومدی! ما اینجا هستیم تا در مسیر یادگیری‌ات بهت کمک کنیم. همین
          الان وارد کلاس‌هات شو و به پیشرفت به سمت اهدافت ادامه بده.
        </span>
      </div>

      {children}
      <QlinksCardWidget />
    </div>
  );
}
