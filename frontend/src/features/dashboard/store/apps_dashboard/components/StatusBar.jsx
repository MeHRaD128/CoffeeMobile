import { Wifi, Battery } from "lucide-react";
import { useCombined } from "@/app/providers/datetime_provider";

export default function StatusBar({ currentTime }) {
  const { DateTime } = useCombined(false);
  const timeString = currentTime.toLocaleTimeString("en-EN", {
    hour: "2-digit",
    minute: "2-digit",
    // second: "2-digit",
  });

  const dateString = currentTime.toLocaleDateString("en-EN", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between px-5 py-2 bg-white/30 backdrop-blur-xl">
      <div className="flex items-center gap-3">
        <span className="text-lg font-semibold font-sf text-gray-800">
          Apps
        </span>
        <span className="text-lg font-semibold font-sf text-gray-800">
          Dashboard
        </span>
        <span className="text-lg font-semibold font-sf text-gray-800">
          127.0.0.1
        </span>
        <span className="relative cursor-pointer">
          <svg
            width="24"
            height="24"
            fill="none"
            viewBox="0 0 24 24"
            data-fpl-icon-size="24"
          >
            <path
              fill="black"
              fillRule="evenodd"
              d="M6 12c0-.066.054-.358.313-.825a5.9 5.9 0 0 1 1.12-1.414C8.443 8.816 9.956 8 12 8s3.558.816 4.566 1.76c.508.477.88.98 1.121 1.415.258.467.313.76.313.825 0 .066-.055.358-.313.825-.24.435-.613.938-1.12 1.414C15.557 15.184 14.044 16 12 16s-3.558-.816-4.566-1.76a5.9 5.9 0 0 1-1.121-1.415C6.055 12.358 6 12.065 6 12m-1 0c0-1.25 2.333-5 7-5s7 3.75 7 5-2.333 5-7 5-7-3.75-7-5m8 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0m1 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0"
              clipRule="evenodd"
            ></path>
          </svg>
        </span>
        <span className="relative cursor-pointer">
          <svg
            width="24"
            height="24"
            fill="none"
            viewBox="0 0 24 24"
            data-fpl-icon-size="24"
          >
            <path
              fill="black"
              fillRule="evenodd"
              d="M5.5 9c.276 0 .533.223.641.477q.065.153.172.348c.24.435.613.938 1.121 1.414C8.442 12.184 9.954 13 12 13s3.558-.816 4.566-1.76c.508-.477.88-.98 1.121-1.415q.107-.195.171-.348c.11-.254.366-.477.642-.477s.495.225.417.49c-.202.682-.77 1.65-1.705 2.515l1.142 1.141a.5.5 0 0 1-.708.708l-1.217-1.218a7.4 7.4 0 0 1-1.89.958l.446 1.785a.5.5 0 0 1-.97.242l-.443-1.77A8 8 0 0 1 12 14a8 8 0 0 1-1.572-.15l-.443 1.771a.5.5 0 0 1-.97-.242l.446-1.785a7.4 7.4 0 0 1-1.89-.958l-1.217 1.218a.5.5 0 0 1-.708-.708l1.142-1.142c-.935-.864-1.503-1.832-1.705-2.514-.078-.265.14-.49.417-.49"
              clipRule="evenodd"
            ></path>
          </svg>
        </span>
      </div>

      <div className="flex items-center gap-2">
        <Wifi size={18} className="text-gray-800" />
        <span className="relative -top- -right- flex h-2 w-2 rounded-full">
          <span className="animate-pulse absolute inline-flex h-full w-full rounded-full bg-primary bg-green-600 opacity-90"></span>
          {/* <span className="relative inline-flex rounded-full h-2 w-2 border-none border-black/50 bg-green-700 bg-primary/80"></span> */}
        </span>
        <Battery size={18} className="text-gray-800" />
        <span className="text-lg font-medium text-gray-800">100%</span>
        <span className="text-lg font-semibold font-sf text-gray-600">
          {/* {dateString} */}
          {DateTime.gregorian.weekDay.substring(0, 3)} {DateTime.gregorian.day}{" "}
          {DateTime.gregorian.monthName.substring(0, 3)}
        </span>
        <span className="text-lg font-semibold font-sf text-gray-800">
          {/* {timeString} */}
          {DateTime.clock12}
        </span>
      </div>
    </div>
  );
}
