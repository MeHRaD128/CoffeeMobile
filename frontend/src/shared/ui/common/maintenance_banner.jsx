import Image from "next/image";
import WorkingErrorImage from "@/assets/images/converted.png";

export default function MaintenanceBanner() {
  return (
    <div className="maintenance_banner">
      {/* ========================== Working Error ========================== */}
      <div className="relative px-2 py-6 text-xl transform -rotate-20 shadow-xl text-white bg-yellow-500 right-15 w-100 -top-30 bg-error/80 overflow-hidden">
        <div className="relative tracking-normal bottom-2 text-black">
          <h2>...در دست تعمیر</h2>
          <h2>!کارگران مشغول کارند</h2>
        </div>
      </div>
      <div className="absolute px-2 py-0.5 text-xs transform rotate-0 shadow-l text-white bg-red- left-17 w-38 top-0 bg-error/80">
        <Image
          src={WorkingErrorImage}
          alt="WorkingErrorImage"
          loading="eager"
        />
      </div>
    </div>
  );
}
