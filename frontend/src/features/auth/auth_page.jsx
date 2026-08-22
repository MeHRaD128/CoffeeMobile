"use client";
import { useState } from "react";
import Image from "next/image";
import LoginForm from "@/features/auth/signin/signin_form";
import SignupForm from "@/features/auth/signup/signup_form";
import illustration from "@/assets/images/iphoneImage.webp";

export default function AuthPage() {
  const imageURL = "/images/image.jpg";
  const [mode, setMode] = useState("login");

  const switchToLogin = () => setMode("login");
  const switchToSignup = () => setMode("signup");

  return (
    <div className="relative min-h-screen w-full">
      <svg className="fixed w-0 h-0 bottom-0 left-0 pointer-events-none">
        <defs>
          <filter id="liquid-glass">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.015"
              numOctaves="4"
              result="noise"
            />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="8" />
          </filter>
        </defs>
      </svg>
      <div
        className="min-h-screen w-full flex items-center justify-center p-4 relative overflow-hidden bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${imageURL || "/images/image.jpg"})` }}
      >
        <div className="absolute inset-0 bg-black/40" />

        <div className="relative w-full max-w-5xl rounded-[56px] shadow-2xl bg-white/0 backdrop-blur-sm border border-white/20 isolate before:absolute before:inset-0 before:-z-10 before:rounded-[56px] before:bg-inherit before:opacity-60 before:filter-[url(#liquid-glass)] after:absolute after:inset-0 after:z-0 after:rounded-[56px] after:shadow-[inset_0_0_20px_-5px_rgba(0,0,0,0.3)] after:pointer-events-none">
          <div className="flex flex-col md:flex-row w-full relative z-10">
            <div className="w-full md:w-1/2 p-8 md:p-12">
              {mode === "login" ? (
                <LoginForm switchToSignup={switchToSignup} />
              ) : (
                <SignupForm switchToLogin={switchToLogin} />
              )}
            </div>
            <div className="w-full md:w-1/2 flex items-center justify-center p-8 bg-linear-to-br from-white/5 to-transparent md:rounded-r-[56px]">
              <div className="text-center">
                <Image
                  src={illustration}
                  alt="Authentication illustration"
                  width={340}
                  height={240}
                  className="w-full h-auto max-w-sm mx-auto drop-shadow-xl"
                  priority
                />
                <h2 className="mt-6 text-2xl font-bold text-white drop-shadow-lg">
                  {mode === "login"
                    ? "به کافه قسطی خوش آمدید"
                    : "به خانواده کافه قسطی بپیوندید"}
                </h2>
                <p className="mt-2 text-white/80 text-base">
                  {mode === "login"
                    ? "وارد حساب کاربری خود شوید"
                    : "همین حالا ثبت‌نام کنید و قسطی بخرید"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
