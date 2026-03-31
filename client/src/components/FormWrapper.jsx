const FormWrapper = ({ error, success, children, className = "" }) => (
  <div className={`grid gap-5 ${className}`.trim()}>
    {error ? (
      <p className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
        {error}
      </p>
    ) : null}
    {success ? (
      <p className="rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
        {success}
      </p>
    ) : null}
    {children}
  </div>
);

export default FormWrapper;
