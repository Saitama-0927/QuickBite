const AdminPageHeader = ({ eyebrow = "QuickBite Studio", title, description, badge, actions }) => (
  <div className="flex flex-col gap-4 rounded-[28px] border border-slate-200 bg-white p-6 shadow-md sm:p-8 lg:flex-row lg:items-end lg:justify-between">
    <div className="space-y-3">
      <span className="inline-flex rounded-full bg-red-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#ff4d4f]">
        {eyebrow}
      </span>
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-[#1e293b] sm:text-4xl">{title}</h1>
        {description ? <p className="max-w-3xl text-base leading-7 text-[#64748b]">{description}</p> : null}
      </div>
    </div>

    <div className="flex flex-wrap items-center gap-3">
      {actions}
      {badge ? (
        <span className="inline-flex rounded-full bg-orange-50 px-3 py-1 text-sm font-semibold text-[#ff9f43]">
          {badge}
        </span>
      ) : null}
    </div>
  </div>
);

export default AdminPageHeader;
