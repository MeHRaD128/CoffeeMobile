import Image from "next/image";
import { useRouter } from "next/navigation";
import logo from "@/assets/images/iphoneImage.webp";

export default function Header() {
  const router = useRouter();
  const handleNavigate = () => {
    router.push("/auth");
  };
  return (
    <header
      className="sticky top-0 z-40 container mx-auto w-full max-w-6xl animate-in transition-all duration-1000 ease-in-out slide-in-from-top sm:p-4"
      dir="ltr"
    >
      <div className="flex size-full h-14 items-center justify-between overflow-hidden border-b bg-card bg-[#18181b] p-4 backdrop-blur-md border-white/10 sm:border">
        <LogoSegment />
        <ul className="flex gap-2 not-sm:hidden">
          <li>
            <a
              className="group/button inline-flex shrink-0 items-center justify-center rounded-none border border-transparent bg-clip-padding text-xs font-semibold tracking-widest whitespace-nowrap uppercase transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&amp;_svg]:pointer-events-none [&amp;_svg]:shrink-0 [&amp;_svg:not([class*='size-'])]:size-3.5 bg-primary text-primary-foreground hover:bg-primary/80 h-10 gap-1.5 px-6 has-data-[icon=inline-end]:pe-4 has-data-[icon=inline-start]:ps-4"
              href="/#donate"
            >
              درباره ما
            </a>
          </li>
          <li>
            <a
              className="group/button inline-flex shrink-0 items-center justify-center rounded-none border border-white/10 bg-clip-padding hover:bg-white/5 text-xs font-semibold tracking-widest whitespace-nowrap uppercase transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&amp;_svg]:pointer-events-none [&amp;_svg]:shrink-0 [&amp;_svg:not([class*='size-'])]:size-3.5 border-border bg-transparent hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-input/30 h-10 gap-1.5 px-6 has-data-[icon=inline-end]:pe-4 has-data-[icon=inline-start]:ps-4"
              href="/#docs"
            >
              پذیرنده شوید
            </a>
          </li>
          <li>
            <button
              className="group/button inline-flex shrink-0 items-center justify-center rounded-none border border-white/10 bg-clip-padding hover:bg-white/5 text-xs font-semibold tracking-widest whitespace-nowrap uppercase transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&amp;_svg]:pointer-events-none [&amp;_svg]:shrink-0 [&amp;_svg:not([class*='size-'])]:size-3.5 border-border bg-transparent hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-input/30 h-10 gap-1.5 px-6 has-data-[icon=inline-end]:pe-4 has-data-[icon=inline-start]:ps-4"
              onClick={handleNavigate}
            >
              ورود به حساب کاربری
            </button>
          </li>
        </ul>
        <HamburgerButton />
      </div>
    </header>
  );
}

const HamburgerButton = () => {
  return (
    <button
      type="button"
      tabIndex="0"
      data-slot="button"
      className="group/button inline-flex shrink-0 items-center justify-center rounded-none border border-transparent bg-clip-padding text-xs font-semibold tracking-widest whitespace-nowrap uppercase transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&amp;_svg]:pointer-events-none [&amp;_svg]:shrink-0 [&amp;_svg:not([class*='size-'])]:size-3.5 hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50 size-11 sm:hidden"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="lucide lucide-menu"
        aria-hidden="true"
      >
        <path d="M4 5h16"></path>
        <path d="M4 12h16"></path>
        <path d="M4 19h16"></path>
      </svg>
    </button>
  );
};

const LogoSegment = () => {
  return (
    <a className="group flex h-full items-center gap-4" href="/">
      <Image src={logo} alt="logo" loading="lazy" width={20} height={20} />
      {/* <svg
        viewBox="0 0 744 695"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="size-6"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M277.243 0V69.5H211.743V117.5L277.243 118.5V204L50.2427 425.5L309.243 692H434.243L693.243 425L466.243 204V118.5L531.743 117.5V69.5H466.243V0H417.243V69.0433H326.243V0H277.243ZM417.243 118.5H326.243V223L117.243 426.5L329.743 645.5H413.743L626.743 426.5L417.243 223V118.5Z"
          fill="#D9D9D9"
        ></path>
        <path
          d="M613.243 691.5H736.243L608.743 564L547.243 625.5L613.243 691.5Z"
          fill="#069CDD"
          stroke="#069CDD"
          strokeWidth="6"
        ></path>
        <path
          d="M130.243 691.5H7.24268L134.743 564L196.243 625.5L130.243 691.5Z"
          fill="#069CDD"
          stroke="#069CDD"
          strokeWidth="6"
        ></path>
        <path
          d="M613.243 160H736.243L608.743 287.5L547.243 226L613.243 160Z"
          fill="#069CDD"
          stroke="#069CDD"
          strokeWidth="6"
        ></path>
        <path
          d="M130.243 160H7.24268L134.743 287.5L196.243 226L130.243 160Z"
          fill="#069CDD"
          stroke="#069CDD"
          strokeWidth="6"
        ></path>
        <path
          d="M436.243 308L371.492 373L306.243 308H436.243Z"
          fill="#069CDD"
        ></path>
        <path
          d="M464.243 331L373.243 422L282.243 331L185.243 426.5L340.243 581.5H404.743L559.743 426.5L464.243 331Z"
          fill="#069CDD"
        ></path>
        <path
          d="M439.243 381.5H413.743L373.243 422L332.743 381.5H307.243L373.243 447.5L439.243 381.5Z"
          fill="#01EBFC"
        ></path>
        <path
          d="M279.743 405L221.743 463L340.243 581.5H404.743L524.243 462L466.743 405L373.243 498.5L279.743 405Z"
          fill="#01EBFC"
        ></path>
      </svg> */}
      <svg
        viewBox="0 0 2043 372"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-3/4 fill-foreground stroke-3"
      >
        <path
          d="M106.352 2V142.288H210.384V2H314.736V369.521H210.384V226.672H106.352V369.521H2V2H106.352ZM538.998 2L539.59 2.91113L606.993 106.762L671.38 2.94629L671.967 2H793.636L791.46 5.13965L667.317 184.229L792.488 366.388L794.641 369.521H674.03L673.441 368.595L606.021 262.719L539.606 368.583L539.019 369.521H417.354L419.533 366.38L545.207 185.246L420.556 5.1377L418.384 2H538.998ZM998.952 2V285.136H1157.16V369.521H894.6V2H998.952ZM1492.03 2L1492.5 3.32129L1623.57 366.842L1624.54 369.521H1517.86L1517.4 368.167L1497.38 309.616H1369.17L1349.15 368.167L1348.69 369.521H1242.53L1243.49 366.842L1374.56 3.32129L1375.04 2H1492.03ZM1877.28 2C1923.87 2.00004 1960.13 10.0411 1985.84 26.3594L1987.06 27.1221C2012.54 43.292 2025.2 68.8274 2025.2 103.328C2025.2 118.249 2022.25 131.208 2016.27 142.132L2016.27 142.133C2010.62 153.086 2001.97 161.89 1990.4 168.549L1990.36 168.572C1981.3 173.513 1970.68 177.134 1958.51 179.464C1984.06 183.449 2003.78 192.185 2017.44 205.85H2017.44C2032.91 220.976 2040.56 241.497 2040.56 267.168C2040.56 301.872 2027.67 327.815 2001.76 344.622C1976.04 361.303 1939.59 369.521 1892.64 369.521H1722.7V2H1877.28ZM1827.05 288.72H1885.98C1900.39 288.72 1912.3 285.873 1921.82 280.301L1922.26 280.029C1931.54 274.276 1936.2 265.492 1936.2 253.344C1936.2 240.972 1931.54 232.104 1922.3 226.371C1912.8 220.473 1900.73 217.456 1885.98 217.456H1827.05V288.72ZM1397.16 227.792H1469.91L1433.78 120.805L1397.16 227.792ZM1827.05 147.92H1873.18C1887.26 147.92 1898.65 145.237 1907.47 140.018C1916.4 134.594 1920.84 126.555 1920.84 115.616C1920.84 103.911 1916.51 95.7552 1908 90.7129C1899.19 85.4901 1887.63 82.7998 1873.18 82.7998H1827.05V147.92Z"
          strokeWidth="2"
        ></path>
      </svg>
    </a>
  );
};
