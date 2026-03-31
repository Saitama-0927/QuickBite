const SectionHeader = ({ eyebrow, title, subtitle, description, action, className = "" }) => (
  <div className={`flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between ${className}`.trim()}>
    <div className="space-y-2">
      {eyebrow ? (
        <span className="inline-flex rounded-full bg-red-50 px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-red-500">
          {eyebrow}
        </span>
      ) : null}
      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
        {subtitle || description ? <p className="text-sm text-gray-600">{subtitle || description}</p> : null}
      </div>
    </div>
    {action ? <div className="shrink-0">{action}</div> : null}
  </div>
);

export default SectionHeader;
