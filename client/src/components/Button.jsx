const variantClassNames = {
  primary: "bg-red-500 text-white hover:bg-red-600",
  secondary: "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50",
  ghost: "bg-transparent text-gray-600 hover:bg-gray-100 hover:text-gray-800",
};

const sizeClassNames = {
  sm: "px-3 py-2 text-sm",
  md: "px-4 py-2.5 text-sm",
  lg: "px-5 py-3 text-sm",
};

const Button = ({
  children,
  className = "",
  variant = "primary",
  size = "md",
  fullWidth = false,
  type = "button",
  ...props
}) => (
  <button
    type={type}
    className={`inline-flex items-center justify-center rounded-xl font-medium transition disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400 ${
      variantClassNames[variant] || variantClassNames.primary
    } ${sizeClassNames[size] || sizeClassNames.md} ${fullWidth ? "w-full" : ""} ${className}`.trim()}
    {...props}
  >
    {children}
  </button>
);

export default Button;
