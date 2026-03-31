const toneClassNames = {
  red: "bg-red-50 text-red-600",
  yellow: "bg-amber-50 text-amber-600",
  blue: "bg-blue-50 text-blue-600",
  green: "bg-emerald-50 text-emerald-600",
  gray: "bg-gray-100 text-gray-600",
};

const Badge = ({ children, tone = "gray", className = "" }) => (
  <span
    className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${toneClassNames[tone] || toneClassNames.gray} ${className}`.trim()}
  >
    {children}
  </span>
);

export default Badge;
