import React, { useMemo } from "react";
import PropTypes from "prop-types";

const StockChart = ({
  data = [152, 153, 152.5, 154, 155.2, 154.8, 156, 157.5, 158, 157.2],
  title = "AAPL",
  change = "+1.78",
  widthPerPoint = 6,
  height = 72,
  chartTopY = 41,
  chartBottomY = 72,
}) => {
  // عرض داینامیک بر اساس تعداد نقاط + حاشیه‌های چپ و راست (مثل SVG اصلی: 8px از هر طرف)
  const marginLeft = 8;
  const marginRight = 8;
  const totalWidth =
    marginLeft + marginRight + (data.length - 1) * widthPerPoint;

  // محاسبه min و max برای ترسیم مقیاس Y
  const { min, max } = useMemo(() => {
    const minVal = Math.min(...data);
    const maxVal = Math.max(...data);
    if (minVal === maxVal) return { min: minVal - 1, max: maxVal + 1 };
    return { min: minVal, max: maxVal };
  }, [data]);

  // تبدیل مقدار به مختصات Y در بازه chartTopY تا chartBottomY
  const valueToY = (value) => {
    const ratio = (max - value) / (max - min);
    return chartTopY + ratio * (chartBottomY - chartTopY);
  };

  // تولید مسیر خط (Line) و مسیر زیرنمودار (Area)
  const { linePath, areaPath } = useMemo(() => {
    if (data.length === 0) return { linePath: "", areaPath: "" };

    let points = "";
    data.forEach((value, idx) => {
      const x = marginLeft + idx * widthPerPoint;
      const y = valueToY(value);
      points += `${idx === 0 ? "M" : "L"} ${x} ${y} `;
    });

    // مسیر سطح زیر نمودار: از اولین نقطه به پایین، سپس دنباله خط، سپس به آخرین نقطه و بستن
    const firstX = marginLeft;
    const firstY = valueToY(data[0]);
    const lastX = marginLeft + (data.length - 1) * widthPerPoint;
    const lastY = valueToY(data[data.length - 1]);
    const area = `M ${firstX} ${firstY} ${points} L ${lastX} ${chartBottomY} L ${firstX} ${chartBottomY} Z`;

    return { linePath: points, areaPath: area };
  }, [data, marginLeft, widthPerPoint, valueToY, chartBottomY]);

  // در صورت نداشتن داده، چیزی نمایش نده
  if (!data.length) return null;

  return (
    <div
      style={{
        overflowX: "auto",
        overflowY: "hidden",
        width: "100%",
        cursor: "grab",
      }}
      className="stock-chart-scroll-container"
    >
      <svg
        width={totalWidth}
        height={height}
        viewBox={`0 0 ${totalWidth} ${height}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: "block" }}
      >
        <defs>
          {/* گرادیان خطی زیر نمودار – دقیقاً مشابه SVG اصلی */}
          <linearGradient
            id="areaGradient"
            x1="0"
            y1="0"
            x2="0"
            y2="1"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#595959" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#595959" stopOpacity="0" />
          </linearGradient>

          {/* فیلتر درخشش برای متن – جایگزین backdrop-filter blur در foreignObject */}
          <filter id="textGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation="1.5"
              result="blur"
            />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* کلیپ پث برای محدود کردن نمودار در ناحیه مشخص (مشابه clip4_2082_143) */}
          <clipPath id="chartClip">
            <rect
              x={marginLeft}
              y={chartTopY - 2}
              width={totalWidth - marginLeft - marginRight}
              height={chartBottomY - chartTopY + 4}
            />
          </clipPath>
        </defs>

        <g clipPath="url(#chartClip)">
          {/* خط محور نقطه‌چین - دقیقاً مطابق SVG اصلی */}
          <line
            x1={marginLeft}
            y1={63}
            x2={totalWidth - marginRight}
            y2={63}
            stroke="#999999"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="4 5"
            style={{ mixBlendMode: "plus-lighter" }}
          />

          {/* ناحیه زیر نمودار با گرادیان */}
          <path
            d={areaPath}
            fill="url(#areaGradient)"
            style={{ mixBlendMode: "plus-lighter" }}
          />

          {/* خط نمودار به رنگ سفید */}
          <path
            d={linePath}
            stroke="white"
            strokeWidth="2"
            strokeLinejoin="round"
            fill="none"
            style={{ mixBlendMode: "plus-lighter" }}
          />
        </g>

        {/* متن‌های بالای نمودار با فیلتر درخشش – جایگزین pathهای دستی */}
        <g filter="url(#textGlow)" style={{ mixBlendMode: "plus-lighter" }}>
          <text
            x={marginLeft}
            y={22}
            fill="white"
            fontSize="14"
            fontWeight="bold"
            fontFamily="system-ui, -apple-system, sans-serif"
          >
            {title}
          </text>
          <text
            x={marginLeft}
            y={38}
            fill={
              change.startsWith("+")
                ? "#4caf50"
                : change.startsWith("-")
                ? "#f44336"
                : "white"
            }
            fontSize="12"
            fontWeight="500"
            fontFamily="system-ui, -apple-system, sans-serif"
          >
            {change}
          </text>
        </g>
      </svg>
    </div>
  );
};

StockChart.propTypes = {
  data: PropTypes.arrayOf(PropTypes.number).isRequired,
  title: PropTypes.string,
  change: PropTypes.string,
  widthPerPoint: PropTypes.number,
  height: PropTypes.number,
  chartTopY: PropTypes.number,
  chartBottomY: PropTypes.number,
};

StockChart.defaultProps = {
  title: "AAPL",
  change: "+1.78",
  widthPerPoint: 6,
  height: 72,
  chartTopY: 41,
  chartBottomY: 72,
};

export default StockChart;
