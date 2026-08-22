import BaseCardWidget from "@/shared/ui/card/base_card_widget";

export default function RightSection({ DateTime }) {
  const USERNAME = "MEHRAD";
  return (
    <div className="w-1/2 ml-auto grid grid-cols-1 gap-4 order-3 sm:order-3">
      <div className="ml-auto">
        <span className="text-5xl font-sf-text">{USERNAME}</span>
        <span className="text-5xl">سلام</span>
      </div>
      <div className="flex">
        <BaseCardWidget className="w-65 h-70 bg-[#6DA098]60" size="medium">
          <div className="flex text-2xl font-sf text-red-500">
            {DateTime.gregorian.weekDay}
          </div>
          <div className="flex text-6xl font-sf text-white">
            {DateTime.gregorian.day}
          </div>
          <div className="flex">No Events Today</div>
        </BaseCardWidget>
        <BaseCardWidget
          className=" bg-[#6DA098]60"
          size="medium"
        ></BaseCardWidget>
        {/* <PageControl /> */}
      </div>
    </div>
  );
}

// ================== Right Section ========================== //
// const RightSection = () => {
//   return (
//     <div className="w-full grid grid-cols- items-center justify-center gap-4 order-3 sm:order-3">
//       <IoAdd />
//       <IoPower />
//       {/* <div className="">
//         <div className="grid grid-cols-2 gap-2">
//           <div className="bg-white/10 backdrop-blur-xs border border-white/20 rounded-4xl p-4 w-45 h-45">
//             <div className="text-white/60 text-xs">11:30AM-12:30PM</div>
//             <div className="text-white font-semibold text-sm">
//               Design Review
//             </div>
//             <div className="text-white/60 text-xs">Conference Room</div>
//           </div>
//           <div className="bg-white/10 backdrop-blur-xs border border-white/20 rounded-4xl p-4 w-45 h-45">
//             <div className="text-white/60 text-xs">11:30AM-12:30PM</div>
//             <div className="text-white font-semibold text-sm">
//               Design Review
//             </div>
//             <div className="text-white/60 text-xs">Conference Room</div>
//           </div>
//         </div>

//         <div className="flex gap-4 w-full">
//           <div className="bg-white/10 backdrop-blur-xs border border-white/20 rounded-2xl p-3 flex-1 text-center">
//             <div className="text-white text-xl font-bold">67°</div>
//             <div className="text-white/60 text-xs">50 AQI</div>
//           </div>
//           <div className="bg-white/10 backdrop-blur-xs border border-white/20 rounded-2xl p-3 flex-1 text-center">
//             <div className="text-white text-xl font-bold">27</div>
//             <div className="text-white/60 text-xs">AQI</div>
//           </div>
//           <div className="bg-white/10 backdrop-blur-xs border border-white/20 rounded-2xl p-3 flex-1 text-center">
//             <div className="text-green-400 text-sm font-bold">AAPL +1.78</div>
//           </div>
//         </div>
//       </div> */}
//       {/* <div className="flex flex-col">
//         <PageControl />
//       </div> */}
//       <div className="grid ml-auto xl:grid-cols-2 sm:w-full md:w-full lg:w-full xl:w-">
//         <BaseCardWidget
//           className="w-67 h-65 bg-[#6DA098]60"
//           size="medium"
//         ></BaseCardWidget>
//         <BaseCardWidget
//           className="w-67 h-65 bg-[#6DA098]/60"
//           size="medium"
//         ></BaseCardWidget>
//         <div className="grid grid-cols-2 grid-rows-2 mt-2">
//           <BaseCardWidget
//             className="w-33 h-33 bg-[#6DA098]/60"
//             size="medium"
//           ></BaseCardWidget>
//           <BaseCardWidget
//             className="w-33 h-33 bg-[#6DA098]/60"
//             size="medium"
//           ></BaseCardWidget>
//           <div className="grid grid-rows-1 mt-2">
//             <BaseCardWidget
//               className="w-67 h-33 bg-[#6DA098]/60"
//               size="medium"
//             ></BaseCardWidget>
//           </div>
//         </div>
//         <div className="grid grid-cols-2 gap-0">
//           <BaseCardWidget
//             className="w-34 h-65 bg-[#6DA098]/60"
//             size="medium"
//           ></BaseCardWidget>
//           <BaseCardWidget
//             className="w-34 h-65 bg-[#6DA098]/60"
//             size="medium"
//           ></BaseCardWidget>
//         </div>
//         <BaseCardWidget
//           className="w-67 h-65 bg-[#6DA098]/60"
//           size="medium"
//         ></BaseCardWidget>
//         <div className="grid grid-cols-2 grid-rows-2 mt-2">
//           <BaseCardWidget
//             className="w-33 h-33 bg-[#6DA098]/60"
//             size="medium"
//           ></BaseCardWidget>
//           <BaseCardWidget
//             className="w-33 h-33 bg-[#6DA098]/60"
//             size="medium"
//           ></BaseCardWidget>
//           <BaseCardWidget
//             className="w-33 h-33 bg-[#6DA098]/60 mt-2!"
//             size="medium"
//           ></BaseCardWidget>
//         </div>
//       </div>
//     </div>
//   );
// };
