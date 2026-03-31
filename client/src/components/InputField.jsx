const InputField = ({
  label,
  error,
  success,
  helperText,
  registration,
  as = "input",
  className = "",
  inputClassName = "",
  children,
  ...props
}) => {
  const Component = as;
  const stateClassName = error
    ? "border-red-500 focus:border-red-500 focus:ring-4 focus:ring-red-500/20"
    : success
      ? "border-green-500 focus:border-green-500 focus:ring-4 focus:ring-green-500/20 bg-white"
      : "border-slate-200 focus:border-red-300 focus:ring-4 focus:ring-red-100";

  return (
    <label className={`grid gap-2 ${className}`}>
      <span className="text-xs font-medium uppercase tracking-[0.12em] text-gray-500">{label}</span>
      <Component
        className={`w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 ${stateClassName} ${inputClassName}`.trim()}
        {...registration}
        {...props}
      >
        {children}
      </Component>
      {error ? <p className="text-sm font-medium text-red-600">{error}</p> : null}
      {!error && helperText ? <p className="text-xs text-gray-500">{helperText}</p> : null}
    </label>
  );
};

export default InputField;
